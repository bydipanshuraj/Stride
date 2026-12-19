import {
	IssuePriority,
	IssueStatus,
	IssueType,
	prisma,
} from "@stride/database";

export async function createIssue(
	title: string,
	description: string,
	priority: IssuePriority,
	status: IssueStatus,
	projectId: string,
	assigneeId: string | null,
	createdById: string | null,
	dueDate: string | null,
	type: IssueType,
	labels: string[],
	teamId: string,
	{
		startDate,
		icon,
		color,
	}: {
		startDate?: string | null;
		icon?: string | null;
		color?: string | null;
	} = {},
) {
	if (!createdById) {
		throw new Error("User is not authenticated");
	}

	const project = await prisma.project.findUnique({
		where: { id: projectId },
		select: {
			id: true,
			workspaceId: true,
		},
	});

	if (!project) {
		throw new Error("Project not found");
	}

	const membership = await prisma.workspaceMember.findUnique({
		where: {
			userId_workspaceId: {
				userId: createdById,
				workspaceId: project?.workspaceId,
			},
		},
	});

	if (!membership) {
		throw new Error("You are not a member of this workspace");
	}

	const projectMembership = await prisma.projectMember.findUnique({
		where: {
			projectId_userId: {
				projectId: project.id,
				userId: createdById,
			},
		},
	});

	const isWorkspaceAdmin =
		membership.role === "OWNER" || membership.role === "ADMIN";
	if (!isWorkspaceAdmin && !projectMembership) {
		throw new Error("You are not a member of this project");
	}

	if (assigneeId) {
		const assigneeMembership = await prisma.projectMember.findUnique({
			where: {
				projectId_userId: {
					projectId: project.id,
					userId: assigneeId,
				},
			},
		});

		if (!assigneeMembership) {
			throw new Error("Assignee is not a member of this project");
		}
	}

	const issue = await prisma.$transaction(async (tsx) => {
		const team = await tsx.team.findUnique({
			where: { id: teamId, projectId },
			select: { id: true },
		});
		if (!team) throw new Error("Team does not belong to this project");

		const updatedProject = await tsx.project.update({
			where: {
				id: projectId,
			},
			data: {
				issueCounter: {
					increment: 1,
				},
			},
			select: {
				issueCounter: true,
			},
		});

		return tsx.issue.create({
			data: {
				title,
				description,
				projectId: project.id,
				teamId,
				createdById,
				startDate: startDate ? new Date(startDate) : null,
				icon,
				color,
				dueDate: dueDate ? new Date(dueDate) : null,
				assigneeId,
				status,
				priority,
				type,
				labels,
				number: updatedProject.issueCounter,
			},
		});
	});

	return issue;
}

export async function getProjectIssue(projectId: string, userId: string) {
	const project = await prisma.project.findUnique({
		where: { id: projectId },
		select: {
			id: true,
			workspaceId: true,
		},
	});

	if (!project) {
		throw new Error("Project not found");
	}

	const membership = await prisma.workspaceMember.findUnique({
		where: {
			userId_workspaceId: {
				userId,
				workspaceId: project.workspaceId,
			},
		},
	});

	if (!membership) {
		throw new Error("You are not a member of this workspace");
	}

	const projectMembership = await prisma.projectMember.findUnique({
		where: {
			projectId_userId: {
				projectId,
				userId,
			},
		},
	});

	const isWorkspaceAdmin =
		membership.role === "OWNER" || membership.role === "ADMIN";

	if (!isWorkspaceAdmin && !projectMembership) {
		throw new Error("You don't have access to this project");
	}

	const issues = await prisma.issue.findMany({
		where: {
			projectId,
		},
		include: {
			assignee: {
				select: {
					id: true,
					name: true,
					imageUrl: true,
				},
			},
			team: {
				select: { identifier: true },
			},
			createdBy: {
				select: {
					id: true,
					name: true,
				},
			},
		},
		orderBy: {
			createdAt: "desc",
		},
	});

	return issues;
}

type UpdateIssueData = {
	title?: string;
	description?: string;
	priority?: IssuePriority;
	status?: IssueStatus;
	type?: IssueType;
	labels?: string[];
	assigneeId?: string | null;
	dueDate?: string | null;
};

