import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware";
import { uploadWorkspacelogo } from "../middleware/upload.middleware";
import requireWorkspaceManager from "../middleware/workspacepermission.middleware";
import {
	postWorkspace,
	listUserWorkspaces,
	getWorkspace,
	patchWorkspaceLogo,
	inviteWorkspaceMember,
	listMyWorkspaceInvitations,
	acceptInvitation,
	rejectInvitation,
	listWorkspaceMembers,
} from "../controllers/workspaces/controller.workspace";

const router = Router();

router.post("/createworkspace", authMiddleware, postWorkspace);

router.get("/getworkspaces", authMiddleware, listUserWorkspaces);

router.get("/:slug", authMiddleware, getWorkspace);

router.patch(
	"/:slug/logo",
	authMiddleware,
	requireWorkspaceManager,
	uploadWorkspacelogo,
	patchWorkspaceLogo,
);

router.post(
	"/:slug/workspaceinvitation",
	authMiddleware,
	inviteWorkspaceMember,
);

router.get("/invitation/mine", authMiddleware, listMyWorkspaceInvitations);

router.post("/accept", authMiddleware, acceptInvitation);

router.post("/reject", authMiddleware, rejectInvitation);

router.get("/:slug/members", authMiddleware, listWorkspaceMembers);

export default router;
