export type TeamRole = "ADMIN" | "MEMBER";

export interface Team {
  id: string;
  name: string;
  identifier: string;
  workspaceId: string;
  icon: string | null;
  color: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TeamWithMembership extends Team {
  member: {
    role: TeamRole;
  }[];
}

export interface TeamMember {
  role: TeamRole;
  user: {
    id: string;
    name: string;
    email: string | null;
    imageUrl: string | null;
  };
}