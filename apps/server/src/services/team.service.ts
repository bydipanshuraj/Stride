import { prisma } from "@stride/database";

export function defaultProjectTeam(creatorId: string) {
	return {
		name: "General",
		identifier: "GEN",
		icon: "RiTeamLine",
		member: { create: { userId: creatorId, role: "ADMIN" as const } },
	};
}

export async function createTeam(
	name: string,
	identifier: string,
	userId: string,
	workspaceId: string,
	projectId: string,
	icon?: string,
	color?: string,
	{ leadId, memberIds = [] }: { leadId?: string; memberIds?: string[] } = {},
) {
	const membership = await prisma.workspaceMember.findUnique({
		where: {
			userId_workspaceId: {
				userId,
				workspaceId,
			},
		},
	});

	if (!membership) {
		throw new Error("Not the workspace member");
	}

	return await prisma.$transaction(async (tx) => {
		const project = await tx.project.findUnique({
			where: { id: projectId, workspaceId },
			select: { id: true },
		});

		if (!project) {
			throw new Error("Project not found in this workspace");
		}

		const selectedIds = [
			...new Set(leadId ? [...memberIds, leadId] : memberIds),
		].filter((id) => id !== userId);

		if (selectedIds.length > 0) {
			const matchingMembers = await tx.workspaceMember.count({
				where: { workspaceId, userId: { in: selectedIds } },
			});

			if (matchingMembers !== selectedIds.length) {
				throw new Error("Some users are not members of the workspace");
			}
		}

		const newTeam = await tx.team.create({
			data: {
				name: name.trim(),
				identifier: identifier.trim().toUpperCase(),
				projectId: project.id,
				icon,
				color,
			},
		});

		await tx.teamMember.createMany({
			data: [userId, ...selectedIds].map((id) => ({
				teamId: newTeam.id,
				userId: id,
				role: id === userId || id === leadId ? "ADMIN" : "MEMBER",
			})),
		});

		return newTeam;
	});
}

export async function getWorkspaceTeams(workspaceId: string, userId: string) {
	const membership = await prisma.workspaceMember.findUnique({
		where: {
			userId_workspaceId: {
				userId,
				workspaceId,
			},
		},
	});

	if (!membership) {
		throw new Error("You are not member of the workspace");
	}

	const teams = await prisma.team.findMany({
		where: {
			project: { workspaceId },
		},
		include: {
			member: {
				where: {
					userId,
				},
				select: {
					role: true,
				},
			},
		},
	});

	return teams;
}

export async function getUserTeams(userId: string, workspaceId: string) {
	const membership = await prisma.workspaceMember.findUnique({
		where: {
			userId_workspaceId: {
				userId,
				workspaceId,
			},
		},
	});

	if (!membership) {
		throw new Error("You are not member of the workspace");
	}

	const teams = await prisma.team.findMany({
		where: {
			project: { workspaceId },
			member: {
				some: {
					userId,
				},
			},
		},
		include: {
			member: {
				where: {
					userId,
				},
				select: {
					role: true,
				},
			},
		},
		orderBy: {
			createdAt: "asc",
		},
	});

	return teams;
}

export async function getTeamById(
	workspaceId: string,
	userId: string,
	teamId: string,
) {
	const membership = await prisma.workspaceMember.findUnique({
		where: {
			userId_workspaceId: {
				userId,
				workspaceId,
			},
		},
	});

	if (!membership) {
		throw new Error("You are not member of the workspace");
	}

	const team = await prisma.team.findUnique({
		where: {
			id: teamId,
			project: { workspaceId },
		},
	});

	if (!team) {
		throw new Error("Team not found in this workspace");
	}

	return team;
}

export async function getTeamMembers(
	teamId: string,
	workspaceId: string,
	userId: string,
) {
	const membership = await prisma.workspaceMember.findUnique({
		where: {
			userId_workspaceId: {
				userId,
				workspaceId,
			},
		},
	});

	if (!membership) {
		throw new Error("You are not member of the workspace");
	}

	const team = await prisma.team.findUnique({
		where: {
			id: teamId,
			project: { workspaceId },
		},
	});

	if (!team) {
		throw new Error("Team not found in this workspace");
	}

	const members = await prisma.teamMember.findMany({
		where: {
			teamId,
			team: {
				project: { workspaceId },
			},
		},
		select: {
			role: true,
			user: {
				select: {
					id: true,
					name: true,
					email: true,
					imageUrl: true,
				},
			},
		},
	});

	return members;
}

