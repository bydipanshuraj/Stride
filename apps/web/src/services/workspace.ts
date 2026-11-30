import type { CreateWorkspaceInput, Workspace } from "@/types/workspace";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getWorkspaceBySlug(
  slug: string,
): Promise<Workspace> {
  const response = await fetch(
    `${BASE_URL}/workspaces/${encodeURIComponent(slug)}`,
    {
      credentials: "include",
    },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch workspace");
  }

  const data = await response.json();

  return data.workspace;
}

export async function getUserWorkspaces(): Promise<Workspace[]> {
  const response = await fetch(
    `${BASE_URL}/workspaces/getworkspaces`,
    {
      credentials: "include",
    },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch workspaces");
  }

  const data = await response.json();

  return data.userworksSpace;
}

export async function createUserWorkspace(
  input: CreateWorkspaceInput,
) {
  const response = await fetch(`${BASE_URL}/workspaces/createworkspace`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to create workspace");
  }

  return data.workspace;
}