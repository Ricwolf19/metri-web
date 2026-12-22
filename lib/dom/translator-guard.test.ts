import { describe, expect, it } from "vitest";

import { guardTranslatorDom } from "./translator-guard";

/** A DOM-shaped tree whose removeChild and insertBefore throw as the real DOM
 * does when the node named is not a child. A fresh class per test: the guard
 * patches the prototype it is given. */
const makeNodeClass = () => {
  class FakeNode {
    parentNode: FakeNode | null = null;
    childNodes: FakeNode[] = [];
    constructor(readonly name: string) {}

    removeChild(child: FakeNode): FakeNode {
      const at = this.childNodes.indexOf(child);
      if (at < 0) throw new Error("NotFoundError: not a child");
      this.childNodes.splice(at, 1);
      child.parentNode = null;
      return child;
    }

    insertBefore(node: FakeNode, ref: FakeNode | null): FakeNode {
      if (ref && ref.parentNode !== this) {
        throw new Error("NotFoundError: ref not a child");
      }
      if (node.parentNode) node.parentNode.removeChild(node);
      const at = ref ? this.childNodes.indexOf(ref) : this.childNodes.length;
      this.childNodes.splice(at, 0, node);
      node.parentNode = this;
      return node;
    }
  }
  return FakeNode;
};

const setup = () => {
  const FakeNode = makeNodeClass();
  guardTranslatorDom(FakeNode as unknown as typeof Node);
  const node = (name: string) => new FakeNode(name);
  const names = (parent: InstanceType<typeof FakeNode>) =>
    parent.childNodes.map((child) => child.name);
  return { FakeNode, node, names };
};

describe("guardTranslatorDom", () => {
  it("removes a text node a translator wrapped in a <font>", () => {
    const { node, names } = setup();
    const span = node("span");
    const font = node("font");
    const text = node("text");
    span.insertBefore(font, null);
    font.insertBefore(text, null);

    expect(() => span.removeChild(text)).not.toThrow();
    expect(text.parentNode).toBeNull();
    expect(names(span)).toEqual(["font"]);
  });

  it("returns a node a translator already detached", () => {
    const { node } = setup();
    const span = node("span");
    const text = node("text");
    expect(span.removeChild(text)).toBe(text);
  });

  it("inserts before the wrapper that holds the reference", () => {
    const { node, names } = setup();
    const span = node("span");
    const font = node("font");
    const ref = node("ref");
    span.insertBefore(font, null);
    font.insertBefore(ref, null);

    span.insertBefore(node("new"), ref);
    expect(names(span)).toEqual(["new", "font"]);
  });

  it("appends when the reference left the parent altogether", () => {
    const { node, names } = setup();
    const span = node("span");
    span.insertBefore(node("a"), null);
    const stray = node("stray");

    span.insertBefore(node("new"), stray);
    expect(names(span)).toEqual(["a", "new"]);
  });

  it("leaves ordinary removals and inserts as they were", () => {
    const { node, names } = setup();
    const ul = node("ul");
    const a = node("a");
    const c = node("c");
    ul.insertBefore(a, null);
    ul.insertBefore(c, null);
    ul.insertBefore(node("b"), c);
    ul.removeChild(a);
    expect(names(ul)).toEqual(["b", "c"]);
  });

  it("installs once", () => {
    const { FakeNode } = setup();
    const patched = FakeNode.prototype.removeChild;
    guardTranslatorDom(FakeNode as unknown as typeof Node);
    expect(FakeNode.prototype.removeChild).toBe(patched);
  });

  it("does nothing without a DOM", () => {
    expect(() => guardTranslatorDom(undefined)).not.toThrow();
  });
});
