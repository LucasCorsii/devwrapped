import { GitHubError } from "./errors";
import { ghFetch } from "./rest";

/**
 * Gráfico de contribuições do ano via GraphQL.
 * Só existe com token (a API GraphQL não aceita requisições anônimas).
 */
const CONTRIBUTIONS_QUERY = /* GraphQL */ `
  query DevWrappedContributions($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        totalPullRequestReviewContributions
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
      }
    }
  }
`;

interface ContributionDay {
  date: string;
  contributionCount: number;
}

interface ContributionsCollection {
  totalCommitContributions: number;
  totalPullRequestContributions: number;
  totalIssueContributions: number;
  totalPullRequestReviewContributions: number;
  contributionCalendar: {
    totalContributions: number;
    weeks: Array<{ contributionDays: ContributionDay[] }>;
  };
}

interface GraphQLResponse {
  data?: { user: { contributionsCollection: ContributionsCollection | null } | null };
  errors?: Array<{ type?: string; message: string }>;
}

export interface RawContributions {
  commits: number;
  pullRequests: number;
  issues: number;
  reviews: number;
  /** Dias do ano com `{ date, count }` — só os dias presentes no calendário. */
  calendar: Array<{ date: string; count: number }>;
}

export async function fetchContributions(
  login: string,
  from: Date,
  to: Date,
): Promise<RawContributions> {
  const response = await ghFetch<GraphQLResponse>("/graphql", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      query: CONTRIBUTIONS_QUERY,
      variables: { login, from: from.toISOString(), to: to.toISOString() },
    }),
  });

  if (response.errors?.length) {
    if (response.errors.some((error) => error.type === "NOT_FOUND")) {
      throw new GitHubError("not_found", "Usuário não encontrado no GitHub.", 404);
    }
    throw new GitHubError("http", `GraphQL: ${response.errors[0].message}`);
  }

  const collection = response.data?.user?.contributionsCollection;
  if (!collection) {
    throw new GitHubError("not_found", "Usuário não encontrado no GitHub.", 404);
  }

  return {
    commits: collection.totalCommitContributions,
    pullRequests: collection.totalPullRequestContributions,
    issues: collection.totalIssueContributions,
    reviews: collection.totalPullRequestReviewContributions,
    calendar: collection.contributionCalendar.weeks.flatMap((week) =>
      week.contributionDays.map((day) => ({
        date: day.date,
        count: day.contributionCount,
      })),
    ),
  };
}
