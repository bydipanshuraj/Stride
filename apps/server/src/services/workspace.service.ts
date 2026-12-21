import { prisma } from "@stride/database";
import { createProjectWithDefaultTeam } from "./project.service";
import { getLogoSignedUrl } from "./r2.service";

interface createWorkspaceProps {
	name: string;
	slug: string;
	userId: string;
	projectName: string;
	projectKey: string;
}

export async function createWorkspace(input: createWorkspaceProps) {
	const { name, slug, userId, projectName, projectKey } = input;

	const normalizedSlug = slug.trim().toLowerCase();
	const normalizedProjectKey = projectKey.trim().toUpperCase();

	const existingSlug = await prisma.workspace.findUnique({
		where: {
			slug: normalizedSlug,
		},
	});

	if (existingSlug) {
		throw new Error("Workspace slug already taken");
	}

	const result = await prisma.$transaction(async (tx) => {
		const workspace = await tx.workspace.create({
			data: {
				name: name.trim(),
				slug: normalizedSlug,
			},
		});

		await tx.workspaceMember.create({
			data: {
				userId,
				workspaceId: workspace.id,
				role: "OWNER",
			},
		});

		const project = await createProjectWithDefaultTeam(
			tx,
			{
				name: projectName.trim(),
				key: normalizedProjectKey,
				workspaceId: workspace.id,
				leadId: userId,
			},
			userId,
		);

		await tx.projectMember.create({
			data: {
				projectId: project.id,
				userId,
				role: "LEAD",
			},
		});

		return { workspace, project };
	});

	return result;
}

export async function getUserWorkspace(userId: string) {
	const workspaces = await prisma.workspace.findMany({
		where: {
			members: {
				some: {
					userId,
				},
			},
		},
		include: {
			members: {
				where: { userId },
				select: { role: true },
			},
		},
		orderBy: {
			createdAt: "asc",
		},
	});

	const workspacesWithLogos = await Promise.all(
		workspaces.map(async (workspace) => ({
			...workspace,
			logoUrl: workspace.logoUrl
				? await getLogoSignedUrl(workspace.logoUrl)
				: null,
		})),
	);

	return workspacesWithLogos;
}

export async function getWorkspaceBySlug(slug: string, userId: string) {
	const normalizedSlug = slug.trim().toLowerCase();

	const slugWorkspace = await prisma.workspace.findFirst({
		where: {
			slug: normalizedSlug,
			members: {
				some: {
					userId,
				},
			},
		},
		include: {
			members: {
				where: { userId },
				select: { role: true },
			},
		},
	});

	return slugWorkspace;
}

export async function canManageWorkspace(userId: string, slug: string) {
	const membership = await prisma.workspaceMember.findFirst({
		where: {
			userId,
			workspace: {
				slug,
			},
		},
	});

	if (!membership) {
		return false;
	}

	return membership.role === "OWNER" || membership.role === "ADMIN";
}

export async function updateWorkspaceLogo(slug: string, logoKey: string) {
	return prisma.workspace.update({
		where: {
			slug,
		},
		data: {
			logoUrl: logoKey,
		},
	});
}

export async function createWorkspaceInvitation(
	workspaceId: string,
	email: string,
	invitedById: string,
) {
	const normalizedEmail = email.trim().toLowerCase();
	if (!normalizedEmail) {
		throw new Error("Email is required");
	}

	const workspace = await prisma.workspace.findUnique({
		where: {
			id: workspaceId,
		},
	});

	if (!workspace) {
		throw new Error("Workspace not found");
	}

	const inviterMembership = await prisma.workspaceMember.findUnique({
		where: {
			userId_workspaceId: {
				userId: invitedById,
				workspaceId,
			},
		},
	});

	if (
		!inviterMembership ||
		!["OWNER", "ADMIN"].includes(inviterMembership.role)
	) {
		throw new Error("Unauthorized to invite members");
	}

	const existingUser = await prisma.user.findUnique({
		where: {
			email: normalizedEmail,
		},
	});

	if (existingUser) {
		const existingMembership = await prisma.workspaceMember.findUnique({
			where: {
				userId_workspaceId: {
					userId: existingUser.id,
					workspaceId,
				},
			},
		});

		if (existingMembership) {
			throw new Error("User is already a member of this workspace");
		}
	}

	const existingInvitation = await prisma.workspaceInvitation.findFirst({
		where: {
			workspaceId,
			email: normalizedEmail,
			status: "PENDING",
		},
	});

	if (existingInvitation) {
		throw new Error("Invitation already pending");
	}

	return prisma.workspaceInvitation.create({
		data: {
			workspaceId,
			email: normalizedEmail,
			invitedById,
		},
	});
}