export async function updateIssue(
	userId: string,
	projectId: string,
	issueId: string,
	data: UpdateIssueData,
) {
	const project = await prisma.project.findUnique({
		where: { id: projectId },
		select: {
			id: true,
			workspaceId: true,
		},
	});

	if (!project) {
		throw new Error("Project not found");
	}

	const membership = await prisma.workspaceMember.findUnique({
		where: {
			userId_workspaceId: {
				userId,
				workspaceId: project?.workspaceId,
			},
		},
	});

	if (!membership) {
		throw new Error("You are not a member of this workspace");
	}

	const projectMembership = await prisma.projectMember.findUnique({
		where: {
			projectId_userId: {
				projectId,
				userId,
			},
		},
	});

	if (data.assigneeId) {
		const assigneeMembership = await prisma.projectMember.findUnique({
			where: {
				projectId_userId: {
					projectId: project.id,
					userId: data.assigneeId,
				},
			},
		});

		if (!assigneeMembership) {
			throw new Error("Assignee is not a member of this project");
		}
	}

	const isWorkspaceAdmin =
		membership.role === "OWNER" || membership.role === "ADMIN";

	if (!isWorkspaceAdmin && !projectMembership) {
		throw new Error("You don't have access to this project");
	}

	const updatedIssue = await prisma.issue.update({
		where: {
			id: issueId,
			projectId: projectId,
		},
		data: {
			title: data.title,
			description: data.description,
			priority: data.priority,
			status: data.status,
			type: data.type,
			labels: data.labels,
			assigneeId: data.assigneeId,
			dueDate:
				data.dueDate === undefined
					? undefined
					: data.dueDate === null
						? null
						: new Date(data.dueDate),
		},
	});

	return updatedIssue;
}

export async function deleteIssue(
	projectId: string,
	issueId: string,
	userId: string,
) {
	const project = await prisma.project.findUnique({
		where: { id: projectId },
		select: {
			id: true,
			workspaceId: true,
		},
	});

	if (!project) {
		throw new Error("Project not found");
	}

	const projectMembership = await prisma.projectMember.findUnique({
		where: {
			projectId_userId: {
				projectId,
				userId,
			},
		},
	});

	const membership = await prisma.workspaceMember.findUnique({
		where: {
			userId_workspaceId: {
				userId,
				workspaceId: project?.workspaceId,
			},
		},
	});

	if (!membership) {
		throw new Error("You are not a member of this workspace");
	}

	const isWorkspaceAdmin =
		membership.role === "OWNER" || membership.role === "ADMIN";

	if (!isWorkspaceAdmin && !projectMembership) {
		throw new Error("You don't have permission to delete issues");
	}

	const deleteIssue = await prisma.issue.delete({
		where: {
			id: issueId,
			projectId: project.id,
		},
	});

	return deleteIssue;
}

export async function createIssueInvitation(
	projectId: string,
	issueId: string,
	email: string,
	invitedById: string,
) {
	const normalizedEmail = email.trim().toLowerCase();

	if (!normalizedEmail) {
		throw new Error("Valid email is required");
	}

	return prisma.$transaction(
		async (tx) => {
			const issue = await tx.issue.findUnique({
				where: { id: issueId, projectId },
				select: {
					assigneeId: true,
					team: { select: { id: true, projectId: true } },
					project: {
						select: {
							workspaceId: true,
							workspace: {
								select: {
									members: {
										where: { userId: invitedById },
										select: { role: true },
									},
								},
							},
						},
					},
				},
			});

			if (!issue) {
				throw new Error("Issue not found in this project");
			}

			const role = issue.project.workspace.members[0]?.role;
			if (role !== "OWNER" && role !== "ADMIN") {
				throw new Error(
					"You do not have permission to invite issue assignees",
				);
			}

			if (!issue.team || issue.team.projectId !== projectId) {
				throw new Error("Issue must belong to a team in this project");
			}

			if (issue.assigneeId !== null) {
				throw new Error("Issue already has an assignee");
			}

			const target = {
				workspaceId: issue.project.workspaceId,
				projectId,
				teamId: issue.team.id,
				issueId,
				email: normalizedEmail,
				scope: "ISSUE" as const,
				status: "PENDING" as const,
			};

			const pendingInvite = await tx.workspaceInvitation.findFirst({
				where: target,
				select: { id: true },
			});

			if (pendingInvite) {
				throw new Error("Invitation already pending");
			}

			return tx.workspaceInvitation.create({
				data: { ...target, invitedById },
			});
		},
		{ isolationLevel: "Serializable" },
	);
}
