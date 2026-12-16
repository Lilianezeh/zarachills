/** Shape returned by every admin server action. */
export type ActionResult<T = undefined> = { ok: true; data?: T } | { ok: false; message: string };

export const ok = <T = undefined>(data?: T): ActionResult<T> => ({ ok: true, data });
export const fail = (message: string): ActionResult<never> => ({ ok: false, message });