export async function joinTeam(
	workspaceId: string,
	userId: string,
	teamId: string,
) {
	const membership = await prisma.workspaceMember.findUnique({
		where: {
			userId_workspaceId: {
				userId,
				workspaceId,
			},
		},
	});

	if (!membership) {
		throw new Error("You are not member of the workspace");
	}

	const team = await prisma.team.findUnique({
		where: {
			id: teamId,
			project: { workspaceId },
		},
	});

	if (!team) {
		throw new Error("Team not found in this workspace");
	}

	const existingMember = await prisma.teamMember.findUnique({
		where: {
			teamId_userId: {
				teamId,
				userId,
			},
		},
	});

	if (existingMember) {
		throw new Error("already member of this team");
	}

	const newUser = await prisma.teamMember.create({
		data: {
			teamId,
			userId,
		},
	});

	return newUser;
}

export async function leaveTeam(
	workspaceId: string,
	userId: string,
	teamId: string,
) {
	return await prisma.$transaction(
		async (tx) => {
			const membership = await tx.workspaceMember.findUnique({
				where: {
					userId_workspaceId: {
						userId,
						workspaceId,
					},
				},
			});

			if (!membership) {
				throw new Error("You are not a member of the workspace");
			}

			const team = await tx.team.findUnique({
				where: {
					id: teamId,
					project: { workspaceId },
				},
			});

			if (!team) {
				throw new Error("Team not found in this workspace");
			}

			const teamMembership = await tx.teamMember.findUnique({
				where: {
					teamId_userId: {
						teamId,
						userId,
					},
				},
			});

			if (!teamMembership) {
				throw new Error("You are not a member of this team");
			}

			if (teamMembership.role === "ADMIN") {
				const adminCount = await tx.teamMember.count({
					where: {
						teamId,
						role: "ADMIN",
					},
				});

				if (adminCount <= 1) {
					throw new Error(
						"Assign another team admin before leaving the team",
					);
				}
			}

			return await tx.teamMember.delete({
				where: {
					id: teamMembership.id,
				},
			});
		},
		{
			isolationLevel: "Serializable",
		},
	);
}

export async function updateTeam(
	workspaceId: string,
	userId: string,
	teamId: string,
	data: {
		name?: string;
		identifier?: string;
		icon?: string | null;
		color?: string | null;
	},
) {
	const membership = await prisma.workspaceMember.findUnique({
		where: {
			userId_workspaceId: {
				userId,
				workspaceId,
			},
		},
	});

	if (!membership) {
		throw new Error("You are not member of the workspace");
	}

	const team = await prisma.team.findUnique({
		where: {
			id: teamId,
			project: { workspaceId },
		},
	});

	if (!team) {
		throw new Error("Team not found in this workspace");
	}

	const teamMembership = await prisma.teamMember.findUnique({
		where: {
			teamId_userId: {
				teamId,
				userId,
			},
		},
		select: {
			role: true,
		},
	});

	const canManageTeam =
		membership.role === "OWNER" ||
		membership.role === "ADMIN" ||
		teamMembership?.role === "ADMIN";

	if (!canManageTeam) {
		throw new Error("You do not have permission to update this team");
	}

	const updatedTeam = await prisma.team.update({
		where: {
			id: teamId,
			project: { workspaceId },
		},
		data: {
			name: data.name?.trim(),
			identifier: data.identifier?.trim().toUpperCase(),
			icon: data.icon,
			color: data.color,
		},
	});

	return updatedTeam;
}

