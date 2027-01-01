import { beforeEach, vi } from 'vitest';

// Tests must never reach the live date file. A test that needs one stubs its own.
beforeEach(() => { vi.stubGlobal('fetch', async () => { throw new TypeError('No network in tests'); }); });
