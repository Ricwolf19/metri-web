import type { Answer } from "@/app/admin/messages/actions";

type Refusal = Extract<Answer, { ok: false }>;

const REFUSED: Record<Refusal["reason"], string> = {
  unauthenticated: "Your session ended. Sign in again.",
  forbidden: "Only an admin can do this.",
  bad_input: "Something in the message isn't valid. Check its fields.",
  changed: "It changed since this page loaded. Reload and look again.",
  unfinished: "It isn't ready to go out.",
  refused: "Resend refused it.",
  failed: "Something went wrong. Try again in a moment.",
};

export const refusalToast = (title: string, { reason, detail }: Refusal) => ({
  title,
  description: detail ? `${REFUSED[reason]} ${detail}` : REFUSED[reason],
  variant: "error" as const,
});

/** A server action's answer, a dropped connection included. */
export const answerOf = <T>(call: Promise<Answer<T>>): Promise<Answer<T>> =>
  call.catch((): Refusal => ({ ok: false, reason: "failed" }));