export async function deleteTeam(
	workspaceId: string,
	teamId: string,
	userId: string,
) {
	return await prisma.$transaction(
		async (tx) => {
			const membership = await tx.workspaceMember.findUnique({
				where: {
					userId_workspaceId: {
						userId,
						workspaceId,
					},
				},
			});

			if (!membership) {
				throw new Error("You are not a member of the workspace");
			}

			const team = await tx.team.findUnique({
				where: {
					id: teamId,
					project: { workspaceId },
				},
			});

			if (!team) {
				throw new Error("Team not found in this workspace");
			}

			const teamMembership = await tx.teamMember.findUnique({
				where: {
					teamId_userId: {
						teamId,
						userId,
					},
				},
				select: {
					role: true,
				},
			});

			const canManageTeam =
				membership.role === "OWNER" ||
				membership.role === "ADMIN" ||
				teamMembership?.role === "ADMIN";

			if (!canManageTeam) {
				throw new Error(
					"You do not have permission to delete this team",
				);
			}

			const teamCount = await tx.team.count({
				where: {
					project: { workspaceId },
				},
			});

			if (teamCount <= 1) {
				throw new Error("Cannot delete the last team of the workspace");
			}

			return await tx.team.delete({
				where: {
					id: teamId,
					project: { workspaceId },
				},
			});
		},
		{
			isolationLevel: "Serializable",
		},
	);
}

export async function addTeamMembers(
	workspaceId: string,
	teamId: string,
	userId: string,
	targetedUserIds: string[],
) {
	const uniqueUserIds = [...new Set(targetedUserIds)];

	if (uniqueUserIds.length === 0) {
		throw new Error("No users selected");
	}

	const membership = await prisma.workspaceMember.findUnique({
		where: {
			userId_workspaceId: {
				userId,
				workspaceId,
			},
		},
	});

	if (!membership) {
		throw new Error("You are not member of the workspace");
	}

	const team = await prisma.team.findUnique({
		where: {
			id: teamId,
			project: { workspaceId },
		},
	});

	if (!team) {
		throw new Error("Team not found in this workspace");
	}

	const teamMembership = await prisma.teamMember.findUnique({
		where: {
			teamId_userId: {
				teamId,
				userId,
			},
		},
		select: {
			role: true,
		},
	});

	const canManageTeam =
		membership.role === "OWNER" ||
		membership.role === "ADMIN" ||
		teamMembership?.role === "ADMIN";

	if (!canManageTeam) {
		throw new Error("You do not have permission to add user to this team");
	}

	const existingMembers = await prisma.workspaceMember.findMany({
		where: {
			workspaceId,
			userId: {
				in: uniqueUserIds,
			},
		},
	});

	if (existingMembers.length !== uniqueUserIds.length) {
		throw new Error("Some users are not members of the workspace");
	}

	const newMembers = await prisma.teamMember.createMany({
		data: uniqueUserIds.map((id) => ({
			teamId,
			userId: id,
		})),
		skipDuplicates: true,
	});

	return newMembers;
}

export async function createTeamInvitation(
  workspaceId: string,
  teamId: string,
  emails: string[],
  invitedById: string,
) {
  const normalizedEmails = [
    ...new Set(emails.map((email) => email.trim().toLowerCase())),
  ];

  if (normalizedEmails.length === 0) {
    throw new Error("At least one email is required");
  }

  return prisma.$transaction(
    async (tx) => {
      const membership = await tx.workspaceMember.findUnique({
        where: {
          userId_workspaceId: { userId: invitedById, workspaceId },
        },
        select: { role: true },
      });

      if (membership?.role !== "OWNER" && membership?.role !== "ADMIN") {
        throw new Error(
          "You do not have permission to invite team members",
        );
      }

      const team = await tx.team.findUnique({
        where: { id: teamId, project: { workspaceId } },
        select: { projectId: true },
      });

      if (!team) {
        throw new Error("Team not found in this workspace");
      }

      const target = {
        workspaceId,
        projectId: team.projectId,
        teamId,
        scope: "TEAM" as const,
        status: "PENDING" as const,
      };

      const pendingInvites = await tx.workspaceInvitation.findMany({
        where: {
          ...target,
          email: { in: normalizedEmails },
        },
        select: { email: true },
      });

      const pendingEmails = new Set(
        pendingInvites.map((invitation) => invitation.email),
      );

      const newEmails = normalizedEmails.filter(
        (email) => !pendingEmails.has(email),
      );

      if (newEmails.length === 0) {
        throw new Error("Invitation already pending");
      }

      const invitations = await tx.workspaceInvitation.createManyAndReturn({
        data: newEmails.map((email) => ({
          ...target,
          email,
          invitedById,
        })),
      });

      return {
        invitations,
        skippedEmails: [...pendingEmails],
      };
    },
    { isolationLevel: "Serializable" },
  );
}

