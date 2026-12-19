import type { Request, Response } from "express";
import { z } from "zod";
import {
	createIssue,
	createIssueInvitation,
	deleteIssue,
	getProjectIssue,
	updateIssue,
} from "../../services/issue.service";
import { IssuePriority, IssueStatus, IssueType } from "@stride/database";

const projectId = z
	.string({ error: "Project ID is required" })
	.trim()
	.min(1, "Project ID is required");

const projectParamsSchema = z.object({ projectId });

const issueParamsSchema = projectParamsSchema.extend({
	issueId: z
		.string({ error: "Issue ID is required" })
		.trim()
		.min(1, "Issue ID is required"),
});

const issueInvitationSchema = z.object({
	email: z
		.string({ error: "Valid email is required" })
		.trim()
		.pipe(z.email({ error: "Valid email is required" })),
});

const issueTitle = z
	.string({ error: "Invalid issue title" })
	.trim()
	.min(1, "Invalid issue title");

const issueDescription = z
	.string({ error: "Description must be a string" })
	.trim();

const issueFields = {
	priority: z
		.enum(IssuePriority, { error: "Invalid issue priority" })
		.optional(),
	status: z.enum(IssueStatus, { error: "Invalid issue status" }).optional(),
	type: z.enum(IssueType, { error: "Invalid issue type" }).optional(),
	labels: z
		.array(z.string({ error: "Labels must be an array of strings" }), {
			error: "Labels must be an array of strings",
		})
		.optional(),
	assigneeId: z
		.string({ error: "Invalid assignee ID" })
		.trim()
		.min(1, "Invalid assignee ID")
		.nullish(),
	dueDate: z
		.string({ error: "Invalid due date" })
		.trim()
		.refine(
			(value) => Number.isFinite(Date.parse(value)),
			"Invalid due date",
		)
		.nullish(),
};

const createIssueSchema = z
	.object({
		...issueFields,
		startDate: z
			.string({ error: "Invalid start date" })
			.trim()
			.refine(
				(value) => Number.isFinite(Date.parse(value)),
				"Invalid start date",
			)
			.nullish(),
		icon: z
			.string({ error: "Invalid issue icon" })
			.trim()
			.min(1, "Invalid issue icon")
			.max(100)
			.nullish(),
		color: z
			.string({ error: "Invalid issue color" })
			.regex(/^#[0-9A-Fa-f]{6}$/, "Invalid issue color")
			.nullish(),
		teamId: z
			.string({ error: "Team is required" })
			.trim()
			.min(1, "Team is required"),
		title: z
			.string({ error: "Issue title is required" })
			.trim()
			.min(1, "Issue title is required"),
		description: issueDescription.nullish(),
	})
	.refine(
		({ startDate, dueDate }) =>
			!startDate ||
			!dueDate ||
			Date.parse(startDate) <= Date.parse(dueDate),
		{
			message: "Due date cannot be earlier than start date",
			path: ["dueDate"],
		},
	);

const updateIssueSchema = z
	.object({
		...issueFields,
		title: issueTitle.optional(),
		description: issueDescription.optional(),
	})
	.refine(
		(data) => Object.values(data).some((value) => value !== undefined),
		{
			message: "At least one field is required to update an issue",
		},
	);

export async function postIssue(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "use not exist",
			});
		}

		const createdById = req.user.id;
		const params = projectParamsSchema.safeParse(req.params);
		if (!params.success) {
			return res.status(400).json({
				success: false,
				message:
					params.error.issues[0]?.message ?? "Invalid project ID",
			});
		}
		const { projectId } = params.data;

		const body = createIssueSchema.safeParse(req.body);
		if (!body.success) {
			return res.status(400).json({
				success: false,
				message: body.error.issues[0]?.message ?? "Invalid issue data",
			});
		}
		const {
			teamId,
			title,
			description,
			priority,
			status,
			type,
			labels,
			assigneeId,
			dueDate,
			startDate,
			icon,
			color,
		} = body.data;

		const issue = await createIssue(
			title,
			description ?? "",
			priority ?? IssuePriority.MEDIUM,
			status ?? IssueStatus.TO_DO,
			projectId,
			assigneeId ?? null,
			createdById,
			dueDate ?? null,
			type ?? IssueType.TASK,
			labels ?? [],
			teamId,
			{ startDate, icon, color },
		);

		return res.status(201).json({
			success: true,
			message: "Issue created successfully",
			issue,
		});
	} catch (error) {
		console.error("Failed to create issue:", error);

		if (error instanceof Error) {
			if (error.message === "Team does not belong to this project") {
				return res
					.status(400)
					.json({ success: false, message: error.message });
			}
			if (error.message === "Project not found") {
				return res.status(404).json({
					success: false,
					message: error.message,
				});
			}

			if (
				error.message === "You are not a member of this workspace" ||
				error.message === "You are not a member of this project" ||
				error.message === "Assignee is not a member of this project"
			) {
				return res.status(403).json({
					success: false,
					message: error.message,
				});
			}
		}

		return res.status(500).json({
			success: false,
			message: "Failed to create issue",
		});
	}
}

