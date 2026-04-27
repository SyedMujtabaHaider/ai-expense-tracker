import { ApiError } from "./ApiError";


export function requireParam(value: string | string[] | undefined, name: string): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new ApiError({ statusCode: 400, message: `Missing or invalid parameter: ${name}.` });
  }
  return value;
}

