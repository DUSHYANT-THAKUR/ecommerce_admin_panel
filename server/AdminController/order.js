const mysqlcon = require("../Database/connection");

module.exports.deleteOrder = async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) {
      return res.status(400).json({
        status: false,
        message: "User ID is required.",
      });
    }
    const sql = "DELETE FROM tbl_order_list WHERE id = ?";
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

module.exports.order = async (req, res) => {
  try {
    let { page, searchItem } = req.body;
    page = page ? Number(page) : 1;
    const limit = 5;
    const start = (page - 1) * limit;

    let orderIdQuery, countQuery, orderIdParams = [], countParams = [];

    if (searchItem) {
      const likeSearch = `%${searchItem}%`;

      orderIdQuery = `
        SELECT DISTINCT order_id, purchase_date 
        FROM tbl_purchase_item 
        WHERE order_id LIKE ? 
        ORDER BY purchase_date DESC 
        LIMIT ?, ?
      `;
      countQuery = `
        SELECT COUNT(DISTINCT order_id) as total 
        FROM tbl_purchase_item 
        WHERE order_id LIKE ?
      `;

      orderIdParams = [likeSearch, start, limit];
      countParams = [likeSearch];
    } else {
      orderIdQuery = `
        SELECT DISTINCT order_id, purchase_date 
        FROM tbl_purchase_item 
        ORDER BY purchase_date DESC 
        LIMIT ?, ?
      `;
      countQuery = `
        SELECT COUNT(DISTINCT order_id) as total 
        FROM tbl_purchase_item
      `;

      orderIdParams = [start, limit];
    }

    // Fetch paginated order IDs
    const orderIdsResult = await mysqlcon(orderIdQuery, orderIdParams);
    const countResult = await mysqlcon(countQuery, countParams);
    const total = countResult[0]?.total || 0;
    const numOfPages = Math.ceil(total / limit);

    const groupedOrders = [];

    for (const order of orderIdsResult) {
      // Fetch purchased items
      const itemsQuery = `
        SELECT 
          pi.product_id,
          p.product_name,
          p.image,
          p.final_rate,
          p.description,
          pi.quantity
        FROM tbl_purchase_item pi
        INNER JOIN tbl_products p ON pi.product_id = p.product_id
        WHERE pi.order_id = ?
      `;
      const items = await mysqlcon(itemsQuery, [order.order_id]);

      // Fetch transaction details
      const transactionQuery = `
        SELECT * FROM tbl_transactions WHERE order_id = ?
      `;
      const transactions = await mysqlcon(transactionQuery, [order.order_id]);

      // Fetch billing details
      const billingQuery = `
        SELECT * FROM tbl_billing_details WHERE order_id = ?
      `;
      const billing = await mysqlcon(billingQuery, [order.order_id]);

      groupedOrders.push({
        order_id: order.order_id,
        purchase_date: order.purchase_date,
        items,
        transactions,
        billing: billing[0] || null // Assuming one billing record per order
      });
    }

    const startRange = start + 1;
    const endRange = start + groupedOrders.length;

    return res.status(200).json({
      message: total > 0
        ? `Showing ${startRange} to ${endRange} data from ${total}`
        : "No order history found",
      status: "success",
      currentPage: page,
      totalPage: numOfPages,
      orderHistory: groupedOrders
    });

  } catch (error) {
    console.error("Error fetching order history:", error);
    return res.status(500).json({
      message: 'An error occurred while fetching order history.'
    });
  }
};

module.exports.viewOrderById = async (req, res) => {
  try {
    const { order_id } = req.body;

    if (!order_id) {
      return res.status(400).json({
        message: 'order_id is required',
        status: 'error',
      });
    }

    // Fetch purchased items
    const itemsQuery = `
      SELECT 
        pi.product_id,
        p.product_name,
        p.image,
        p.final_rate,
        p.description,
        pi.quantity
      FROM tbl_purchase_item pi
      INNER JOIN tbl_products p ON pi.product_id = p.product_id
      WHERE pi.order_id = ?
    `;
    const items = await mysqlcon(itemsQuery, [order_id]);

    // Fetch transaction details
    const transactionQuery = `
      SELECT * FROM tbl_transactions WHERE order_id = ?
    `;
    const transactions = await mysqlcon(transactionQuery, [order_id]);

    // Fetch billing details
    const billingQuery = `
      SELECT * FROM tbl_billing_details WHERE order_id = ?
    `;
    const billing = await mysqlcon(billingQuery, [order_id]);

    if (!items.length) {
      return res.status(404).json({
        message: 'No order found for the provided order_id',
        status: 'error',
      });
    }

    return res.status(200).json({
      message: 'Order details fetched successfully',
      status: 'success',
      order: {
        order_id,
        items,
        transactions,
        billing: billing[0] || null,
      },
    });

  } catch (error) {
    console.error("Error fetching order by ID:", error);
    return res.status(500).json({
      message: 'An error occurred while fetching the order details.',
      status: 'error',
    });
  }
};




