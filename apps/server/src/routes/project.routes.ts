import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware";
import {
	listWorkspaceProjects,
	getProject,
	listProjectMembers,
	listAvailableProjectMembers,
	addMembersToProject,
	inviteProjectMember,
	postProjectUpdate,
	listProjectUpdates,
	getLatestUpdate,
} from "../controllers/projects/controller.project";
import CreateProjectController from "../controllers/projects/controller.create_project";

const router = Router();

router.post(
	"/:workspaceId/createproject",
	authMiddleware,
	CreateProjectController.process,
);

router.get("/workspace/:slug/projects", authMiddleware, listWorkspaceProjects);

router.get("/:projectId", authMiddleware, getProject);

router.get("/:projectId/members", authMiddleware, listProjectMembers);

router.get(
	["/:projectId/available-members", "/:projectId/avilable-members"],
	authMiddleware,
	listAvailableProjectMembers,
);

router.post("/:projectId/members", authMiddleware, addMembersToProject);

router.post("/:projectId/invitations", authMiddleware, inviteProjectMember);

router.post("/:projectId/postupdate", authMiddleware, postProjectUpdate);

router.get("/:projectId/updates", authMiddleware, listProjectUpdates);

router.get("/:projectId/updates/latest", authMiddleware, getLatestUpdate);

export default router;
