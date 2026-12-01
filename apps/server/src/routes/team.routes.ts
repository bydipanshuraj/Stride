import { Router, type Request, type Response } from "express";
import authMiddleware from "../middleware/aut.middleware";

import {
  createTeam,
  getWorkspaceTeams,
  getUserTeams,
  getTeamById,
  getTeamMembers,
  joinTeam,
  leaveTeam,
  updateTeam,
  deleteTeam,
  addTeamMembers,
  removeTeamMembers,
  updateTeamMemberRole,
} from "../services/team.service";

const router = Router();

class ValidationError extends Error {}

function validateId(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new ValidationError(`Invalid ${field}`);
  }

  return value.trim();
}

function validateName(value: unknown): string {
  if (typeof value !== "string" || !value.trim() || value.trim().length > 100) {
    throw new ValidationError("Team name must contain 1-100 characters");
  }

  return value.trim();
}

function validateIdentifier(value: unknown): string {
  if (typeof value !== "string") {
    throw new ValidationError("Identifier is required");
  }

  const identifier = value.trim().toUpperCase();

  if (!/^[A-Z0-9]{2,10}$/.test(identifier)) {
    throw new ValidationError(
      "Identifier must contain 2-10 alphanumeric characters",
    );
  }

  return identifier;
}

function validateOptionalString(
  value: unknown,
  field: string,
): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== "string" || !value.trim()) {
    throw new ValidationError(`Invalid ${field}`);
  }

  return value.trim();
}

function validateUserIds(value: unknown): string[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new ValidationError("Select at least one user");
  }

  if (value.length > 100) {
    throw new ValidationError("A maximum of 100 users can be selected");
  }

  const userIds = value.map((id) => validateId(id, "user ID"));

  return [...new Set(userIds)];
}

function validateBody(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ValidationError("Invalid request body");
  }

  return body as Record<string, unknown>;
}

function handleTeamError(res: Response, error: unknown) {
  if (error instanceof ValidationError) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  if (typeof error === "object" && error !== null && "code" in error) {
    switch (error.code) {
      case "P2002":
        return res.status(409).json({
          success: false,
          message: "Team identifier or membership already exists",
        });

      case "P2025":
        return res.status(404).json({
          success: false,
          message: "Requested resource not found",
        });

      case "P2003":
        return res.status(409).json({
          success: false,
          message: "Operation conflicts with related database records",
        });

      case "P2034":
        return res.status(409).json({
          success: false,
          message: "A concurrent operation occurred. Please try again",
        });
    }
  }

  if (error instanceof Error) {
    const message = error.message;
    const normalizedMessage = message.toLowerCase();

    const forbiddenErrors = [
      "not the workspace member",
      "you are not member of the workspace",
      "you are not a member of the workspace",
    ];

    const notFoundErrors = [
      "team not found",
      "team not found in this workspace",
      "user is not a member of the team",
      "user not member of the team",
      "you are not a member of this team",
    ];

    const conflictErrors = [
      "already member of this team",
      "user already member of the team",
      "assign another team admin before leaving the team",
      "cannot remove the last team admin",
      "cannot demote the last team admin",
      "cannot delete the last team of the workspace",
      "team must have at least one admin",
    ];

    const badRequestErrors = [
      "no users selected",
      "some users are not members of the workspace",
      "some users are not members of the team",
      "user not member of the workspace",
    ];

    if (
      forbiddenErrors.includes(normalizedMessage) ||
      normalizedMessage.startsWith("you do not have permission")
    ) {
      return res.status(403).json({
        success: false,
        message,
      });
    }

    if (notFoundErrors.includes(normalizedMessage)) {
      return res.status(404).json({
        success: false,
        message,
      });
    }

    if (conflictErrors.includes(normalizedMessage)) {
      return res.status(409).json({
        success: false,
        message,
      });
    }

    if (badRequestErrors.includes(normalizedMessage)) {
      return res.status(400).json({
        success: false,
        message,
      });
    }
  }

  console.error("Team operation failed:", error);

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}

router.post(
  "/:workspaceId/teams",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }

      const userId = req.user.id;

      const workspaceId = validateId(req.params.workspaceId, "workspace ID");

      const body = validateBody(req.body);

      const name = validateName(body.name);
      const identifier = validateIdentifier(body.identifier);
      const icon = validateOptionalString(body.icon, "icon");
      const color = validateOptionalString(body.color, "color");

      const team = await createTeam(
        name,
        identifier,
        userId,
        workspaceId,
        icon,
        color,
      );

      return res.status(201).json({
        success: true,
        message: "Team created successfully",
        team,
      });
    } catch (error) {
      return handleTeamError(res, error);
    }
  },
);

router.get(
  "/:workspaceId/teams",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }

      const userId = req.user.id;

      const workspaceId = validateId(req.params.workspaceId, "workspace ID");

      const teams = await getWorkspaceTeams(workspaceId, userId);

      return res.status(200).json({
        success: true,
        teams,
      });
    } catch (error) {
      return handleTeamError(res, error);
    }
  },
);

router.get(
  "/:workspaceId/teams/me",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }

      const userId = req.user.id;

      const workspaceId = validateId(req.params.workspaceId, "workspace ID");

      const teams = await getUserTeams(userId, workspaceId);

      return res.status(200).json({
        success: true,
        teams,
      });
    } catch (error) {
      return handleTeamError(res, error);
    }
  },
);

