const mysqlcon = require("../Database/connection")
const jwt = require('jsonwebtoken');
const md5 = require('md5');
const emailValidator = require('email-validator');
const config = require('../Database/config'); 

module.exports.adminLogin = async (req, res) => {
  const {email, password } = req.body;
  try {
    if (!email || !password) {
      return res.status(400).json({ status: false, message: "Email and password are required." });
    }

    if (!emailValidator.validate(email)) {
      return res.status(400).json({ status: false, message: "Invalid email format." });
    }

    const sql = "SELECT * FROM tbl_admin WHERE email = ?";
    const result = await mysqlcon(sql, [email]);

    if (result.length === 0) {
      return res.status(404).json({ status: false, message: "Admin not found." });
    }

    const admin = result[0];

    if (admin.password !== md5(password)) {
      return res.status(401).json({ status: false, message: "Incorrect password." });
    }

    // Generate JWT token with admin role
    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: 'admin' },
      config.JWT_SECRET_KEY,
      { expiresIn: config.JWT_EXPIRY_TIME }
    );

    return res.status(200).json({
      status: true,
      message: "Admin login successful ✅",
      token,
      admin: {
        name: admin.name,   
      }
    });

  } catch (error) {
    console.error("Admin login error:", error);
    return res.status(500).json({ status: false, message: "Internal server error" });
  }
};