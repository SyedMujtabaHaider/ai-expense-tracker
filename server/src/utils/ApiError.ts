
export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly details?: Record<string, string>;

  constructor(args: { statusCode: number; message: string; details?: Record<string, string> }) {
    super(args.message);
    this.statusCode = args.statusCode;
    this.details = args.details;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