export async function listProjectIssues(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "user not exist",
			});
		}

		const userId = req.user.id;

		const params = projectParamsSchema.safeParse(req.params);
		if (!params.success) {
			return res.status(400).json({
				success: false,
				message:
					params.error.issues[0]?.message ?? "Invalid project ID",
			});
		}
		const { projectId } = params.data;

		const getIssue = await getProjectIssue(projectId, userId);

		return res.status(200).json({
			success: true,
			getIssue,
		});
	} catch (error) {
		console.error("Failed to fetch issues:", error);

		return res.status(500).json({
			success: false,
			message: "Failed to fetch issues",
		});
	}
}

export async function patchIssue(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "use not exist",
			});
		}

		const createdById = req.user.id;
		const params = issueParamsSchema.safeParse(req.params);
		if (!params.success) {
			return res.status(400).json({
				success: false,
				message:
					params.error.issues[0]?.message ??
					"Invalid project or issue ID",
			});
		}
		const { projectId, issueId } = params.data;

		const body = updateIssueSchema.safeParse(req.body);
		if (!body.success) {
			return res.status(400).json({
				success: false,
				message: body.error.issues[0]?.message ?? "Invalid issue data",
			});
		}

		const updatedIssue = await updateIssue(
			createdById,
			projectId,
			issueId,
			body.data,
		);

		return res.status(200).json({
			success: true,
			message: "Issue updated successfully",
			issue: updatedIssue,
		});
	} catch (error) {
		console.error("Failed to update issue:", error);

		return res.status(500).json({
			success: false,
			message: "Failed to update issue",
		});
	}
}

export async function inviteIssueAssignee(req: Request, res: Response) {
	if (!req.user) {
		return res.status(401).json({
			success: false,
			message: "User not authenticated",
		});
	}

	const params = issueParamsSchema.safeParse(req.params);
	if (!params.success) {
		return res.status(400).json({
			success: false,
			message:
				params.error.issues[0]?.message ??
				"Invalid project or issue ID",
		});
	}

	const body = issueInvitationSchema.safeParse(req.body);
	if (!body.success) {
		return res.status(400).json({
			success: false,
			message: body.error.issues[0]?.message ?? "Valid email is required",
		});
	}

	try {
		const invitation = await createIssueInvitation(
			params.data.projectId,
			params.data.issueId,
			body.data.email,
			req.user.id,
		);

		return res.status(201).json({ success: true, invitation });
	} catch (error) {
		if (error instanceof Error) {
			const failure = { success: false, message: error.message };

			switch (error.message) {
				case "Issue not found in this project":
					return res.status(404).json(failure);
				case "You do not have permission to invite issue assignees":
					return res.status(403).json(failure);
				case "Issue must belong to a team in this project":
				case "Issue already has an assignee":
				case "Invitation already pending":
					return res.status(409).json(failure);
			}
		}

		if (
			typeof error === "object" &&
			error !== null &&
			"code" in error &&
			error.code === "P2034"
		) {
			return res.status(409).json({
				success: false,
				message: "A concurrent operation occurred. Please try again",
			});
		}

		console.error("Failed to create issue invitation:", error);
		return res.status(500).json({
			success: false,
			message: "Failed to create issue invitation",
		});
	}
}

export async function removeIssue(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not authenticated",
			});
		}

		const userId = req.user.id;
		const params = issueParamsSchema.safeParse(req.params);
		if (!params.success) {
			return res.status(400).json({
				success: false,
				message:
					params.error.issues[0]?.message ??
					"Invalid project or issue ID",
			});
		}
		const { projectId, issueId } = params.data;

		const deletedIssue = await deleteIssue(projectId, issueId, userId);

		return res.status(200).json({
			success: true,
			message: "Issue deleted successfully",
			issue: deletedIssue,
		});
	} catch (error) {
		console.error("Failed to delete issue:", error);

		if (error instanceof Error) {
			if (
				error.message === "Project not found" ||
				error.message === "Issue not found in this project"
			) {
				return res.status(404).json({
					success: false,
					message: error.message,
				});
			}

			if (
				error.message === "You are not a member of this workspace" ||
				error.message === "You don't have permission to delete issues"
			) {
				return res.status(403).json({
					success: false,
					message: error.message,
				});
			}
		}

		return res.status(500).json({
			success: false,
			message: "Failed to delete issue",
		});
	}
}
