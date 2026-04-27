
export class ApiResponse<TData> {
  public readonly statusCode: number;
  public readonly message: string;
  public readonly data: TData;

  constructor(statusCode: number, data: TData, message: string) {
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
  }
}