router.get(
  "/:workspaceId/teams/:teamId",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }

      const userId = req.user.id;

      const workspaceId = validateId(req.params.workspaceId, "workspace ID");

      const teamId = validateId(req.params.teamId, "team ID");

      const team = await getTeamById(workspaceId, userId, teamId);

      return res.status(200).json({
        success: true,
        team,
      });
    } catch (error) {
      return handleTeamError(res, error);
    }
  },
);

router.get(
  "/:workspaceId/teams/:teamId/members",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }

      const userId = req.user.id;

      const workspaceId = validateId(req.params.workspaceId, "workspace ID");

      const teamId = validateId(req.params.teamId, "team ID");

      const members = await getTeamMembers(teamId, workspaceId, userId);

      return res.status(200).json({
        success: true,
        members,
      });
    } catch (error) {
      return handleTeamError(res, error);
    }
  },
);

router.post(
  "/:workspaceId/teams/:teamId/join",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }

      const userId = req.user.id;

      const workspaceId = validateId(req.params.workspaceId, "workspace ID");

      const teamId = validateId(req.params.teamId, "team ID");

      const membership = await joinTeam(workspaceId, userId, teamId);

      return res.status(201).json({
        success: true,
        message: "Team joined successfully",
        membership,
      });
    } catch (error) {
      return handleTeamError(res, error);
    }
  },
);

router.post(
  "/:workspaceId/teams/:teamId/leave",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }

      const userId = req.user.id;

      const workspaceId = validateId(req.params.workspaceId, "workspace ID");

      const teamId = validateId(req.params.teamId, "team ID");

      await leaveTeam(workspaceId, userId, teamId);

      return res.status(200).json({
        success: true,
        message: "Team left successfully",
      });
    } catch (error) {
      return handleTeamError(res, error);
    }
  },
);

router.patch(
  "/:workspaceId/teams/:teamId",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }

      const userId = req.user.id;

      const workspaceId = validateId(req.params.workspaceId, "workspace ID");

      const teamId = validateId(req.params.teamId, "team ID");

      const body = validateBody(req.body);

      const data: {
        name?: string;
        identifier?: string;
        icon?: string | null;
        color?: string | null;
      } = {};

      if (body.name !== undefined) {
        data.name = validateName(body.name);
      }

      if (body.identifier !== undefined) {
        data.identifier = validateIdentifier(body.identifier);
      }

      if (body.icon !== undefined) {
        data.icon =
          body.icon === null ? null : validateOptionalString(body.icon, "icon");
      }

      if (body.color !== undefined) {
        data.color =
          body.color === null
            ? null
            : validateOptionalString(body.color, "color");
      }

      if (Object.keys(data).length === 0) {
        throw new ValidationError("No fields provided for update");
      }

      const team = await updateTeam(workspaceId, userId, teamId, data);

      return res.status(200).json({
        success: true,
        message: "Team updated successfully",
        team,
      });
    } catch (error) {
      return handleTeamError(res, error);
    }
  },
);

router.delete(
  "/:workspaceId/teams/:teamId",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }

      const userId = req.user.id;

      const workspaceId = validateId(req.params.workspaceId, "workspace ID");

      const teamId = validateId(req.params.teamId, "team ID");

      await deleteTeam(workspaceId, teamId, userId);

      return res.status(200).json({
        success: true,
        message: "Team deleted successfully",
      });
    } catch (error) {
      return handleTeamError(res, error);
    }
  },
);

router.post(
  "/:workspaceId/teams/:teamId/members",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }

      const userId = req.user.id;

      const workspaceId = validateId(req.params.workspaceId, "workspace ID");

      const teamId = validateId(req.params.teamId, "team ID");

      const body = validateBody(req.body);

      const targetedUserIds = validateUserIds(body.targetedUserIds);

      const result = await addTeamMembers(
        workspaceId,
        teamId,
        userId,
        targetedUserIds,
      );

      return res.status(200).json({
        success: true,
        message: "Team members added successfully",
        count: result.count,
      });
    } catch (error) {
      return handleTeamError(res, error);
    }
  },
);

router.delete(
  "/:workspaceId/teams/:teamId/members",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }

      const userId = req.user.id;

      const workspaceId = validateId(req.params.workspaceId, "workspace ID");

      const teamId = validateId(req.params.teamId, "team ID");

      const body = validateBody(req.body);

      const targetedUserIds = validateUserIds(body.targetedUserIds);

      const result = await removeTeamMembers(
        workspaceId,
        teamId,
        userId,
        targetedUserIds,
      );

      return res.status(200).json({
        success: true,
        message: "Team members removed successfully",
        count: result.count,
      });
    } catch (error) {
      return handleTeamError(res, error);
    }
  },
);

router.patch(
  "/:workspaceId/teams/:teamId/members/:targetedUserId/role",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }

      const userId = req.user.id;

      const workspaceId = validateId(req.params.workspaceId, "workspace ID");

      const teamId = validateId(req.params.teamId, "team ID");

      const targetedUserId = validateId(
        req.params.targetedUserId,
        "target user ID",
      );

      const body = validateBody(req.body);

      const role = body.role;

      if (role !== "ADMIN" && role !== "MEMBER") {
        throw new ValidationError("Role must be ADMIN or MEMBER");
      }

      const membership = await updateTeamMemberRole(
        workspaceId,
        teamId,
        userId,
        targetedUserId,
        role,
      );

      return res.status(200).json({
        success: true,
        message: "Team member role updated successfully",
        membership,
      });
    } catch (error) {
      return handleTeamError(res, error);
    }
  },
);

export default router;
