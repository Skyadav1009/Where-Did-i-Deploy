import express from "express";
import Project from "../models/Project.js";
import Service from "../models/Service.js";
import { authenticateToken, AuthRequest } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticateToken);

router.get("/", async (req: AuthRequest, res) => {
  try {
    const projects = await Project.find({ userId: req.user?.id });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: "Error fetching projects" });
  }
});

router.post("/", async (req: AuthRequest, res) => {
  try {
    const { name, description, tags } = req.body;
    const project = new Project({ userId: req.user?.id, name, description, tags });
    await project.save();
    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: "Error creating project" });
  }
});

router.get("/:id", async (req: AuthRequest, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, userId: req.user?.id });
    if (!project) return res.status(404).json({ message: "Project not found" });
    
    const services = await Service.find({ projectId: project._id });
    res.json({ project, services });
  } catch (error) {
    res.status(500).json({ message: "Error fetching project details" });
  }
});

router.put("/:id", async (req: AuthRequest, res) => {
  try {
    const { name, description, tags } = req.body;
    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, userId: req.user?.id },
      { name, description, tags },
      { new: true }
    );
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: "Error updating project" });
  }
});

router.delete("/:id", async (req: AuthRequest, res) => {
  try {
    const project = await Project.findOneAndDelete({ _id: req.params.id, userId: req.user?.id });
    if (!project) return res.status(404).json({ message: "Project not found" });
    
    await Service.deleteMany({ projectId: project._id });
    res.json({ message: "Project deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting project" });
  }
});

// Services for a project
router.post("/:id/services", async (req: AuthRequest, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, userId: req.user?.id });
    if (!project) return res.status(404).json({ message: "Project not found" });

    const { serviceName, emailUsed, notes } = req.body;
    const service = new Service({ projectId: project._id, serviceName, emailUsed, notes });
    await service.save();
    res.status(201).json(service);
  } catch (error) {
    res.status(500).json({ message: "Error adding service" });
  }
});

export default router;
