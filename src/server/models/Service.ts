import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  serviceName: { type: String, required: true },
  emailUsed: { type: String, required: true },
  notes: { type: String },
});

export default mongoose.model("Service", serviceSchema);
