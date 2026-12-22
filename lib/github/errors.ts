export type GitHubErrorKind =
  | "not_found"
  | "rate_limited"
  | "bad_token"
  | "network"
  | "http"
  | "invalid_username";

export class GitHubError extends Error {
  readonly kind: GitHubErrorKind;
  readonly status: number | undefined;

  constructor(kind: GitHubErrorKind, message: string, status?: number) {
    super(message);
    this.name = "GitHubError";
    this.kind = kind;
    this.status = status;
  }
}

export function isGitHubError(error: unknown): error is GitHubError {
  return error instanceof GitHubError;
}
