import mongoose, { Schema } from "mongoose";

const patientSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  issue: {
    type: String,
    required: true,
    trim: true,
  },
  location: {
    type: String,
    required: true,
    trim: true,
  },
  contact: {
    type: String,
    required: true,
    trim: true,
  },
  assignedVolunteerId: {
    type: Schema.Types.ObjectId,
    ref: "Volunteer",
    default: null,
  },
  assignedVolunteerName: {
    type: String,
    trim: true,
    default: "",
  },
  severity: {
    type: String,
    enum: ["Low", "Medium", "High"],
    required: true,
  },
  advice: {
    type: String,
    required: true,
    trim: true,
  },
  immediateInstruction: {
    type: String,
    trim: true,
    default: "",
  },
  hospitalInfo: {
    type: String,
    trim: true,
    default: "",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Patient = mongoose.models.Patient || mongoose.model("Patient", patientSchema);

export default Patient;
