import type { Request, Response } from "express";
import { z } from "zod";
import {
	addProjectMembers,
	createProjectInvitation,
	createProjectUpdate,
	getAvilableProjectMembers,
	getLatestProjectUpdate,
	getProjectById,
	getProjectMembers,
	getprojectUpdate,
	getWorkspaceProjectsBySlug,
} from "../../services/project.service";

const projectParamsSchema = z.object({
	projectId: z
		.string({ error: "Invalid project ID" })
		.trim()
		.min(1, "Invalid project ID"),
});

const workspaceSlugSchema = z.object({
	slug: z
		.string({ error: "Workspace slug is required" })
		.trim()
		.min(1, "Workspace slug is required"),
});

const nonEmptyText = z.string().trim().min(1);

const projectHealth = z.enum(["ON_TRACK", "AT_RISK", "OFF_TRACK"], {
	error: "Invalid project health",
});

const projectMembersSchema = z.object({
	memberIds: z
		.array(nonEmptyText, {
			error: "memberIds must be a non-empty array of user IDs",
		})
		.min(1, "memberIds must be a non-empty array of user IDs"),
});

const projectInvitationSchema = z.object({
  emails: z
    .array(
      z
        .string({ error: "Valid email is required" })
        .trim()
        .toLowerCase()
        .pipe(z.email({ error: "Valid email is required" })),
    )
    .min(1, { error: "At least one email is required" })
    .max(20, { error: "Maximum 20 emails are allowed" }),
});const projectUpdateSchema = z.object({
	content: z
		.string({ error: "Update content is required" })
		.trim()
		.min(1, "Update content is required"),
	health: projectHealth,
});

export async function listWorkspaceProjects(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "Unauthorized user",
			});
		}

		const userId = req.user.id;

		const params = workspaceSlugSchema.safeParse(req.params);
		if (!params.success) {
			return res.status(400).json({
				success: false,
				message:
					params.error.issues[0]?.message ??
					"Workspace slug is required",
			});
		}
		const { slug } = params.data;

		const projects = await getWorkspaceProjectsBySlug(slug, userId);

		return res.status(200).json({
			success: true,
			projects,
		});
	} catch (error) {
		console.error("Failed to fetch projects:", error);

		if (
			error instanceof Error &&
			error.message === "Workspace not found or unauthorized"
		) {
			return res.status(404).json({
				success: false,
				message: error.message,
			});
		}

		return res.status(500).json({
			success: false,
			message: "Failed to fetch projects",
		});
	}
}

export async function getProject(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "Unauthorized user",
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

		const project = await getProjectById(projectId, userId);

		return res.status(200).json({
			success: true,
			project,
		});
	} catch (error) {
		console.error("Failed to fetch project:", error);

		if (
			error instanceof Error &&
			error.message === "Project not found or unauthorized"
		) {
			return res.status(404).json({
				success: false,
				message: error.message,
			});
		}

		return res.status(500).json({
			success: false,
			message: "Failed to fetch project",
		});
	}
}

export async function listProjectMembers(req: Request, res: Response) {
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

		const members = await getProjectMembers(projectId, userId);

		return res.status(200).json({
			success: true,
			members,
		});
	} catch (error) {
		console.error("Failed to fetch project members:", error);

		if (error instanceof Error) {
			if (error.message === "Project not found or unauthorized") {
				return res.status(404).json({
					success: false,
					message: error.message,
				});
			}
		}

		return res.status(500).json({
			success: false,
			message: "Failed to fetch project members",
		});
	}
}

export async function listAvailableProjectMembers(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "user not exist",
			});
		}

		const params = projectParamsSchema.safeParse(req.params);
		if (!params.success) {
			return res.status(400).json({
				success: false,
				message:
					params.error.issues[0]?.message ?? "Invalid project ID",
			});
		}
		const { projectId } = params.data;

		const userId = req.user.id;

		const availableMembers = await getAvilableProjectMembers(
			projectId,
			userId,
		);

		return res.status(200).json({
			success: true,
			availableMembers,
		});
	} catch (error) {
		console.error("Error fetching avilable project members", error);
		return res.status(500).json({
			success: false,
			message: "Failed to fetch avilable project member",
		});
	}
}

