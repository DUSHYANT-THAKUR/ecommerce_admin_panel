const mysqlcon = require("../Database/connection");
let pagination = (total,page)=>{
    let limit = 5;

    let numOfPages = Math.ceil(total / limit)
    let start = ((page * limit) - (limit))
console.log(limit,start,numOfPages)
    return {limit,start,numOfPages}
}
module.exports.fetchSubCategories = async (req, res) => {
  try {
    let { page, searchItem } = req.body;
    console.log(page)
    page = page ? Number(page) : 1;
    let limit = 5;
    const countQuery = "SELECT COUNT(*) AS Total FROM tbl_sub_categories INNER JOIN tbl_categories ON tbl_sub_categories.category_id = tbl_categories.category_id";
    const countSearchQuery ="SELECT COUNT(*) AS Total FROM tbl_sub_categories INNER JOIN tbl_categories ON tbl_sub_categories.category_id = tbl_categories.category_id WHERE subcategory_name LIKE ?";
    const countResult = await mysqlcon(
      searchItem ? countSearchQuery : countQuery,
      searchItem ? [`%${searchItem}%`] : ""
    );
let total = countResult[0].Total;
let { start, numOfPages } = pagination(total, page, limit);
    const fetchQuery = "SELECT tbl_sub_categories.*, DATE_FORMAT(tbl_sub_categories.created_date, '%d %b %Y') AS created_date,tbl_categories.category_name FROM tbl_sub_categories INNER JOIN tbl_categories ON tbl_sub_categories.category_id = tbl_categories.category_id LIMIT ?, ?";
    const fetchSearchQuery ="SELECT tbl_sub_categories.*, DATE_FORMAT(tbl_sub_categories.created_date, '%d %b %Y') AS created_date,tbl_categories.category_name FROM tbl_sub_categories INNER JOIN tbl_categories ON tbl_sub_categories.category_id = tbl_categories.category_id WHERE subcategory_name LIKE ? LIMIT ?, ?";

    const result = await mysqlcon(
      searchItem ? fetchSearchQuery : fetchQuery,
      searchItem ? [`%${searchItem}%`, start, limit] : [start, limit]
    );
    console.log(result)
    let startRange = start + 1;
    let endRange = start + result.length;
    return res.status(200).json({
      status: true,
      message:
        total > 0
          ? `Showing ${startRange} to ${endRange} data from ${total}`
          : "NO DATA",
      currentPage: page,
      totalPage: numOfPages,
      result,
    });
  } catch (err) {
    console.error("Error fetching subcategories:", err);
    return res.status(500).json({
      status: false,
      message: "Internal Server Error",
    });
  }
};
module.exports.viewSubCategory = async (req, res) => {
  try {
    const {id} = req.body;
    const sqlForFetch = "SELECT tbl_sub_categories.*, DATE_FORMAT(tbl_sub_categories.created_date, '%d %b %Y') AS created_date, tbl_categories.category_name FROM tbl_sub_categories INNER JOIN tbl_categories ON tbl_sub_categories.category_id = tbl_categories.category_id WHERE tbl_sub_categories.id = ?";
    const result = await mysqlcon(sqlForFetch,[id]);
    return res.status(200).json({
      result,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
module.exports.addSubCategory = async (req, res) => {
  try {
    const { category_id, subcategory_name } = req.body;
    const fileName = req.file.filename;
    const details = {
      category_id,
      subcategory_name,
      image:fileName,
      created_date: new Date(),
      updated_date: new Date(),
    };
    const sql = "INSERT INTO tbl_sub_categories SET ?";
    const result = await mysqlcon(sql, [details]);
    return res.status(200).json({
      message: "Insert successfully",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Internal Server err",
    });
  }
};
module.exports.editSubCategory = async (req, res) => {
  try {
    const { id, category_id, subcategory_name } = req.body;
    let details = "";
    if(!req.file){
     details = {
      category_id,
      subcategory_name,
      updated_date: new Date(),
    };
    } else {
      const filename = req.file.filename;
       details = {
      category_id,
      subcategory_name,
      image:filename,
      updated_date: new Date(),
    };
    }
    const sql = "UPDATE tbl_sub_categories SET ? WHERE id = ?";
    const result = await mysqlcon(sql, [details, id]);
    return res.status(200).json({
      message: "updated successfully",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Internal Server err",
    });
  }
};
module.exports.deleteSubCategory = async (req, res) => {
  try {
    const { id } = req.body;
    const sql = "DELETE FROM tbl_sub_categories WHERE id = ?";
    const result = await mysqlcon(sql, [id]);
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
module.exports.fetchCategories = async function (req, res) {
  try {
    const fetchQuery = "SELECT tbl_categories.*,DATE_FORMAT(tbl_categories.created_date, '%d %b %Y') AS created_date FROM tbl_categories";
    const result = await mysqlcon(fetchQuery)
    return res.status(200).json(
      {
        result
      }
    )
  } catch (err) {
    console.error("Error fetching categories:", err);
    return res.status(500).json({
      status: false,
      message: "Internal Server Error",
    });
  }
};
