require('dotenv').config();
const User = require("../models/User");
const Court = require("../models/Court");
const Assignment = require("../models/AssignDocument");
const nodemailer = require("nodemailer");


// authController.js
exports.login = async (req, res) => {
  try {
    const { email, pass, role } = req.body;
    console.log(req.body)
    const user = await User.findOne({ email, pass, role });
    console.log(user);

    if (!user) {
      return res.json({ success: false, message: "Invalid credentials" });
    }

    console.log("Login Successfull by:", user.role);
    console.log("User ID:", user._id);

    // ✅ Cookie set karo
    req.session.user = {
      id: user._id,
      role: user.role,
      email: user.email
    };

    console.log("SESSION AFTER LOGIN:", req.session);

    res.json({
      success: true,
      message: "Login successful",
      role: user.role,
      // user: { _id: user._id, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ success: false, message: "Logout failed" });
    }

    res.clearCookie("connect.sid"); // ✅ cookie clear karo
    res.json({ success: true, message: "Logged out successfully" });
  });
};



exports.court = async (req, res) => {
    try{
        const { name , location, description } = req.body;
        console.log(req.body);

        const newCourt = new Court({
            name,
            location,
            description,
            members: []
        });

        const saveCourt = await newCourt.save();

        res.status(201).json({
            success: true,
            message: "Court created successfully",
            data: saveCourt
        });
    } catch (err){
        console.log(err);

        if(err.code === 11000){
            return res.status(400).json({
                success: false,
                message: "Court name must be unique"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
}

exports.getCourts = async (req, res) => {
  try {
    const courts = await Court.find();

    const courtsWithCounts = await Promise.all(
      courts.map(async (court) => {
        const readers = await User.countDocuments({ courtId: court._id, role: "Reader" });
        const officers = await User.countDocuments({ courtId: court._id, role: "Officer" });
        const signedDocs = await Assignment.countDocuments({
      signature: { $ne: null }
    });

        return {
          _id: court._id,
          name: court.name,
          location: court.location,
          description: court.description,
          readers,
          officers,
          signedDocs
        };
      })
    );

    res.json({ success: true, data: courtsWithCounts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


exports.addMember = async (req, res) => {
  try {
    const { courtId } = req.params;
    const { email, pass, role } = req.body;
    console.log("Add member ", req.body);

    // ✅ Court check
    const court = await Court.findById(courtId);
    if (!court) {
      return res.status(404).json({ success: false, message: "Court not found" });
    }

    // ✅ Email already exists check
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "This email is already registered"
      });
    }

    // ✅ Create new User (link with courtId)
    const newUser = new User({ email, pass, role, courtId });
    await newUser.save();

    // ✅ Send credentials on email
    let transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL, pass: process.env.PASS },
      tls: { rejectUnauthorized: false }
    });

    await transporter.sendMail({
      from: '"Court Admin" <admin7612@gmail.com>',
      to: email.trim(),
      subject: "Your Court Login Credentials",
      text: `You have been added as ${role} in court ${court.name}.
Email: ${email}
Password: ${pass}`
    });

    res.status(201).json({ success: true, message: "Member added successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};



exports.stateUpdate = async (req, res)=>{
    try {
    const courtsCount = await Court.countDocuments();
    const readersCount = await User.countDocuments({ role: "Reader" });
    const officersCount = await User.countDocuments({ role: "Officer" });
    const signedDocs = await Assignment.countDocuments({
      signature: { $ne: null }
    });

    res.json({
        courts: courtsCount,
        readers: readersCount,
        officers: officersCount,
        signedDocs
    });
} catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
}
}

exports.deleteCourt = async (req,res) => {
    try{
        const { id } = req.params;
        await Court.findByIdAndDelete(id);
        await User.deleteMany({courtId: id});

        res.json({success: true, message: "Court and its members delete successfully"});
    } catch (err){
        console.error(err);
        res.status(500).json({success: false, message: "Error deleting court"});
    }
}

exports.getCourtById = async (req, res) => {
    try {
        const { id } = req.params;
        const court = await Court.findById(id);
        console.log(court);

        if (!court) {
            return res.status(404).json({ success: false, message: "Court not found" });
        }

        // Fetch members linked to this court
        const members = await User.find({ courtId: id }).select("email role -_id");

        // Count readers & officers
        const readersCount = members.filter(m => m.role === "Reader").length;
        const officersCount = members.filter(m => m.role === "Officer").length;

        // Documents signed / not signed (agar Court schema me documents array hai)
        const signedDocs = await Assignment.countDocuments({
      signature: { $ne: null }
    });
        // const documentsNotSigned = (court.documents?.length || 0) - signedDocs;

        res.json({ 
            success: true, 
            data: { 
                ...court.toObject(), 
                members, 
                readersCount, 
                officersCount, 
                signedDocs, 
            } 
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

exports.getCourtOfficers = async (req, res) => {
  try {
    const { courtId } = req.params;
    console.log("Court ID:", courtId);


    // Check court exist
    const court = await Court.findById(courtId);
    if (!court) {
      return res.json({ success: false, message: "Court not found" });
    }

    // Fetch officers of this court
    const officers = await User.find({ courtId, role: "Officer" })
      .select("_id email"); // 👈 sirf id aur email bhejenge

    return res.json({ success: true, officers });
  } catch (err) {
    console.error("Error fetching officers:", err);
    return res.json({ success: false, message: "Failed to fetch officers" });
  }
};

// authController.js
exports.getCurrentUser = (req, res) => {
  const userId = req.cookies.userId; // ✅ cookie se id nikali
  if (!userId) {
    return res.status(401).json({ success: false, message: "Not logged in" });
  }
  res.json({ success: true, userId });
};
