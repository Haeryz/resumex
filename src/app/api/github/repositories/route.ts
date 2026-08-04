import { cookies } from "next/headers";

const githubHeaders = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
};

export async function GET() {
  const accessToken = (await cookies()).get("github_access_token")?.value;
  if (!accessToken) return Response.json({ connected: false }, { status: 401 });

  const headers = { ...githubHeaders, Authorization: `Bearer ${accessToken}` };
  const userResponse = await fetch("https://api.github.com/user", { headers, cache: "no-store" });
  if (!userResponse.ok) return Response.json({ error: "GitHub authorization expired." }, { status: 401 });
  const user = (await userResponse.json()) as { login: string; avatar_url: string };
  const repositories: Array<Record<string, unknown>> = [];

  for (let page = 1; ; page += 1) {
    const repositoriesResponse = await fetch(`https://api.github.com/user/repos?visibility=all&affiliation=owner&sort=updated&per_page=100&page=${page}`, { headers, cache: "no-store" });
    if (!repositoriesResponse.ok) return Response.json({ error: "GitHub repositories could not be loaded." }, { status: 502 });
    const pageRepositories = (await repositoriesResponse.json()) as Array<Record<string, unknown>>;
    repositories.push(...pageRepositories.map((repository) => ({
      id: repository.id,
      name: repository.name,
      fullName: repository.full_name,
      description: repository.description,
      htmlUrl: repository.html_url,
      language: repository.language,
      stars: repository.stargazers_count,
      updatedAt: repository.updated_at,
      private: repository.private,
    })));
    if (!repositoriesResponse.headers.get("link")?.includes('rel="next"')) break;
  }

  return Response.json({ connected: true, user, repositories });
}
