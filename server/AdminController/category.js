
const mysqlcon = require("../Database/connection")
let pagination = (total,page)=>{
    let limit = 5;

    let numOfPages = Math.ceil(total / limit)
    let start = ((page * limit) - (limit))

    return {limit,start,numOfPages}
}
module.exports.fetchCategory = async function (req, res) {
  try {
    let { page, searchItem } = req.body;
    page = page ? Number(page) : 1;
    const limit = 5;
    const countQuery = "SELECT COUNT(*) AS Total FROM tbl_categories";
    const countSearchQuery ="SELECT COUNT(*) AS Total FROM tbl_categories WHERE category_name LIKE ?";
    countResult = await mysqlcon(
      searchItem
      ? countSearchQuery
      : countQuery
      ,searchItem ? [`${searchItem}`] : []
    )
let total = countResult[0].Total;
let { start, numOfPages } = pagination(total, page, limit);
    const fetchQuery = `SELECT tbl_categories.*, DATE_FORMAT(tbl_categories.created_date, '%d %b %Y') AS created_date FROM tbl_categories ORDER BY created_date DESC LIMIT ?, ?`;
    const fetchSearchQuery = `SELECT tbl_categories.*, DATE_FORMAT(tbl_categories.created_date, '%d %b %Y') AS created_date FROM tbl_categories WHERE category_name LIKE ? ORDER BY created_date DESC LIMIT ?, ?`;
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
      message: total>0 ? `Showing ${startRange} to ${endRange} data from ${total}` : "No categories found.",
      currentPage: page,
      totalPage: numOfPages,
      result,
    });
  } catch (err) {
    console.error("Error fetching categories:", err);
    return res.status(500).json({
      status: false,
      message: "Internal Server Error",
    });
  }
};

module.exports.view_category_details = async function (req, res) {
  try {
    const {category_id} = req.body;
    const sqlForFetchSql = "SELECT * FROM tbl_categories WHERE category_id = ?";
    const result = await mysqlcon(sqlForFetchSql,[category_id]);
    return res.status(200).json({
      result
    });
  } catch (err) {
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
module.exports.deleteCategory = async function (req, res) {
  try {
    const {category_id} = req.body;
    const sqlForFetchSql = "DELETE FROM tbl_categories WHERE category_id = ?";
    await mysqlcon(sqlForFetchSql,[category_id]);
    return res.status(200).json({
      status: true,
      message: "Product deleted successfully.",
    });
  } catch (err) {
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
module.exports.addCategory = async function (req, res) {
  try {
    const { category_name, description } = req.body;
    const fileName = req.file.filename; // use `filename` not `fileName`

    const details = {
      category_image: fileName,
      category_name,
      description,
      created_date: new Date(),
      updated_date: new Date()
    };

    const sqlForInsert = "INSERT INTO tbl_categories SET ?";
    await mysqlcon(sqlForInsert, [details]);

    return res.status(200).json({
      status: true,
      message: "Product added successfully.",
    });
  } catch (err) {
    console.error("Add Category Error:", err);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
module.exports.updateCategory = async function (req, res) {
  try {
    const {category_id,category_name,description,existingImage} = req.body;
    const fileName = req.file
  ? req.file.filename
  : existingImage?.split("/").pop() || "";
    const updatedOn = new Date();
    const sql = "UPDATE tbl_categories SET category_image=?,category_name=?,description= ?,updated_date=? WHERE category_id = ?"
    const result = await mysqlcon(sql,[fileName,category_name,description,updatedOn,category_id])
    return res.status(200).json(
      {
        message : "updated Successfully"
      }
    )
  } catch (err) {
    console.log(err)
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
