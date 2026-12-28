import type { PenpotRpc } from '../data/penpot-rpc.ts';

export type RecordedCall = { readonly method: string; readonly params: Record<string, unknown> };

/** A Penpot RPC for tests: answers from a table of handlers and records every call. */
export function inMemoryRpc(
  handlers: Record<string, (params: Record<string, unknown>) => unknown>,
): PenpotRpc & { calls: RecordedCall[] } {
  const calls: RecordedCall[] = [];
  function answer<T>(method: string, params: Record<string, unknown>): Promise<T> {
    calls.push({ method, params });
    const handler = handlers[method];
    if (!handler) return Promise.reject(new Error(`no handler for ${method}`));
    return Promise.resolve(handler(params) as T);
  }
  return {
    calls,
    call: (method, params) => answer(method, params),
    upload: (method, fields, file) => answer(method, { ...fields, file: file.name }),
  };
}
