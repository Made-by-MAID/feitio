import { checkLocalUrl } from '../calculations/check-local-url.ts';
import type { PenpotRpc } from '../data/penpot-rpc.ts';

async function answer<T>(method: string, response: Response): Promise<T> {
  const body = await response.text();
  if (!response.ok)
    throw new Error(`Penpot ${method} answered ${response.status}: ${body.slice(0, 2000)}`);
  return (body === '' ? undefined : JSON.parse(body)) as T;
}

/**
 * Penpot's RPC over HTTP with JSON, authenticated with an access token read from a file at each call: the
 * token is only ever sent to 127.0.0.1.
 */
export function createHttpRpc(baseUrl: string, tokenFile: string): PenpotRpc {
  const origin = checkLocalUrl(baseUrl);
  async function headers(): Promise<Record<string, string>> {
    const token = (await Bun.file(tokenFile).text()).trim();
    return { Authorization: `Token ${token}`, Accept: 'application/json' };
  }
  return {
    async call(method, params) {
      const response = await fetch(`${origin}/api/main/methods/${method}`, {
        method: 'POST',
        headers: { ...(await headers()), 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      return answer(method, response);
    },
    async upload(method, fields, file) {
      const form = new FormData();
      for (const [key, value] of Object.entries(fields)) form.append(key, value);
      form.append(
        'content',
        new Blob([new Uint8Array(file.bytes)], { type: file.type }),
        file.name,
      );
      const response = await fetch(`${origin}/api/main/methods/${method}`, {
        method: 'POST',
        headers: await headers(),
        body: form,
      });
      return answer(method, response);
    },
  };
}
