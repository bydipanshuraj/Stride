import type {
  ProjectPriority,
  ProjectStatus,
} from "@/constants/project-config";

export type Project = {
  id: string;
  name: string;
  workspaceId: string;
  description: string | null;
  status: ProjectStatus;
  icon: string;
  color: string;
  priority: ProjectPriority;
  tags: string[];
  startDate: string;
  dueDate: string;
  key: string;
  totalIssues: number;
  completedIssues: number;

  members: {
    userId: string;
    role: "LEAD" | "MEMBER";
    user: {
      id: string;
      name: string;
      imageUrl: string | null;
    };
  }[];
};