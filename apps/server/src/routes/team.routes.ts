import { Router, type Request, type Response } from "express";
import authMiddleware from "../middleware/aut.middleware";
import { createTeam } from "../services/team.service";

const router = Router();

router.post(
  "/team/new",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }

      const userId = req.user.id;

      const { workspaceId, name, identifier, color, icon } = req.body;

      if (
        typeof workspaceId !== "string" ||
        typeof name !== "string" ||
        typeof identifier !== "string" ||
        !workspaceId.trim() ||
        !name.trim() ||
        !identifier.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Workspace ID, name and identifier are required",
        });
      }

      const normalizedIdentifier = identifier.trim().toUpperCase();

      if (!/^[A-Z0-9]{2,10}$/.test(normalizedIdentifier)) {
        return res.status(400).json({
          success: false,
          message: "Identifier must contain 2-10 alphanumeric characters",
        });
      }

      if (
        (icon !== undefined && typeof icon !== "string") ||
        (color !== undefined && typeof color !== "string")
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid icon or color",
        });
      }

      const team = await createTeam(
        name.trim(),
        normalizedIdentifier,
        userId,
        workspaceId,
        icon,
        color,
      );

      return res.status(201).json({
        success: true,
        message: "Team created successfully",
        team,
      });
    } catch (error) {
      console.error("Team creation failed:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to create team",
      });
    }
  },
);



export default router;