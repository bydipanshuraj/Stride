import type { Request, Response } from "express";
import { z } from "zod";
import {
	acceptWorkspaceInvitation,
	createWorkspace,
	createWorkspaceInvitation,
	getMyWorkspaceInvitation,
	getUserWorkspace,
	getWorkspaceBySlug,
	getWorkspaceMembers,
	rejectWorkspaceInvitation,
	updateWorkspaceLogo,
} from "../../services/workspace.service";
import { validateWorkspaceLogo } from "../../utils/validate-image";
import {
	deleteLogofromR2,
	getLogoSignedUrl,
	uploadLogoToR2,
} from "../../services/r2.service";
import { prisma } from "@stride/database";

const workspaceSlugSchema = z.object({
	slug: z
		.string({ error: "Invalid workspace slug" })
		.trim()
		.min(1, "Invalid workspace slug"),
});

const createWorkspaceSchema = z.object({
	name: z
		.string({ error: "Workspace name is missing" })
		.trim()
		.min(1, "Workspace name is missing"),
	slug: z
		.string({ error: "Slug is missing" })
		.trim()
		.min(1, "Slug is missing")
		.toLowerCase()
		.regex(
			/^[a-z0-9]+(?:-[a-z0-9]+)*$/,
			"Slug can only contain lowercase letters, numbers, and single hyphens between words",
		),
	projectName: z
		.string({ error: "Project name is missing" })
		.trim()
		.min(1, "Project name is missing"),
	projectKey: z
		.string({ error: "Project key is missing" })
		.trim()
		.min(1, "Project key is missing")
		.toUpperCase()
		.regex(
			/^[A-Z0-9]{2,10}$/,
			"Project key must contain 2-10 uppercase letters or numbers",
		),
});

const invitationEmailSchema = z.object({
	email: z
		.string({ error: "Valid email is required" })
		.trim()
		.pipe(z.email({ error: "Valid email is required" })),
});

const invitationIdSchema = z.object({
	invitationId: z
		.string({ error: "Valid invitation ID is required" })
		.trim()
		.min(1, "Valid invitation ID is required"),
});

export async function postWorkspace(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "Unauthorized",
			});
		}

		const userId = req.user.id;
		const body = createWorkspaceSchema.safeParse(req.body ?? {});
		if (!body.success) {
			return res.status(400).json({
				success: false,
				message:
					body.error.issues[0]?.message ?? "Invalid workspace data",
			});
		}

		const input = { ...body.data, userId };

		const { workspace, project } = await createWorkspace(input);

		return res.status(201).json({
			success: true,
			message: "Workspace and project created successfully",
			workspace,
			project,
		});
	} catch (error) {
		console.error("Workspace creation failed:", error);

		if (
			error instanceof Error &&
			error.message === "Workspace slug already taken"
		) {
			return res.status(409).json({
				success: false,
				message: error.message,
			});
		}

		if (
			typeof error === "object" &&
			error !== null &&
			"code" in error &&
			error.code === "P2002"
		) {
			return res.status(409).json({
				success: false,
				message: "A record with these unique values already exists",
			});
		}

		return res.status(500).json({
			success: false,
			message: "Failed to create workspace and project",
		});
	}
}

export async function listUserWorkspaces(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				error: "UserId not avilable",
			});
		}

		const userId = req.user.id;

		const userworksSpace = await getUserWorkspace(userId);

		return res.status(200).json({
			success: true,
			message: "User workspaces fetched",
			userworksSpace,
		});
	} catch (error) {
		console.log("Workspaces fetch failed:", error);
		return res.status(500).json({
			success: false,
			message: "Failed to fetch workspaces",
		});
	}
}

export async function getWorkspace(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "Unauthorized",
			});
		}

		const userId = req.user.id;
		const params = workspaceSlugSchema.safeParse(req.params);
		if (!params.success) {
			return res.status(400).json({
				success: false,
				message:
					params.error.issues[0]?.message ?? "Invalid workspace slug",
			});
		}
		const { slug } = params.data;

		const workspace = await getWorkspaceBySlug(slug, userId);

		if (!workspace) {
			return res.status(404).json({
				message: "No wrokspaces found with such slug",
			});
		}

		const logoUrl = workspace.logoUrl
			? await getLogoSignedUrl(workspace.logoUrl)
			: null;

		return res.status(200).json({
			success: true,
			workspace: {
				...workspace,
				logoUrl,
			},
		});
	} catch (error) {
		console.error("Failed to fetch workspace by slug", error);
		return res.status(500).json({
			success: false,
			message: "Failed to fetch workspace",
		});
	}
}

