import type { Request, Response } from "express";
import { z } from "zod";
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
	createTeamInvitation,
	removeTeamMembers,
	updateTeamMemberRole,
} from "../../services/team.service";

const workspaceId = z
	.string({ error: "Invalid workspace ID" })
	.trim()
	.min(1, "Invalid workspace ID");

const teamId = z
	.string({ error: "Invalid team ID" })
	.trim()
	.min(1, "Invalid team ID");

const workspaceParamsSchema = z.object({ workspaceId });

const teamParamsSchema = workspaceParamsSchema.extend({ teamId });

const teamMemberParamsSchema = teamParamsSchema.extend({
	targetedUserId: z
		.string({ error: "Invalid target user ID" })
		.trim()
		.min(1, "Invalid target user ID"),
});

const teamName = z
	.string({ error: "Team name must contain 1-100 characters" })
	.trim()
	.min(1, "Team name must contain 1-100 characters")
	.max(100, "Team name must contain 1-100 characters");

const teamIdentifier = z
	.string({ error: "Identifier is required" })
	.trim()
	.toUpperCase()
	.regex(
		/^[A-Z0-9]{2,10}$/,
		"Identifier must contain 2-10 alphanumeric characters",
	);

const teamIcon = z
	.string({ error: "Invalid icon" })
	.trim()
	.min(1, "Invalid icon");

const teamColor = z
	.string({ error: "Invalid color" })
	.trim()
	.min(1, "Invalid color");

const userIds = z
	.array(
		z.string({ error: "Invalid user ID" }).trim().min(1, "Invalid user ID"),
		{ error: "Select at least one user" },
	)
	.max(100, "A maximum of 100 users can be selected");

const createTeamSchema = z.object(
	{
		projectId: z
			.string({ error: "Invalid project ID" })
			.trim()
			.min(1, "Invalid project ID"),
		name: teamName,
		identifier: teamIdentifier,
		leadId: z
			.string({ error: "Invalid lead ID" })
			.trim()
			.min(1, "Invalid lead ID")
			.optional(),
		memberIds: userIds.transform((ids) => [...new Set(ids)]).default([]),
		icon: teamIcon.optional(),
		color: teamColor.optional(),
	},
	{ error: "Invalid request body" },
);

const updateTeamSchema = z
	.object(
		{
			name: teamName.optional(),
			identifier: teamIdentifier.optional(),
			icon: teamIcon.nullish(),
			color: teamColor.nullish(),
		},
		{ error: "Invalid request body" },
	)
	.refine(
		(data) => Object.values(data).some((value) => value !== undefined),
		"No fields provided for update",
	);

const teamMembersSchema = z.object(
	{
		targetedUserIds: userIds
			.min(1, "Select at least one user")
			.transform((ids) => [...new Set(ids)]),
	},
	{ error: "Invalid request body" },
);

const teamMemberRoleSchema = z.object(
	{
		role: z.enum(["ADMIN", "MEMBER"], {
			error: "Role must be ADMIN or MEMBER",
		}),
	},
	{ error: "Invalid request body" },
);

const teamInvitationSchema = z.object({
	emails: z
		.array(
			z
				.string({ error: "Valid email is required" })
				.trim()
				.toLowerCase()
				.pipe(z.email({ error: "Valid email is required" })),
		)
		.min(1, "At least one email is required")
		.max(20, "Maximum 20 emails are allowed"),
});

function handleTeamError(res: Response, error: unknown) {
	if (error instanceof z.ZodError) {
		return res.status(400).json({
			success: false,
			message: error.issues[0]?.message ?? "Invalid request data",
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
					message:
						"Operation conflicts with related database records",
				});

			case "P2034":
				return res.status(409).json({
					success: false,
					message:
						"A concurrent operation occurred. Please try again",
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
			"project not found in this workspace",
			"user is not a member of the team",
			"user not member of the team",
			"you are not a member of this team",
		];

		const conflictErrors = [
			"invitation already pending",
			"already member of this team",
			"user already member of the team",
			"assign another team admin before leaving the team",
			"cannot remove the last team admin",
			"cannot demote the last team admin",
			"cannot delete the last team of the workspace",
			"team must have at least one admin",
		];

		const badRequestErrors = [
			"email is required",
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

export async function postTeam(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not found",
			});
		}

		const userId = req.user.id;

		const { workspaceId } = workspaceParamsSchema.parse(req.params);

		const { projectId, name, identifier, leadId, memberIds, icon, color } =
			createTeamSchema.parse(req.body);

		const team = await createTeam(
			name,
			identifier,
			userId,
			workspaceId,
			projectId,
			icon,
			color,
			{ leadId, memberIds },
		);

		return res.status(201).json({
			success: true,
			message: "Team created successfully",
			team,
		});
	} catch (error) {
		return handleTeamError(res, error);
	}
}

