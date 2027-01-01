export type MahtabErrorCode = 'INVALID_CONFIG' | 'INVALID_DATE' | 'LOCATION_DENIED' | 'LOCATION_UNAVAILABLE' | 'UNSUPPORTED' | 'NO_TIMES';

export class MahtabError extends Error {
  constructor(readonly code: MahtabErrorCode, message: string) {
    super(`[mahtab] ${message}`);
    this.name = 'MahtabError';
  }
}