export async function patchWorkspaceLogo(req: Request, res: Response) {
	// OUTER TRY START
	try {
		const params = workspaceSlugSchema.safeParse(req.params);
		if (!params.success) {
			return res.status(400).json({
				success: false,
				message:
					params.error.issues[0]?.message ?? "Invalid workspace slug",
			});
		}
		const { slug } = params.data;

		const file = req.file;

		if (!file) {
			return res.status(400).json({
				success: false,
				message: "Workspace logo is required",
			});
		}

		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "Unauthorized",
			});
		}

		const userId = req.user.id;

		let validatedMimeType: string;

		try {
			validatedMimeType = await validateWorkspaceLogo(file);
		} catch {
			return res.status(400).json({
				success: false,
				message: "Invalid workspace logo",
			});
		}

		const workspace = await getWorkspaceBySlug(slug, userId);

		if (!workspace) {
			return res.status(404).json({
				success: false,
				message: "Workspace not found",
			});
		}

		const key = await uploadLogoToR2(workspace.id, file, validatedMimeType);

		// INNER TRY START
		try {
			const updatedWorkspace = await updateWorkspaceLogo(slug, key);

			return res.status(200).json({
				success: true,
				message: "Workspace logo updated",
				workspace: updatedWorkspace,
			});
		} catch (error) {
			try {
				await deleteLogofromR2(key);
			} catch (cleanupError) {
				console.error("R2 cleanup failed:", cleanupError);
			}

			throw error;
		}
		// INNER TRY END
	} catch (error) {
		// OUTER CATCH
		console.error("Workspace logo upload failed:", error);

		return res.status(500).json({
			success: false,
			message: "Failed to upload workspace logo",
		});
	}
}

export async function inviteWorkspaceMember(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not exist",
			});
		}

		const invitedById = req.user.id;

		const params = workspaceSlugSchema.safeParse(req.params);
		if (!params.success) {
			return res.status(400).json({
				success: false,
				message:
					params.error.issues[0]?.message ?? "Invalid workspace slug",
			});
		}
		const { slug } = params.data;

		const body = invitationEmailSchema.safeParse(req.body);
		if (!body.success) {
			return res.status(400).json({
				success: false,
				message:
					body.error.issues[0]?.message ?? "Valid email is required",
			});
		}
		const { email } = body.data;

		const workspace = await prisma.workspace.findUnique({
			where: {
				slug: slug.toLowerCase(),
			},
		});

		if (!workspace) {
			return res.status(404).json({
				success: false,
				message: "Workspace not found",
			});
		}

		const invitation = await createWorkspaceInvitation(
			workspace.id,
			email,
			invitedById,
		);

		return res.status(201).json({
			success: true,
			invitation,
		});
	} catch (error) {
		console.error("Failed to create workspace invitation:", error);

		if (error instanceof Error) {
			if (error.message === "Unauthorized to invite members") {
				return res.status(403).json({
					success: false,
					message: error.message,
				});
			}

			if (
				error.message ===
					"User is already a member of this workspace" ||
				error.message === "Invitation already pending"
			) {
				return res.status(409).json({
					success: false,
					message: error.message,
				});
			}
		}

		return res.status(500).json({
			success: false,
			message: "Failed to create workspace invitation",
		});
	}
}

export async function listMyWorkspaceInvitations(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not exist",
			});
		}

		const userId = req.user.id;

		const invitations = await getMyWorkspaceInvitation(userId);

		const invitationsWithLogo = await Promise.all(
			invitations.map(async (invitation) => ({
				...invitation,
				workspace: {
					...invitation.workspace,
					logoUrl: invitation.workspace.logoUrl
						? await getLogoSignedUrl(invitation.workspace.logoUrl)
						: null,
				},
			})),
		);

		return res.status(200).json({
			success: true,
			invitations: invitationsWithLogo,
		});
	} catch (error) {
		console.error("Failed to fetch invitations:", error);

		return res.status(500).json({
			success: false,
			message: "Failed to fetch invitations",
		});
	}
}

