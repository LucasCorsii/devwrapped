/** Formatos "cru" retornados pela API REST do GitHub (apenas os campos usados). */

export interface GitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
  name: string | null;
  company: string | null;
  blog: string | null;
  location: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  type: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  fork: boolean;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  /** Tamanho em KB. */
  size: number;
  pushed_at: string;
  archived: boolean;
}

export interface GitHubEvent {
  id: string;
  type: string;
  created_at: string;
  repo?: { id: number; name: string; url: string };
  payload?: Record<string, unknown>;
}
