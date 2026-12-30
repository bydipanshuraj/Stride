import { prisma } from "@stride/database";

export async function updateLastSeen(userId: string) {
	const now = new Date();
	const cutoff = new Date(now.getTime() - 15_000);

	await prisma.user.updateMany({
		where: {
			id: userId,
			OR: [{ lastSeenAt: null }, { lastSeenAt: { lte: cutoff } }],
		},
		data: { lastSeenAt: now },
	});
}