export async function addMembersToProject(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not authenticated",
			});
		}

		const params = projectParamsSchema.safeParse(req.params);
		if (!params.success) {
			return res.status(400).json({
				success: false,
				message:
					params.error.issues[0]?.message ?? "Invalid project ID",
			});
		}
		const { projectId } = params.data;

		const userId = req.user.id;

		const body = projectMembersSchema.safeParse(req.body);
		if (!body.success) {
			return res.status(400).json({
				success: false,
				message:
					body.error.issues[0]?.message ?? "Invalid project members",
			});
		}
		const { memberIds } = body.data;

		const members = await addProjectMembers(projectId, userId, memberIds);

		return res.status(200).json({
			success: true,
			message: "Project members added successfully",
			members,
		});
	} catch (error) {
		console.error("Error adding project members:", error);

		if (error instanceof Error) {
			if (error.message === "Project not found or unauthorized") {
				return res.status(404).json({
					success: false,
					message: error.message,
				});
			}

			if (
				error.message ===
				"You don't have permission to add project members"
			) {
				return res.status(403).json({
					success: false,
					message: error.message,
				});
			}

			if (
				error.message ===
					"One or more users are not workspace members" ||
				error.message === "Select at least one member"
			) {
				return res.status(400).json({
					success: false,
					message: error.message,
				});
			}
		}

		return res.status(500).json({
			success: false,
			message: "Failed to add project members",
		});
	}
}

export async function inviteProjectMember(req: Request, res: Response) {
	if (!req.user) {
		return res.status(401).json({
			success: false,
			message: "User not authenticated",
		});
	}

	const params = projectParamsSchema.safeParse(req.params);
	if (!params.success) {
		return res.status(400).json({
			success: false,
			message: params.error.issues[0]?.message ?? "Invalid project ID",
		});
	}

	const body = projectInvitationSchema.safeParse(req.body);
	if (!body.success) {
		return res.status(400).json({
			success: false,
			message: body.error.issues[0]?.message ?? "Valid email is required",
		});
	}

	try {
  const { invitations, skippedEmails } =
    await createProjectInvitation(
      params.data.projectId,
      body.data.emails,
      req.user.id,
    );
	
  return res.status(201).json({
    success: true,
    invitations,
    skippedEmails,
  });
	} catch (error) {
		if (error instanceof Error) {
			switch (error.message) {
				case "Project not found":
					return res
						.status(404)
						.json({ success: false, message: error.message });
				case "You don't have permission to invite project members":
					return res
						.status(403)
						.json({ success: false, message: error.message });
				case "Project has no default team":
				case "Invitation already pending":
					return res
						.status(409)
						.json({ success: false, message: error.message });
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

		console.error("Error creating project invitation:", error);
		return res.status(500).json({
			success: false,
			message: "Failed to create project invitation",
		});
	}
}

export async function postProjectUpdate(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not found",
			});
		}

		const params = projectParamsSchema.safeParse(req.params);
		if (!params.success) {
			return res.status(400).json({
				success: false,
				message:
					params.error.issues[0]?.message ?? "Invalid project ID",
			});
		}
		const { projectId } = params.data;

		const userId = req.user.id;

		const body = projectUpdateSchema.safeParse(req.body);
		if (!body.success) {
			return res.status(400).json({
				success: false,
				message:
					body.error.issues[0]?.message ?? "Invalid project update",
			});
		}
		const { content, health } = body.data;

		const projectUpdate = await createProjectUpdate(
			projectId,
			userId,
			content,
			health,
		);
		return res.status(201).json({
			success: true,
			message: "Project update created successfully",
			projectUpdate,
		});
	} catch (error) {
		return res.status(500).json({
			success: false,
			message:
				error instanceof Error
					? error.message
					: "Failed to create project update",
		});
	}
}

export async function listProjectUpdates(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not found",
			});
		}

		const params = projectParamsSchema.safeParse(req.params);
		if (!params.success) {
			return res.status(400).json({
				success: false,
				message:
					params.error.issues[0]?.message ?? "Invalid project ID",
			});
		}
		const { projectId } = params.data;

		const userId = req.user.id;

		const projectUpdates = await getprojectUpdate(projectId, userId);

		return res.status(200).json({
			success: true,
			projectUpdates,
		});
	} catch (error) {
		return res.status(500).json({
			success: false,
			message:
				error instanceof Error
					? error.message
					: "Failed to fetch project updates",
		});
	}
}

export async function getLatestUpdate(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not found",
			});
		}

		const params = projectParamsSchema.safeParse(req.params);
		if (!params.success) {
			return res.status(400).json({
				success: false,
				message:
					params.error.issues[0]?.message ?? "Invalid project ID",
			});
		}
		const { projectId } = params.data;

		const userId = req.user.id;

		const latestUpdate = await getLatestProjectUpdate(projectId, userId);

		return res.status(200).json({
			success: true,
			latestUpdate,
		});
	} catch (error) {
		return res.status(500).json({
			success: false,
			message:
				error instanceof Error
					? error.message
					: "Failed to fetch latest project update",
		});
	}
}
