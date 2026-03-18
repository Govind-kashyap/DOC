const mongoose = require("mongoose");

const DocumentSchema = new mongoose.Schema(
  {
    Doctitle: { type: String, required: true },
    Description: { type: String, required: true },
    templateFile: { type: String, required: true },
    excelDataFile: { type: String }, 
    placeholders: [String],          
    documents: [
      {
        type: Object,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Document", DocumentSchema);
