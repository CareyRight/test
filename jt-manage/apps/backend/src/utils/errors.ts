export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function handleError(err: unknown) {
  if (err instanceof HttpError) return err;
  return new HttpError(500, (err as Error)?.message ?? "Unknown error");
}
