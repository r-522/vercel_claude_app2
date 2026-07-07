import { GITHUB_API_BASE, GITHUB_OAUTH_TOKEN_URL } from "@/lib/github/constants";
import type {
  FileChange,
  GitHubBranch,
  GitHubFileContent,
  GitHubFileEntry,
  GitHubOAuthTokenResponse,
  GitHubRepo,
  PushChangesRequest,
} from "@/lib/github/types";

class GitHubApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "GitHubApiError";
  }
}

async function githubFetch(token: string, path: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(`${GITHUB_API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...init?.headers,
    },
  });
  if (!response.ok) {
    throw new GitHubApiError(`GitHub API error: ${response.status}`, response.status);
  }
  return response;
}

export async function exchangeCodeForToken(
  clientId: string,
  clientSecret: string,
  code: string,
): Promise<string> {
  const response = await fetch(GITHUB_OAUTH_TOKEN_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
    }),
  });
  if (!response.ok) {
    throw new GitHubApiError("Failed to exchange OAuth code", response.status);
  }
  const data = (await response.json()) as GitHubOAuthTokenResponse & { error?: string };
  if (data.error || !data.access_token) {
    throw new GitHubApiError("OAuth token exchange rejected", 401);
  }
  return data.access_token;
}

export async function getAuthenticatedUser(token: string): Promise<{ login: string }> {
  const response = await githubFetch(token, "/user");
  return response.json();
}

export async function listRepos(token: string): Promise<GitHubRepo[]> {
  const response = await githubFetch(token, "/user/repos?per_page=100&sort=updated");
  const data = (await response.json()) as Array<{
    id: number;
    name: string;
    full_name: string;
    default_branch: string;
    private: boolean;
  }>;
  return data.map((repo) => ({
    id: repo.id,
    name: repo.name,
    fullName: repo.full_name,
    defaultBranch: repo.default_branch,
    private: repo.private,
  }));
}

export async function listBranches(token: string, owner: string, repo: string): Promise<GitHubBranch[]> {
  const response = await githubFetch(token, `/repos/${owner}/${repo}/branches?per_page=100`);
  const data = (await response.json()) as Array<{
    name: string;
    commit: { sha: string };
    protected: boolean;
  }>;
  return data.map((branch) => ({
    name: branch.name,
    sha: branch.commit.sha,
    protected: branch.protected,
  }));
}

export async function listContents(
  token: string,
  owner: string,
  repo: string,
  path: string,
  ref: string,
): Promise<GitHubFileEntry[] | GitHubFileContent> {
  const response = await githubFetch(
    token,
    `/repos/${owner}/${repo}/contents/${encodeURIComponent(path)}?ref=${encodeURIComponent(ref)}`,
  );
  const data = await response.json();

  if (Array.isArray(data)) {
    return data.map((entry: { path: string; type: string; sha: string; size: number }) => ({
      path: entry.path,
      type: entry.type === "dir" ? "dir" : "file",
      sha: entry.sha,
      size: entry.size,
    }));
  }

  const file = data as { path: string; content: string; sha: string; encoding: string };
  const content = file.encoding === "base64" ? Buffer.from(file.content, "base64").toString("utf-8") : file.content;
  return {
    path: file.path,
    content,
    sha: file.sha,
    encoding: "utf-8",
  };
}

async function getRefSha(token: string, owner: string, repo: string, branch: string): Promise<string> {
  const response = await githubFetch(token, `/repos/${owner}/${repo}/git/ref/heads/${encodeURIComponent(branch)}`);
  const data = (await response.json()) as { object: { sha: string } };
  return data.object.sha;
}

async function createBranchRef(
  token: string,
  owner: string,
  repo: string,
  newBranch: string,
  fromSha: string,
): Promise<void> {
  await githubFetch(token, `/repos/${owner}/${repo}/git/refs`, {
    method: "POST",
    body: JSON.stringify({
      ref: `refs/heads/${newBranch}`,
      sha: fromSha,
    }),
  });
}

async function getFileShaIfExists(
  token: string,
  owner: string,
  repo: string,
  path: string,
  branch: string,
): Promise<string | undefined> {
  try {
    const response = await githubFetch(
      token,
      `/repos/${owner}/${repo}/contents/${encodeURIComponent(path)}?ref=${encodeURIComponent(branch)}`,
    );
    const data = (await response.json()) as { sha: string };
    return data.sha;
  } catch {
    return undefined;
  }
}

async function putFileContent(
  token: string,
  owner: string,
  repo: string,
  path: string,
  branch: string,
  content: string,
  message: string,
  sha: string | undefined,
): Promise<void> {
  await githubFetch(token, `/repos/${owner}/${repo}/contents/${encodeURIComponent(path)}`, {
    method: "PUT",
    body: JSON.stringify({
      message,
      content: Buffer.from(content, "utf-8").toString("base64"),
      branch,
      sha,
    }),
  });
}

export async function putFile(
  token: string,
  owner: string,
  repo: string,
  path: string,
  branch: string,
  content: string,
  message: string,
): Promise<void> {
  const existingSha = await getFileShaIfExists(token, owner, repo, path, branch);
  await putFileContent(token, owner, repo, path, branch, content, message, existingSha);
}

export async function pushChanges(
  token: string,
  request: PushChangesRequest,
): Promise<{ branch: string; url: string }> {
  const { owner, repo, baseBranch, newBranch, commitMessage, changes } = request;
  const baseSha = await getRefSha(token, owner, repo, baseBranch);
  await createBranchRef(token, owner, repo, newBranch, baseSha);

  for (const change of changes) {
    const existingSha = await getFileShaIfExists(token, owner, repo, change.path, newBranch);
    await putFileContent(token, owner, repo, change.path, newBranch, change.newContent, commitMessage, existingSha);
  }

  return {
    branch: newBranch,
    url: `https://github.com/${owner}/${repo}/tree/${newBranch}`,
  };
}

export function diffChanges(changes: FileChange[]): FileChange[] {
  return changes.filter((change) => change.originalContent !== change.newContent);
}
