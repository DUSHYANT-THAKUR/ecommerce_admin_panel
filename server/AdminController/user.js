const mysqlcon = require("../Database/connection");

module.exports.viewUser = async (req, res) => {
  try {
    let { page, searchItem } = req.body;
    page = page ? Number(page) : 1;
    const limit = 5;
    const start = page * limit - limit;
    countSearchQuery = `SELECT COUNT(*) as total FROM tbl_user WHERE firstName LIKE ? OR lastName LIKE ? OR email LIKE ?`;
    dataSearchQuery = `SELECT *, DATE_FORMAT(createdDate, '%d %b %Y') AS createdDate FROM tbl_user WHERE firstName LIKE ? OR lastName LIKE ? OR email LIKE ? LIMIT ?, ?`;
    countDefaultQuery = `SELECT COUNT(*) as total FROM tbl_user`;
    dataDefualtQuery = `SELECT *, DATE_FORMAT(createdDate, '%d %b %Y') AS createdDate FROM tbl_user LIMIT ?, ?`;

    const countResult = await mysqlcon(
      searchItem ? countSearchQuery : countDefaultQuery,
      searchItem
        ? [`%${searchItem}%`, `%${searchItem}%`, `%${searchItem}%`]
        : []
    );
    const dataResult = await mysqlcon(
      searchItem ? dataSearchQuery : dataDefualtQuery,
      searchItem
        ? [
            `%${searchItem}%`,
            `%${searchItem}%`,
            `%${searchItem}%`,
            start,
            limit,
          ]
        : [start, limit]
    );
    const total = countResult[0]?.total || 0;
    const numOfPages = Math.ceil(total / limit);
    const startRange = start + 1;
    const endRange = start + dataResult.length;

    return res.status(200).send({
      message:
        total > 0
          ? `Showing ${startRange} to ${endRange} data from ${total}`
          : "NO DATA",
      Status: "success",
      currentPage: page,
      totalPage: numOfPages,
      result: dataResult,
    });
  } catch (err) {
    console.error("Error fetching users:", err);
    return res.status(500).json({
      status: false,
      message: "An error occurred while fetching user.",
    });
  }
};
module.exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) {
      return res.status(400).json({
        status: false,
        message: "User ID is required.",
      });
    }
    const sql = "DELETE FROM tbl_user WHERE id = ?";
    const result = await mysqlcon(sql, [id]);
    return res.status(200).send({
      message: "User deleted successfully.",
      result: result,
    });
  } catch (err) {
    console.error("Error deleting user:", err);
    return res.status(500).json({
      status: false,
      message: "An error occurred while deleting user.",
    });
  }
};
module.exports.viewUserById = async (req, res) => {
  try {
    const { id } = req.body;
    const sql =
      "SELECT *,DATE_FORMAT(createdDate, '%d %b %Y') AS createdDate FROM tbl_user WHERE id = ?";
    const result = await mysqlcon(sql, [id]);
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

// module.exports.editPublicKey = async (req, res) => {
//   try {
//     const { user_id,publicKey,test_publicKey } = req.body;
//     const sql = "UPDATE tbl_payout_public_key SET publicKey = ?, test_publicKey = ? WHERE user_id = ?";
//     await mysqlcon(sql, [publicKey, test_publicKey, user_id]);
//     return res.status(200).json({
//       message : "updated Successfully"
//     });
//   } catch (err) {
//     console.log(err);
//     return res.status(500).json({
//       message: "Internal Server Error",
//     });
//   }
// };