export async function listWorkspaceTeams(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not found",
			});
		}

		const userId = req.user.id;

		const { workspaceId } = workspaceParamsSchema.parse(req.params);

		const teams = await getWorkspaceTeams(workspaceId, userId);

		return res.status(200).json({
			success: true,
			teams,
		});
	} catch (error) {
		return handleTeamError(res, error);
	}
}

export async function listUserTeams(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not found",
			});
		}

		const userId = req.user.id;

		const { workspaceId } = workspaceParamsSchema.parse(req.params);

		const teams = await getUserTeams(userId, workspaceId);

		return res.status(200).json({
			success: true,
			teams,
		});
	} catch (error) {
		return handleTeamError(res, error);
	}
}

export async function getTeam(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not found",
			});
		}

		const userId = req.user.id;

		const { workspaceId, teamId } = teamParamsSchema.parse(req.params);

		const team = await getTeamById(workspaceId, userId, teamId);

		return res.status(200).json({
			success: true,
			team,
		});
	} catch (error) {
		return handleTeamError(res, error);
	}
}

export async function listTeamMembers(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not found",
			});
		}

		const userId = req.user.id;

		const { workspaceId, teamId } = teamParamsSchema.parse(req.params);

		const members = await getTeamMembers(teamId, workspaceId, userId);

		return res.status(200).json({
			success: true,
			members,
		});
	} catch (error) {
		return handleTeamError(res, error);
	}
}

export async function joinExistingTeam(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not found",
			});
		}

		const userId = req.user.id;

		const { workspaceId, teamId } = teamParamsSchema.parse(req.params);

		const membership = await joinTeam(workspaceId, userId, teamId);

		return res.status(201).json({
			success: true,
			message: "Team joined successfully",
			membership,
		});
	} catch (error) {
		return handleTeamError(res, error);
	}
}

export async function leaveExistingTeam(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not found",
			});
		}

		const userId = req.user.id;

		const { workspaceId, teamId } = teamParamsSchema.parse(req.params);

		await leaveTeam(workspaceId, userId, teamId);

		return res.status(200).json({
			success: true,
			message: "Team left successfully",
		});
	} catch (error) {
		return handleTeamError(res, error);
	}
}

export async function patchTeam(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not found",
			});
		}

		const userId = req.user.id;

		const { workspaceId, teamId } = teamParamsSchema.parse(req.params);

		const data = updateTeamSchema.parse(req.body);

		const team = await updateTeam(workspaceId, userId, teamId, data);

		return res.status(200).json({
			success: true,
			message: "Team updated successfully",
			team,
		});
	} catch (error) {
		return handleTeamError(res, error);
	}
}

export async function removeTeam(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not found",
			});
		}

		const userId = req.user.id;

		const { workspaceId, teamId } = teamParamsSchema.parse(req.params);

		await deleteTeam(workspaceId, teamId, userId);

		return res.status(200).json({
			success: true,
			message: "Team deleted successfully",
		});
	} catch (error) {
		return handleTeamError(res, error);
	}
}

export async function addMembersToTeam(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not found",
			});
		}

		const userId = req.user.id;

		const { workspaceId, teamId } = teamParamsSchema.parse(req.params);

		const { targetedUserIds } = teamMembersSchema.parse(req.body);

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
}

export async function inviteTeamMember(req: Request, res: Response) {

	const params = teamParamsSchema.safeParse(req.params);
	
	if (!params.success) {
  return res.status(400).json({
    success: false,
    message: params.error.issues[0]?.message,
  });
	}
	
	const body = teamInvitationSchema.safeParse(req.body);
	
	if (!body.success) {
  return res.status(400).json({
    success: false,
    message: body.error.issues[0]?.message,
  });
	}
	
	try {
		const { invitations, skippedEmails } = await createTeamInvitation(
			params.data.workspaceId,
			params.data.teamId,
			body.data.emails,
			req.user!.id,
		);

		return res.status(201).json({
			success: true,
			invitations,
			skippedEmails,
		});
	} catch (error) {
		return handleTeamError(res, error);
	}
}

export async function removeMembersFromTeam(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not found",
			});
		}

		const userId = req.user.id;

		const { workspaceId, teamId } = teamParamsSchema.parse(req.params);

		const { targetedUserIds } = teamMembersSchema.parse(req.body);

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
}

export async function patchTeamMemberRole(req: Request, res: Response) {
	try {
		if (!req.user) {
			return res.status(401).json({
				success: false,
				message: "User not found",
			});
		}

		const userId = req.user.id;

		const { workspaceId, teamId, targetedUserId } =
			teamMemberParamsSchema.parse(req.params);
		const { role } = teamMemberRoleSchema.parse(req.body);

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
}
