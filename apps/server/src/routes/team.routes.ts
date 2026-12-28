import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware";
import {
	postTeam,
	listWorkspaceTeams,
	listUserTeams,
	getTeam,
	listTeamMembers,
	joinExistingTeam,
	leaveExistingTeam,
	patchTeam,
	removeTeam,
	addMembersToTeam,
	inviteTeamMember,
	removeMembersFromTeam,
	patchTeamMemberRole,
} from "../controllers/teams/controller.team";

const router = Router();

router.post("/:workspaceId/teams", authMiddleware, postTeam);

router.get("/:workspaceId/teams", authMiddleware, listWorkspaceTeams);

router.get("/:workspaceId/teams/me", authMiddleware, listUserTeams);

router.get("/:workspaceId/teams/:teamId", authMiddleware, getTeam);

router.get(
	"/:workspaceId/teams/:teamId/members",
	authMiddleware,
	listTeamMembers,
);

router.post(
	"/:workspaceId/teams/:teamId/join",
	authMiddleware,
	joinExistingTeam,
);

router.post(
	"/:workspaceId/teams/:teamId/leave",
	authMiddleware,
	leaveExistingTeam,
);

router.patch("/:workspaceId/teams/:teamId", authMiddleware, patchTeam);

router.delete("/:workspaceId/teams/:teamId", authMiddleware, removeTeam);

router.post(
	"/:workspaceId/teams/:teamId/members",
	authMiddleware,
	addMembersToTeam,
);

router.post(
	"/:workspaceId/teams/:teamId/invitations",
	authMiddleware,
	inviteTeamMember,
);

router.delete(
	"/:workspaceId/teams/:teamId/members",
	authMiddleware,
	removeMembersFromTeam,
);

router.patch(
	"/:workspaceId/teams/:teamId/members/:targetedUserId/role",
	authMiddleware,
	patchTeamMemberRole,
);

export default router;
