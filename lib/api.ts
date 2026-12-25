export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, init);
  if (response.status === 401) location.assign("/");
  const body = await response.json().catch(() => ({ error: "Something went wrong. Try again." }));
  if (!response.ok) throw new Error(body.error);
  return body;
}

export const postJson = <T,>(path: string, body: unknown) =>
  api<T>(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
