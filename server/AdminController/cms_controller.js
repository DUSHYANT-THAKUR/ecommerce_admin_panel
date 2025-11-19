const mysqlcon = require("../Database/connection"); // adjust path as needed

// 📌 Get all CMS pages (titles + IDs)
module.exports.view_all_pages = async function (req, res) {
  try {
    const sql = "SELECT id, title, slug,created_at FROM tbl_cms_pages";
    const result = await mysqlcon(sql);
    return res.status(200).json({ result });
  } catch (err) {
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// 📌 Get CMS page by ID
module.exports.view_page_by_id = async function (req, res) {
  try {
    const { id } = req.body;
    const sql = "SELECT * FROM tbl_cms_pages WHERE id = ?";
    const result = await mysqlcon(sql, [id]);
    if (result.length === 0) {
      return res.status(404).json({ message: "Page not found" });
    }
    return res.status(200).json({ result: result[0] });
  } catch (err) {
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// 📌 Get CMS page by slug (for frontend)
module.exports.view_page_by_slug = async function (req, res) {
  try {
    const { slug } = req.params;
    const sql = "SELECT * FROM tbl_cms_pages WHERE slug = ?";
    const result = await mysqlcon(sql, [slug]);
    if (result.length === 0) {
      return res.status(404).json({ message: "Page not found" });
    }
    return res.status(200).json({ result: result[0] });
  } catch (err) {
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// 📌 Create a new CMS page
module.exports.create_page = async function (req, res) {
  try {
    const { title, slug, content } = req.body;
    const sql = "INSERT INTO tbl_cms_pages (title, slug, content) VALUES (?, ?, ?)";
    const result = await mysqlcon(sql, [title, slug, content]);
    return res.status(201).json({ message: "Page created", insertId: result.insertId });
  } catch (err) {
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// 📌 Update an existing page by ID
module.exports.update_page = async function (req, res) {
  try {
    const { id, content } = req.body;
    const sql = "UPDATE tbl_cms_pages SET content = ? WHERE id = ?";
    const result = await mysqlcon(sql, [content, id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Page not found" });
    }
    return res.status(200).json({ message: "Page updated" });
  } catch (err) {
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
