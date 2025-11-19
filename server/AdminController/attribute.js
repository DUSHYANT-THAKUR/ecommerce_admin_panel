const mysqlcon = require("../Database/connection");

module.exports.fetchAttribute = async (req, res) => {
  try {
    let { page, searchItem } = req.body;
    page = page ? Number(page) : 1;
    const limit = 5;
    const start = (page - 1) * limit;
    const countQuery = "SELECT COUNT(*) AS Total FROM tbl_attributes";
    const countSearchQuery ="SELECT COUNT(*) AS Total FROM tbl_attributes WHERE attributes_name LIKE ?";
    const countResult = await mysqlcon(
      searchItem 
      ? countSearchQuery 
      : countQuery,
      searchItem ? [`%${searchItem}%`] : []
    );
    const total = countResult[0]?.Total || 0;
    const totalPages = Math.ceil(total / limit);

    const fetchQuery = `SELECT tbl_attributes.*, DATE_FORMAT(tbl_attributes.created_on, '%d %b %Y') AS created_on FROM tbl_attributes ORDER BY created_on DESC LIMIT ?, ?`;
    const fetchSearchQuery = `SELECT tbl_attributes.*, DATE_FORMAT(tbl_attributes.created_on, '%d %b %Y') created_on FROM tbl_attributes WHERE attributes_name LIKE ? ORDER BY created_on DESC LIMIT ?, ?`;

    const result = await mysqlcon(
      searchItem 
      ? fetchSearchQuery 
      : fetchQuery,
      searchItem ? [`%${searchItem}%`, start, limit] : [start, limit]
    );
    const startRange = start + 1;
    const endRange = start + result.length;
    return res.status(200).json({
      status: true,
      message:
        total > 0
          ? `Showing ${startRange} to ${endRange} of ${total} records`
          : "No Attributes data Found",
      currentPage: page,
      totalPage: totalPages,
      result,
    });
  } catch (err) {
    console.error("Error fetching attributes:", err);
    return res.status(500).json({
      status: false,
      message: "Internal Server Error",
    });
  }
};
module.exports.addAttribute = async (req, res) => {
  try {
     const { attributes_name,attribute_values } = req.body;
    const details = {
      attributes_name,
      attribute_values,
      created_on: new Date(),
      updated_on: new Date(),
    };
    const sqlForAdd = "INSERT INTO tbl_attributes SET ?";
    const result = await mysqlcon(sqlForAdd, [details]);
    return res.status(200).json({
      message: "Added Successfully",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Internal Server Err",
    });
  }
};
module.exports.updateAttribute = async (req, res) => {
  try {
    const { attributes_id, attributes_name,attribute_values, status } = req.body;
    const details = {
      attributes_name,
      attribute_values,
      status,
      updated_on: new Date(),
    };
    const sqlForAdd = "UPDATE tbl_attributes SET ? WHERE attributes_id= ?";
    const result = await mysqlcon(sqlForAdd, [details, attributes_id]);
    return res.status(200).json({
      message: "update Successfully",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Internal Server Err",
    });
  }
};
module.exports.ViewAttributeById = async (req, res) => {
  try {
    const { attributes_id } = req.body;
    const sqlForFetch =
      "SELECT tbl_attributes.*, DATE_FORMAT(tbl_attributes.created_on, '%d %b %Y') AS formatted_created_on FROM tbl_attributes WHERE attributes_id = ?";
    const result = await mysqlcon(sqlForFetch, [attributes_id]);
    return res.status(200).json({
      result,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Internal Server Err",
    });
  }
};
module.exports.deleteAttribute = async (req, res) => {
  try {
    const { attributes_id } = req.body;
    const sql = "DELETE FROM tbl_attributes WHERE attributes_id = ?";
    const result = await mysqlcon(sql, [attributes_id]);
    return res.status(200).json({
      message: "deleted Successfully",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
