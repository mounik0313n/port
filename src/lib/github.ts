import type { Repo } from "./types";

type ApiRepo = {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  topics?: string[];
  fork: boolean;
  size: number;
};

/** Latest public repositories, refreshed at most once an hour. */
export async function getRepos(username: string, hide: string[], limit = 6): Promise<Repo[]> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const res = await fetch(`https://api.github.com/users/${username}/repos?sort=pushed&per_page=100`, {
      headers,
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as ApiRepo[];
    const hidden = new Set(hide.map((h) => h.toLowerCase()));
    return data
      .filter((r) => !r.fork && r.size > 0 && !hidden.has(r.name.toLowerCase()) && (r.description ?? "").trim().length > 12)
      .slice(0, limit)
      .map((r) => ({
        name: r.name,
        description: r.description,
        url: r.html_url,
        homepage: r.homepage || null,
        language: r.language,
        stars: r.stargazers_count,
        forks: r.forks_count,
        pushedAt: r.pushed_at,
        topics: r.topics ?? [],
      }));
  } catch {
    return [];
  }
}
