const mongoose = require("mongoose");

const AssignedDocumentSchema = new mongoose.Schema(
  {
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      required: true,
    },
    officerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["Pending", "Reviewed", "Completed", "Rejected"],
      default: "Pending",
    },
    signature: { 
      type: String, 
      default: null 
    },
    remarks: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AssignedDocument", AssignedDocumentSchema);
