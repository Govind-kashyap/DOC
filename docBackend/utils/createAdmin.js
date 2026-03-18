const User = require("../models/User");

async function createDefaultAdmin() {
    try {
        const adminEmail = "admin@gmail.com";
        const adminPass = "admin123";
        const adminRole = "Admin";

        const existingAdmin = await User.findOne({ email: adminEmail, role: adminRole });

        if (!existingAdmin) {
        const newAdmin = new User({
            email: adminEmail,
            pass: adminPass,
            role: adminRole,
        });
        await newAdmin.save();
        console.log(" Default admin created:", adminEmail);
        } else {
        console.log(" Default admin already exists");
        }
    } catch (error) {
        console.error("Error creating default admin:", error);
    }
}

module.exports = createDefaultAdmin;
