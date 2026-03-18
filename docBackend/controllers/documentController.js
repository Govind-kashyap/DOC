const Document = require("../models/Document");
const AssignedDocument = require("../models/AssignDocument");
const Court = require("../models/Court");
const User = require("../models/User")
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const XLSX = require("xlsx");
const mammoth = require("mammoth");

// ------------------ Multer Config ------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = "./uploads";
    if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage }).single("templateFile");
const uploadExcel = multer({ storage }).single("excelFile");

// Middleware for file upload
exports.uploadFile = (req, res, next) => {
  upload(req, res, (err) => {
    if (err) return res.status(400).json({ success: false, message: err.message });
    next();
  });
};

// ------------------ Create Request ------------------
exports.createRequest = async (req, res) => {
  try {
    const { title, description, createdById, createrRole } = req.body;

    if (!req.file) {
      return res.status(400).json({ success: false, message: "Template file is required" });
    }

    // Extract text from .docx template
    const { value: fileContent } = await mammoth.extractRawText({ path: req.file.path });

    // Find placeholders inside {}
    const placeholders = [...fileContent.matchAll(/{(.*?)}/g)].map(
      (match) => `{${match[1].trim()}}`
    );

    // Normalize & required check
    const normalizedPlaceholders = placeholders.map((p) => p.replace(/\s+/g, "").toLowerCase());
    const requiredFields = ["{caseid}", "{address}", "{signature}", "{delegationmessage}"];

    const missing = requiredFields.filter((r) => !normalizedPlaceholders.includes(r));
    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing placeholders: ${missing.join(", ")}`,
      });
    }

    // Create folder for request
    const folderPath = path.join("uploads", Date.now().toString());
    if (!fs.existsSync(folderPath)) fs.mkdirSync(folderPath);

    // Move template file
    const templateFilePath = path.join(folderPath, req.file.originalname);
    fs.renameSync(req.file.path, templateFilePath);

    // Generate Excel template with placeholders
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet([placeholders]);
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
    const excelFilePath = path.join(folderPath, "data.xlsx");
    XLSX.writeFile(workbook, excelFilePath);

    // Save request in DB
    const newRequest = new Document({
      Doctitle: title,
      Description: description,
      templateFile: templateFilePath,
      excelDataFile: excelFilePath,
      placeholders,
      createdById,
      createrRole,
      datafolderPath: folderPath,
      numberOfDocuments: 0,
      rejectedDocuments: 0,
    });

    await newRequest.save();

    res.status(201).json({ success: true, message: "Request created", data: newRequest });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ------------------ Get All Requests ------------------
// exports.getAllRequests = async (req, res) => {
//   try {
//     const requests = await Request.find();
//     res.json({ success: true, data: requests });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

exports.getAllRequests = async (req, res) => {
  try {

    const docs = await Document.find();

    const result = await Promise.all(
      docs.map(async (doc) => {

        const assigned = await AssignedDocument.findOne({
          documentId: doc._id
        });

        return {
          ...doc.toObject(),

          // officer status
          status: assigned?.status || "Pending",

          // signature path
          signature: assigned?.signature || null
        };

      })
    );

    res.json({
      success: true,
      data: result
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ------------------ Get Request By ID ------------------
exports.getRequestById = async (req, res) => {
  try {
    const request = await Document.findById(req.params.id);
    console.log("getdocument by id reder side",request);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found"
      });
    }

    // AssignedDocument fetch
    const assigned = await AssignedDocument.findOne({
      documentId: request._id
    });

    res.json({
      success: true,
      data: {
        placeholders: request.placeholders,
        documents: request.documents || [],
        signature: assigned?.signature || null,
        status: assigned?.status || "Pending"
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ------------------ Upload Excel File ------------------
exports.uploadExcelFile = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const excelPath = path.join("uploads", `excel_${Date.now()}.xlsx`);
    fs.renameSync(req.file.path, excelPath);

    const workbook = XLSX.readFile(excelPath);
    const sheetName = workbook.SheetNames[0];
    const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

    const request = await Document.findById(id);
    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    // Clean headers
    const cleanData = data.map((row) => {
      const cleanedRow = {};
      for (const key in row) {
        const cleanKey = key.replace(/[{}]/g, "");
        cleanedRow[cleanKey] = row[key];
      }
      return cleanedRow;
    });

    // Save both file path & rows into DB
    request.excelDataFile = excelPath;
    request.documents = cleanData;
    await request.save();

    res.json({
      success: true,
      message: "Excel uploaded and saved to DB successfully",
      excelData: cleanData,
    });
  } catch (error) {
    console.error("UploadExcel Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ------------------ Download Excel File ------------------
exports.downloadExcelFile = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Request find karo
    const request = await Document.findById(id);
    if (!request) {
      return res
        .status(404)
        .json({ success: false, message: "Request not found" });
    }

    // 2. Excel file DB me saved hai ya nahi
    if (!request.excelDataFile) {
      return res.status(400).json({
        success: false,
        message: "No Excel file attached to this request",
      });
    }

    const filePath = request.excelDataFile;

    // 3. File server pe exist karti hai ya nahi
    if (!fs.existsSync(filePath)) {
      return res
        .status(404)
        .json({ success: false, message: "Excel file not found on server" });
    }

    // 4. Excel read karo
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
      header: 1,
    });

    // 5. Headers clean karo (remove {})
    if (worksheet.length > 0) {
      worksheet[0] = worksheet[0].map((h) =>
        typeof h === "string" ? h.replace(/[{}]/g, "") : h
      );
    }

    // 6. Naya workbook banao clean headers ke sath
    const newWb = XLSX.utils.book_new();
    const newWs = XLSX.utils.aoa_to_sheet(worksheet);
    XLSX.utils.book_append_sheet(newWb, newWs, "Sheet1");

    // 7. Temp file save karo
    const tempFilePath = path.join("uploads", `clean_${Date.now()}.xlsx`);
    XLSX.writeFile(newWb, tempFilePath);

    // 8. File download karao aur baad me delete kar do
    res.download(tempFilePath, "data.xlsx", (err) => {
      if (err) {
        console.error("Download error:", err);
      }
      fs.unlink(tempFilePath, () => {}); // delete silently
    });
  } catch (error) {
    console.error("DownloadExcel Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};


// ------------------ Get All Courts ------------------
exports.getAllCourts = async (req, res) => {
  try {
    const courts = await Court.find();
    res.json({ success: true, data: courts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ------------------ Get Court By ID ------------------
exports.getCourtById = async (req, res) => {
  try {
    const court = await Court.findById(req.params.id);
    if (!court) {
      return res.status(404).json({ success: false, message: "Court not found" });
    }
    res.json({ success: true, data: court });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getOfficersByCourt = async (req, res) => {
  try {
    const { id } = req.params;
    const officers = await User.find({ courtId: id, role: "Officer" });

    if (!officers || officers.length === 0) {
      return res.json({ success: true, officers: [], message: "No officers in this court" });
    }

    res.json({ success: true, officers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteDocument = async (req, res) => {
  try {
    const { id } = req.params;

    const request = await Document.findById(id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    // Delete associated files
    if (request.datafolderPath && fs.existsSync(request.datafolderPath)) {
      fs.rmSync(request.datafolderPath, { recursive: true, force: true });
    }

    // delete document
    await Document.findByIdAndDelete(id);

    res.json({
      success: true,
      message: "Document deleted successfully"
    });

  } catch (error) {
    console.error("DeleteDocument Error:", error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};