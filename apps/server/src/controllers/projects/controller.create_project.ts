import type { Request, Response } from "express";
import { z } from "zod";
import { createProject } from "../../services/project.service";

const workspaceParamsSchema = z.object({
	workspaceId: z
		.string({ error: "Workspace ID is required" })
		.trim()
		.min(1, "Workspace ID is required"),
});
const projectDate = z.union([z.iso.date(), z.iso.datetime({ offset: true })]);
const nonEmptyText = z.string().trim().min(1);
const createProjectSchema = z
	.object({
		name: z
			.string({ error: "Project name is required" })
			.trim()
			.min(1, "Project name is required")
			.max(80, "Project name must be 80 characters or fewer"),
		description: z
			.string({ error: "Description must be a string" })
			.nullish(),
		icon: z
			.string({ error: "Invalid project icon" })
			.trim()
			.min(1, "Invalid project icon"),
		color: z
			.string({ error: "Invalid project color" })
			.regex(/^#[0-9A-Fa-f]{6}$/, "Invalid project color"),
		leadId: nonEmptyText.nullish(),
		memberIds: z.array(nonEmptyText).optional(),
		status: z.enum(
			["PLANNED", "IN_PROGRESS", "BACKLOG", "COMPLETED", "CANCELLED"],
			{ error: "Invalid project status" },
		),
		priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"], {
			error: "Invalid project priority",
		}),
		tags: z.array(nonEmptyText),
		startDate: projectDate,
		dueDate: projectDate,
	})
	.refine(
		({ dueDate, startDate }) =>
			Date.parse(dueDate) >= Date.parse(startDate),
		{
			message: "Due date cannot be earlier than start date",
			path: ["dueDate"],
		},
	);

export default class CreateProjectController {
	static async process(req: Request, res: Response) {
		try {
			if (!req.user) {
				return res
					.status(401)
					.json({ success: false, message: "User not found" });
			}

			const params = workspaceParamsSchema.safeParse(req.params);
			if (!params.success) {
				return res.status(400).json({
					success: false,
					message:
						params.error.issues[0]?.message ??
						"Invalid route parameters",
				});
			}
			const { workspaceId } = params.data;

			const body = createProjectSchema.safeParse(req.body);
			if (!body.success) {
				return res.status(400).json({
					success: false,
					message:
						body.error.issues[0]?.message ?? "Invalid project data",
				});
			}
			const {
				name,
				description,
				icon,
				color,
				leadId,
				memberIds,
				status,
				priority,
				tags,
				dueDate,
				startDate,
			} = body.data;

			const project = await createProject(
				name,
				workspaceId,
				req.user.id,
				description ?? null,
				icon,
				color,
				leadId,
				memberIds,
				status,
				priority,
				tags,
				dueDate,
				startDate,
			);

			return res.status(201).json({
				success: true,
				message: "Project created successfully",
				project,
			});
		} catch (error) {
			console.error("Failed to create project:", error);
			if (
				error instanceof Error &&
				error.message === "Unauthorized access to workspace"
			) {
				return res
					.status(403)
					.json({ success: false, message: error.message });
			}
			return res
				.status(500)
				.json({ success: false, message: "Failed to create project" });
		}
	}
}
