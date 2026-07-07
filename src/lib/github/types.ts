export interface GitHubRepo {
  id: number;
  name: string;
  fullName: string;
  defaultBranch: string;
  private: boolean;
}

export interface GitHubBranch {
  name: string;
  sha: string;
  protected: boolean;
}

export interface GitHubFileEntry {
  path: string;
  type: "file" | "dir";
  sha: string;
  size: number;
}

export interface GitHubFileContent {
  path: string;
  content: string;
  sha: string;
  encoding: "utf-8";
}

export interface FileChange {
  path: string;
  originalContent: string;
  newContent: string;
}

export interface PushChangesRequest {
  owner: string;
  repo: string;
  baseBranch: string;
  newBranch: string;
  commitMessage: string;
  changes: FileChange[];
}

export interface GitHubOAuthTokenResponse {
  access_token: string;
  token_type: string;
  scope: string;
}
