import { prisma } from "@stride/database";

export async function updateLastSeen(userId: string) {
	const now = new Date();
	const cutoff = new Date(now.getTime() - 15_000);

	const result = await prisma.user.updateMany({
		where: {
			id: userId,
			OR: [{ lastSeenAt: null }, { lastSeenAt: { lte: cutoff } }],
		},
		data: { lastSeenAt: now },
	});

	return result.count > 0 ? now : null;
}

export async function getPresenceRecipients(
	userId: string,
	onlineIds: string[],
) {
	return prisma.team.findMany({
		where: { member: { some: { userId } } },

		select: {
			id: true,
			project: {
				select: {
					workspaceId: true,
					workspace: {
						select: {
							members: {
								where: { userId: { in: onlineIds } },
								select: { userId: true },
							},
						},
					},
				},
			},
		},
	});
}
