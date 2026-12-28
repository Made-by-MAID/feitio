/** Penpot's RPC API (`/api/main/methods/<method>`), as the flows see it. */
export type PenpotRpc = {
  readonly call: <T>(method: string, params: Record<string, unknown>) => Promise<T>;
  /** A multipart call, for the methods that take a file (`upload-chunk`). */
  readonly upload: <T>(
    method: string,
    fields: Record<string, string>,
    file: { name: string; type: string; bytes: Uint8Array },
  ) => Promise<T>;
};
