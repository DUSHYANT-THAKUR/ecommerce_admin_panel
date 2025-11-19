const mysqlcon = require("../Database/connection");

module.exports.countDetails = async (req, res) => {
  try {
    let sql = "select COUNT(*) AS Total from tbl_order_list";
    let result = await mysqlcon(sql);
    let sql1 =
      "select COUNT(*) AS Total from tbl_order_list where order_status=1";
    let result1 = await mysqlcon(sql1);
    let sql2 =
      "select COUNT(*) AS Total from tbl_order_list where order_status=3";
    let result2 = await mysqlcon(sql2);
    let sql3 = "select COUNT(*) AS Total from tbl_user";
    let result3 = await mysqlcon(sql3);
    let sql4 = "select COUNT(*) AS Total from  tbl_products";
    let result4 = await mysqlcon(sql4);
    return res.status(200).send({
      totalOrder: result,
      successOrder: result1,
      failedOrder: result2,
      totalUser: result3,
      totalProduct: result4,
    });
  } catch (err) {
    console.error("Error deleting user:", err);
    return res.status(500).json({
      status: false,
      message: "An error occurred while deleting user.",
    });
  }
};
module.exports.monthWiseData = async (req, res) => {
  try {
    const currentYear = new Date().getFullYear();
    const sql = `
      SELECT
        MONTH(creation_date) AS month,
        SUM(CASE WHEN order_status = 1 THEN 1 ELSE 0 END) AS success_count,
        SUM(CASE WHEN order_status = 0 THEN 1 ELSE 0 END) AS failed_count
      FROM tbl_order_list
      WHERE YEAR(creation_date) = ?
      GROUP BY MONTH(creation_date)
      ORDER BY MONTH(creation_date)
    `;
    const result = await mysqlcon(sql, [currentYear]);
    // Month map for label
    const monthMap = {
      1: "Jan",
      2: "Feb",
      3: "Mar",
      4: "Apr",
      5: "May",
      6: "Jun",
      7: "Jul",
      8: "Aug",
      9: "Sep",
      10: "Oct",
      11: "Nov",
      12: "Dec",
    };
    // Fill all 12 months with 0 where no data
    const finalData = Array.from({ length: 12 }, (_, i) => {
      const monthNum = i + 1;
      const match = result.find((r) => r.month === monthNum);
      return {
        month: monthMap[monthNum],
        success: match ? match.success_count : 0,
        failed: match ? match.failed_count : 0,
      };
    });
    return res.status(200).json({
      status: true,
      message: "Monthly success/failed count fetched",
      data: finalData,
    });
  } catch (err) {
    console.error("Error fetching monthly stats:", err);
    return res.status(500).json({
      status: false,
      message: "Internal server error",
    });
  }
};