export async function acceptInvitation(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not exist",
			});
		}

		const userId = req.user.id;

		const body = invitationIdSchema.safeParse(req.body);
		if (!body.success) {
			return res.status(400).json({
				success: false,
				message:
					body.error.issues[0]?.message ??
					"Valid invitation ID is required",
			});
		}
		const { invitationId } = body.data;

		const invitation = await acceptWorkspaceInvitation(
			invitationId,
			userId,
		);

		return res.status(200).json({
			success: true,
			message: "Workspace invitation accepted successfully",
			invitation,
		});
	} catch (error) {
		console.error("Failed to accept invitation:", error);

		if (error instanceof Error) {
			if (error.message === "Unauthorized to accept this invitation") {
				return res.status(403).json({
					success: false,
					message: error.message,
				});
			}

			if (error.message === "Invitation not found") {
				return res.status(404).json({
					success: false,
					message: error.message,
				});
			}

			if (
				error.message === "Invitation is no longer pending" ||
				error.message === "Invited project has no valid default team" ||
				error.message ===
					"Invited team does not belong to this project and workspace" ||
				error.message ===
					"Issue invitation no longer matches the issue or assignee"
			) {
				return res.status(409).json({
					success: false,
					message: error.message,
				});
			}
		}

		if (
			typeof error === "object" &&
			error !== null &&
			"code" in error &&
			error.code === "P2025"
		) {
			return res.status(409).json({
				success: false,
				message: "Invitation is no longer pending",
			});
		}

		return res.status(500).json({
			success: false,
			message: "Failed to accept workspace invitation",
		});
	}
}

export async function rejectInvitation(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "Unauthorized",
			});
		}

		const userId = req.user.id;
		const body = invitationIdSchema.safeParse(req.body);
		if (!body.success) {
			return res.status(400).json({
				success: false,
				message:
					body.error.issues[0]?.message ??
					"Valid invitation ID is required",
			});
		}
		const { invitationId } = body.data;

		const invitation = await rejectWorkspaceInvitation(
			invitationId,
			userId,
		);

		return res.status(200).json({
			success: true,
			message: "Workspace invitation rejected successfully",
			invitation,
		});
	} catch (error) {
		console.error("Failed to reject invitation:", error);

		if (error instanceof Error) {
			if (error.message === "Unauthorized to reject this invitation") {
				return res.status(403).json({
					success: false,
					message: error.message,
				});
			}

			if (error.message === "Invitation not found") {
				return res.status(404).json({
					success: false,
					message: error.message,
				});
			}

			if (error.message === "Invitation is no longer pending") {
				return res.status(409).json({
					success: false,
					message: error.message,
				});
			}
		}

		return res.status(500).json({
			success: false,
			message: "Failed to reject workspace invitation",
		});
	}
}

export async function listWorkspaceMembers(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "user not exist",
			});
		}

		const params = workspaceSlugSchema.safeParse(req.params);
		if (!params.success) {
			return res.status(400).json({
				success: false,
				message:
					params.error.issues[0]?.message ?? "Invalid workspace slug",
			});
		}
		const { slug } = params.data;

		const workspace = await prisma.workspace.findUnique({
			where: {
				slug,
			},
		});

		if (!workspace) {
			return res.status(404).json({
				success: false,
				message: "Workspace not found",
			});
		}

		const workspaceId = workspace.id;

		const membership = await prisma.workspaceMember.findUnique({
			where: {
				userId_workspaceId: {
					userId: req.user.id,
					workspaceId: workspace.id,
				},
			},
		});

		if (!membership) {
			return res.status(403).json({
				success: false,
				message: "Unauthorized access to workspace",
			});
		}

		const members = await getWorkspaceMembers(workspaceId);

		return res.status(200).json({
			success: true,
			members,
		});
	} catch (error) {
		console.error("Failed to fetch workspace members:", error);

		return res.status(500).json({
			success: false,
			message: "Failed to fetch workspace members",
		});
	}
}
