// Configuration des tests Vitest
import { beforeAll } from 'vitest';

beforeAll(() => {
  // Initialisation d'éventuels mocks globaux (ex: crypto.randomUUID)
  if (!globalThis.crypto) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).crypto = {};
  }
});