export async function getMyWorkspaceInvitation(userId: string) {
	const user = await prisma.user.findUnique({
		where: {
			id: userId,
		},
		select: {
			email: true,
		},
	});

	if (!user?.email) {
		throw new Error("User not exist");
	}

	return prisma.workspaceInvitation.findMany({
		where: {
			email: user.email.trim().toLowerCase(),
		},
		include: {
			project: {
				select: {
					id: true,
					name: true,
					icon: true,
					color: true,
					priority: true,
					status: true,
				},
			},
			team: { select: { id: true, name: true, icon: true, color: true } },
			issue: {
				select: {
					id: true,
					title: true,
					number: true,
					icon: true,
					color: true,
				},
			},
			workspace: {
				select: {
					id: true,
					name: true,
					slug: true,
					logoUrl: true,
				},
			},
			invitedBy: {
				select: {
					id: true,
					name: true,
					imageUrl: true,
				},
			},
		},
		orderBy: {
			createdAt: "desc",
		},
	});
}

export async function acceptWorkspaceInvitation(
	invitationId: string,
	userId: string,
) {
	return prisma.$transaction(async (tx) => {
		const user = await tx.user.findUnique({
			where: {
				id: userId,
			},
			select: {
				email: true,
			},
		});

		if (!user?.email) {
			throw new Error("Unauthorized to accept this invitation");
		}

		const invitation = await tx.workspaceInvitation.findUnique({
			where: {
				id: invitationId,
			},
			include: {
				team: { select: { id: true, projectId: true } },
				project: {
					select: {
						id: true,
						workspaceId: true,
						defaultTeam: { select: { id: true, projectId: true } },
					},
				},
			},
		});

		if (!invitation) {
			throw new Error("Invitation not found");
		}
		if (invitation.status !== "PENDING") {
			throw new Error("Invitation is no longer pending");
		}

		if (invitation.email !== user.email.trim().toLowerCase()) {
			throw new Error("Unauthorized to accept this invitation");
		}

		const isIssueInvite = invitation.scope === "ISSUE";
		const project =
			invitation.scope === "WORKSPACE" ? null : invitation.project;
		const team =
			invitation.scope === "TEAM" || isIssueInvite
				? invitation.team
				: project?.defaultTeam;
		if (
			invitation.scope !== "WORKSPACE" &&
			(!project ||
				project.workspaceId !== invitation.workspaceId ||
				team?.projectId !== project.id)
		) {
			throw new Error(
				invitation.scope === "PROJECT"
					? "Invited project has no valid default team"
					: "Invited team does not belong to this project and workspace",
			);
		}

		const acceptedInvitation = await tx.workspaceInvitation.update({
			where: { id: invitationId, status: "PENDING" },
			data: { status: "ACCEPTED" },
		});

		await tx.workspaceMember.createMany({
			data: {
				workspaceId: invitation.workspaceId,
				userId,
				role: "MEMBER",
			},
			skipDuplicates: true,
		});

		if (project && team) {
			await tx.projectMember.createMany({
				data: { projectId: project.id, userId, role: "MEMBER" },
				skipDuplicates: true,
			});
			await tx.teamMember.createMany({
				data: { teamId: team.id, userId, role: "MEMBER" },
				skipDuplicates: true,
			});
		}

		if (isIssueInvite) {
			if (!invitation.issueId || !project || !team) {
				throw new Error(
					"Issue invitation no longer matches the issue or assignee",
				);
			}

			const assignment = await tx.issue.updateMany({
				where: {
					id: invitation.issueId,
					projectId: project.id,
					teamId: team.id,
					OR: [{ assigneeId: null }, { assigneeId: userId }],
				},
				data: { assigneeId: userId },
			});

			if (assignment.count !== 1) {
				throw new Error(
					"Issue invitation no longer matches the issue or assignee",
				);
			}
		}

		return acceptedInvitation;
	});
}

export async function rejectWorkspaceInvitation(
	invitationId: string,
	userId: string,
) {
	const user = await prisma.user.findUnique({
		where: {
			id: userId,
		},
		select: {
			email: true,
		},
	});

	if (!user?.email) {
		throw new Error("User email not found");
	}

	const invitation = await prisma.workspaceInvitation.findUnique({
		where: {
			id: invitationId,
		},
	});

	if (!invitation) {
		throw new Error("Invitataion not found");
	}
	if (invitation.status !== "PENDING") {
		throw new Error("Invitation is no longer pending");
	}

	if (invitation.email !== user.email.trim().toLowerCase()) {
		throw new Error("Unauthorized to reject this invitation");
	}

	return prisma.workspaceInvitation.update({
		where: {
			id: invitationId,
			status: "PENDING",
		},
		data: {
			status: "REJECTED",
		},
	});
}

export async function getWorkspaceMembers(workspaceId: string) {
	const workspaceMembers = await prisma.workspaceMember.findMany({
		where: {
			workspaceId,
		},
		select: {
			userId: true,

			user: {
				select: {
					id: true,
					name: true,
					imageUrl: true,
					email: true,
				},
			},
		},
	});

	return workspaceMembers;
}