export async function removeTeamMembers(
	workspaceId: string,
	teamId: string,
	userId: string,
	targetedUserIds: string[],
) {
	const uniqueUserIds = [...new Set(targetedUserIds)];

	if (uniqueUserIds.length === 0) {
		throw new Error("No users selected");
	}

	return await prisma.$transaction(
		async (tx) => {
			const membership = await tx.workspaceMember.findUnique({
				where: {
					userId_workspaceId: {
						userId,
						workspaceId,
					},
				},
			});

			if (!membership) {
				throw new Error("You are not member of the workspace");
			}

			const team = await tx.team.findUnique({
				where: {
					id: teamId,
					project: { workspaceId },
				},
			});

			if (!team) {
				throw new Error("Team not found in this workspace");
			}

			const teamMembership = await tx.teamMember.findUnique({
				where: {
					teamId_userId: {
						teamId,
						userId,
					},
				},
				select: {
					role: true,
				},
			});

			const canManageTeam =
				membership.role === "OWNER" ||
				membership.role === "ADMIN" ||
				teamMembership?.role === "ADMIN";

			if (!canManageTeam) {
				throw new Error(
					"You do not have permission to remove team members",
				);
			}

			const existingMemberships = await tx.teamMember.findMany({
				where: {
					teamId,
					userId: {
						in: uniqueUserIds,
					},
				},
			});

			const selectedAdminCount = existingMemberships.filter(
				(member) => member.role === "ADMIN",
			).length;

			const totalAdminCount = await tx.teamMember.count({
				where: {
					teamId,
					role: "ADMIN",
				},
			});

			if (totalAdminCount - selectedAdminCount < 1) {
				throw new Error("Team must have at least one admin");
			}

			return await tx.teamMember.deleteMany({
				where: {
					teamId,
					userId: {
						in: uniqueUserIds,
					},
				},
			});
		},

		{
			isolationLevel: "Serializable",
		},
	);
}

export async function updateTeamMemberRole(
	workspaceId: string,
	teamId: string,
	userId: string,
	targetedUserId: string,
	role: "ADMIN" | "MEMBER",
) {
	return await prisma.$transaction(
		async (tx) => {
			const membership = await tx.workspaceMember.findUnique({
				where: {
					userId_workspaceId: {
						userId,
						workspaceId,
					},
				},
			});

			if (!membership) {
				throw new Error("You are not a member of the workspace");
			}

			const team = await tx.team.findUnique({
				where: {
					id: teamId,
					project: { workspaceId },
				},
			});

			if (!team) {
				throw new Error("Team not found in this workspace");
			}

			const teamMembership = await tx.teamMember.findUnique({
				where: {
					teamId_userId: {
						teamId,
						userId,
					},
				},
				select: {
					role: true,
				},
			});

			const canManageTeam =
				membership.role === "OWNER" ||
				membership.role === "ADMIN" ||
				teamMembership?.role === "ADMIN";

			if (!canManageTeam) {
				throw new Error(
					"You do not have permission to update team member roles",
				);
			}

			const existingMembership = await tx.teamMember.findUnique({
				where: {
					teamId_userId: {
						teamId,
						userId: targetedUserId,
					},
				},
			});

			if (!existingMembership) {
				throw new Error("User is not a member of the team");
			}

			if (existingMembership.role === role) {
				return existingMembership;
			}

			if (existingMembership.role === "ADMIN" && role === "MEMBER") {
				const adminCount = await tx.teamMember.count({
					where: {
						teamId,
						role: "ADMIN",
					},
				});

				if (adminCount <= 1) {
					throw new Error("Cannot demote the last team admin");
				}
			}

			return await tx.teamMember.update({
				where: {
					teamId_userId: {
						teamId,
						userId: targetedUserId,
					},
				},
				data: {
					role,
				},
			});
		},
		{
			isolationLevel: "Serializable",
		},
	);
}
