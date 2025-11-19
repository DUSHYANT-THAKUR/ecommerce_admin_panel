const mysqlcon = require("../Database/connection")

module.exports.getSettings = async (req, res) => {
  try {
    const sql = "SELECT * FROM tbl_company_details LIMIT 1";
    const results = await mysqlcon(sql);
    if (results.length > 0) {
      return res.status(200).json(results[0]);
    } else {
      return res.status(200).json({});
    }
  } catch (err) {
    console.error("Error fetching settings:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
module.exports.updateSettings = async (req, res) => {
  try {
    const {
      site_name,
      address,
      company_Name,
      merchantno,
      secretKey,
      pay_by,
      payment_mode,
      contact_email,
      contact_phone,
      currency,
      description,
      callback_url
    } = req.body;

    const details = {
      site_name,
      address,
      company_Name,
      merchantno,
      secretKey,
      pay_by,
      payment_mode,
      contact_email,
      contact_phone,
      currency,
      description,
      callback_url,
      updated_on: new Date(),
    };

    // Handle uploaded files
    if (req.files) {
      if (req.files.logo && req.files.logo.length > 0) {
        details.logo = req.files.logo[0].filename;
      }
      if (req.files.favicon && req.files.favicon.length > 0) {
        details.favicon = req.files.favicon[0].filename;
      }
    }

    const existing = await mysqlcon("SELECT * FROM tbl_company_details LIMIT 1");
    let sql, result;
    if (existing.length > 0) {
      sql = "UPDATE tbl_company_details SET ? WHERE site_id = ?";
      result = await mysqlcon(sql, [details, existing[0].site_id]);
    } else {
      sql = "INSERT INTO tbl_company_details SET ?";
      result = await mysqlcon(sql, [details]);
    }

    return res.status(200).json({ message: "Settings updated successfully" });
  } catch (err) {
    console.error("Error updating settings:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

