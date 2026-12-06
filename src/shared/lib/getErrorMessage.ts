export const DEFAULT_ERROR_MESSAGE = "Something went wrong";

export function getErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : DEFAULT_ERROR_MESSAGE;
}
