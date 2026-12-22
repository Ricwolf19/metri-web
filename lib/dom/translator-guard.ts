/**
 * Page translators (Chrome's "Translate this page", extensions) swap the text
 * nodes React owns for their own `<font>` wrappers. React's next commit then
 * removes a node, or inserts before one, that is no longer a child of the
 * parent it expects; the DOM throws NotFoundError and the page falls to
 * `global-error` (METRI-WEB-8: a pt-BR phone opening a calculator's Select).
 *
 * The guard does what React meant instead of throwing: a node to remove is
 * taken out of wherever it sits now (nothing to do once it is detached), and
 * an insert goes before the reference's ancestor that is still a child, or at
 * the end. A translated `<font>` may linger beside React's new text; the page
 * keeps working (facebook/react#11538). Sentry's `beforeSend` can't filter
 * these: React strips the translator's marks off `<html>` when it re-renders
 * the root, before the event is sent.
 *
 * Installed once, before hydration, from `instrumentation-client.ts`.
 */

const MARK = Symbol.for("metri.translator-guard");

/** `node` itself or its nearest ancestor whose parent is `parent`. */
const childWithin = (parent: Node, node: Node): Node | null => {
  let current: Node | null = node;
  while (current && current.parentNode !== parent) current = current.parentNode;
  return current;
};

export const guardTranslatorDom = (
  NodeClass: typeof Node | undefined = globalThis.Node,
): void => {
  if (typeof NodeClass !== "function") return;
  const proto = NodeClass.prototype;
  if (Object.hasOwn(proto, MARK)) return;
  Object.defineProperty(proto, MARK, { value: true });

  const remove = proto.removeChild;
  const insert = proto.insertBefore;

  // `function`, not an arrow: the DOM calls these with the parent as `this`.
  proto.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode === this) return remove.call(this, child) as T;
    if (child.parentNode) return remove.call(child.parentNode, child) as T;
    return child;
  };

  proto.insertBefore = function <T extends Node>(
    this: Node,
    node: T,
    ref: Node | null,
  ): T {
    if (!ref || ref.parentNode === this) {
      return insert.call(this, node, ref) as T;
    }
    return insert.call(this, node, childWithin(this, ref)) as T;
  };
};
