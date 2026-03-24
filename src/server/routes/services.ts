import express from "express";
import Service from "../models/Service.js";
import Project from "../models/Project.js";
import { authenticateToken, AuthRequest } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticateToken);

// Middleware to check if user owns the project this service belongs to
const checkServiceOwnership = async (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: "Service not found" });

    const project = await Project.findOne({ _id: service.projectId, userId: req.user?.id });
    if (!project) return res.status(403).json({ message: "Access denied" });

    next();
  } catch (error) {
    res.status(500).json({ message: "Error verifying ownership" });
  }
};

router.put("/:id", checkServiceOwnership, async (req: AuthRequest, res) => {
  try {
    const { serviceName, emailUsed, notes } = req.body;
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      { serviceName, emailUsed, notes },
      { new: true }
    );
    res.json(service);
  } catch (error) {
    res.status(500).json({ message: "Error updating service" });
  }
});

router.delete("/:id", checkServiceOwnership, async (req: AuthRequest, res) => {
  try {
    await Service.findByIdAndDelete(req.params.id);
    res.json({ message: "Service deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting service" });
  }
});

export default router;
