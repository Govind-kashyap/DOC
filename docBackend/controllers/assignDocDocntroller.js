const AssignedDocument = require("../models/AssignDocument");
const Request = require("../models/Document");

// Assign a document to officer
exports.assignDocument = async (req, res) => {
  try {
    const { documentId, officerId } = req.body;
    console.log(req.body);

    if (!documentId || !officerId) {
      return res.json({ success: false, message: "DocumentId and OfficerId required" });
    }

    const assigned = new AssignedDocument({
      documentId,
      officerId,
      status: "Pending",
      signature: null
    });

    await assigned.save();

    return res.json({ success: true, message: "Document assigned", assigned });
  } catch (err) {
    console.error("Assign error:", err);
    return res.json({ success: false, message: "Failed to assign document" });
  }
};

// documents assigned to a officer
exports.getAssignedDocsForOfficer = async (req, res) => {
  try {
    const officerId = req.session.user.id; // ✅officerId;
    console.log("Officer ID", officerId);

    const docs = await AssignedDocument.find({ officerId })
      .populate({
        path: "documentId",
        select: "Doctitle Description templateFile excelDataFile placeholders documents createdAt updatedAt"
      })
      .populate("officerId", "email");

    const formattedDocs = docs.map(doc => {
      const docObj = doc.toObject();

      if (docObj.documentId) {
        docObj.documentId.title = docObj.documentId.Doctitle;
      }
      console.log(docObj);
      docObj.signatureStatus = docObj.signature ? "Signed" : "Not Signed";

      return docObj;
    });

    res.json({ success: true, data: formattedDocs });
  } catch (err) {
    console.error("Fetch assigned docs error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};


// Update status/remarks of assigned document
exports.updateAssignedDoc = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body;

    // Validate status
    const allowedStatus = ["Pending", "Reviewed", "Completed"];
    if (status && !allowedStatus.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const updated = await AssignedDocument.findByIdAndUpdate(
      id,
      {
        signature: filePath,
        status: "Completed"
      },
      { new: true }
    )
    .populate("documentId")
    .populate("officerId", "email");

    if (!updated) {
      return res.status(404).json({ success: false, message: "Assigned document not found" });
    }

    res.json({ success: true, message: "Status updated successfully", data: updated });
  } catch (err) {
    console.error("UpdateAssignedDoc error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.getAssignedDocsByDocument = async (req, res) => {
  try {
    const documentId = req.params.id;

    const assignedDocs = await AssignedDocument.find({ documentId })
      .populate("officerId", "email"); // officer info

      console.log("Fatch Assign Document", assignedDocs);
    res.json({ success: true, data: assignedDocs });
  } catch (err) {
    console.error("AssignedDocsByDocument error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.uploadSignature = async (req, res) => {
  try {
    const { id } = req.params;

    const filePath = req.file.path.replace(/\\/g, "/");

    const updated = await AssignedDocument.findByIdAndUpdate(
      id,
      { 
        signature: filePath,
        status: "Completed"
      },
      { new: true }
    );

    res.json({
      success: true,
      data: updated
    });

  } catch (err) {
    console.error(err);
    res.json({ success: false });
  }
};

exports.rejectDocument = async (req, res) => {
  try {
    const { id } = req.params;

    const doc = await AssignedDocument.findById(id);

    if (!doc) {
      return res.json({
        success: false,
        message: "Document not found",
      });
    }

    if (doc.signature) {
      return res.json({
        success: false,
        message: "Signed document cannot be rejected",
      });
    }

    doc.status = "Rejected";
    await doc.save();

    res.json({
      success: true,
      message: "Document rejected",
      data: doc,
    });
  } catch (err) {
    console.error(err);
    res.json({
      success: false,
      message: "Server error",
    });
  }
};