import { createMahtab, type MahtabClient } from '../core/client';

/** The client shared by every element that was not given its own. */
let shared: MahtabClient | null = null;
const listeners = new Set<() => void>();

export const getClient = (): MahtabClient => shared ?? setClient(createMahtab());
export const hasClient = (): boolean => shared !== null;

export function setClient(client: MahtabClient): MahtabClient {
  if (shared && shared !== client) shared.destroy();
  shared = client;
  for (const listener of [...listeners]) listener();
  return client;
}

export function onClientChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
