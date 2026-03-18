const mongoose = require("mongoose");

const CourtSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    location: { type: String, required: true },
    description: { type: String },
  },
  { timestamps: true }
);

// Court name + location combination unique
// CourtSchema.index({ name: 1, location: 1 }, { unique: true });

// // Pre-save: ensure members emails are unique inside the court
// CourtSchema.pre("save", function (next) {
//   const memberEmails = this.members.map((m) => m.email);
//   const uniqueEmails = new Set(memberEmails);
//   if (uniqueEmails.size !== memberEmails.length) {
//     return next(new Error("Duplicate member emails are not allowed in the same court"));
//   }
//   next();
// });

module.exports = mongoose.model("Court", CourtSchema);
