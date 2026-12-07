import { Router } from "express";
import authMiddleware from "../middleware/aut.middleware";
import {
	postIssue,
	listProjectIssues,
	patchIssue,
	removeIssue,
} from "../controllers/issues/controller.issue";

const router = Router();

router.post("/:projectId/issue", authMiddleware, postIssue);

router.get("/:projectId/getIssue", authMiddleware, listProjectIssues);

router.patch("/:projectId/issues/:issueId", authMiddleware, patchIssue);

router.delete("/:projectId/issues/:issueId", authMiddleware, removeIssue);

export default router;
