const mysqlcon = require("../Database/connection");

module.exports.add_products = async function (req, res) {
  const data = req.body;
  if (!req.files || !req.files["image"]) {
    return res.status(400).json({
      status: false,
      message: "At least one image is required.",
    });
  }
  const fileName = req.files["image"][0].filename;
  const optionalFileName = req.files["optionalImage"]
    ? req.files["optionalImage"][0].filename
    : null;
  const now = new Date();
  const timestamp = now.toISOString().slice(0, 19).replace("T", " ");
  const product = {
    product_name: data.product_name,
    product_type: data.product_type,
    quantity: data.quantity,
    price: data.price,
    description: data.description,
    category_id: data.category_id,
    subcategory_id: data.subcategory_id,
    discount_percentage: data.discount_percentage || 0,
    discount_amount: data.discount_amount,
    final_rate: data.final_rate,
    image: fileName,
    optionalImage: optionalFileName, // Add this column in DB if not already
    created_date: timestamp,
    updated_date: timestamp,
  };
  try {
    const insertProductQuery = "INSERT INTO tbl_products SET ?";
    const result = await mysqlcon(insertProductQuery, [product]);
    if (!result || !result.insertId) {
      return res.status(500).json({
        status: false,
        message: "Failed to create product.",
      });
    }
    return res.status(200).json({
      status: true,
      message: "Product created successfully with optional image.",
    });
  } catch (err) {
    console.error("Error creating product:", err);
    return res.status(500).json({
      status: false,
      message: "An error occurred while creating the product.",
    });
  }
};
module.exports.viewProduct = async (req, res) => {
  try {
    let data = req.body;
    if (!data || data == " ") {
      return res.status(400).json({ message: "Product ID is required" });
    }
    const productSql = `SELECT * FROM tbl_products WHERE product_id =?`;
    const products = await mysqlcon(productSql, [data.product_id]);
    let sql =
      "select category_name from tbl_categories where category_id =?";
    let result = await mysqlcon(sql, [products[0].category_id]);
    let sql2 =
      "select subcategory_name from tbl_sub_categories where id =?";
    let result2 = await mysqlcon(sql2, [products[0].subcategory_id]);
    if (!products || products.length === 0) {
      return res.status(404).json({ message: "No products found" });
    }
    return res.status(200).json({
      message: "Products fetched successfully",
      result: products,
      result1: result,
      result2: result2,
    });
  } catch (err) {
    console.error("Error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
module.exports.fetchSubCategory = async function (req, res) {
  try {
    let data = req.body;
    const sqlForFetchSql =
      "SELECT * FROM tbl_sub_categories where category_id=? ";
    const result = await mysqlcon(sqlForFetchSql, [data.category_id]);
    return res.status(200).json({
      result,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
module.exports.get_all_products = async function (req, res) {
  try {
    let { page, searchItem } = req.body;
    page = page ? Number(page) : 1;
    let limit = 5;
    let start = page * limit - limit;

    // Count queries
    const countQuery = "SELECT COUNT(*) AS Total FROM tbl_products";
    const countSearchQuery =
      "SELECT COUNT(*) AS Total FROM tbl_products WHERE product_name LIKE ?";

    const countResult = await mysqlcon(
      searchItem ? countSearchQuery : countQuery,
      searchItem ? [`%${searchItem}%`] : ""
    );
    const total = countResult[0].Total;
    const totalPages = Math.ceil(total / limit);

    // Fetch queries
    const fetchQuery = "SELECT * FROM tbl_products ORDER BY product_id DESC LIMIT ?, ?";
    const fetchSearchQuery =
      "SELECT * FROM tbl_products WHERE product_name LIKE ? ORDER BY product_id DESC LIMIT ?, ?";

    const products = await mysqlcon(
      searchItem ? fetchSearchQuery : fetchQuery,
      searchItem ? [`%${searchItem}%`, start, limit] : [start, limit]
    );

    if (!products || products.length === 0) {
      return res.status(200).json({
        status: false,
        message: "No products found.",
        data:[]
      });
    }

    // Fetch categories and map them
    const categoryQuery = "SELECT * FROM tbl_categories";
    const categories = await mysqlcon(categoryQuery);
    const categoryMap = {};
    categories.forEach((cat) => {
      categoryMap[cat.category_id] = cat.category_name;
    });

    // Format products with category names
    const formattedProducts = products.map((product) => {
      const categoryIds = product.category_id
        ? product.category_id.split(",")
        : [];
      const categoryNames = categoryIds
        .map((id) => categoryMap[id.trim()])
        .filter(Boolean);
      return {
        product_id: product.product_id,
        product_name: product.product_name,
        quantity: product.quantity,
        final_rate: product.final_rate,
        price: product.price,
        created_at: product.created_date,
        product_type: product.product_type,
        image: product.image,
        categories: categoryNames.join(", "),
      };
    });

    let startRange = start + 1;
    let endRange = start + formattedProducts.length;

    return res.status(200).json({
      status: true,
      message:
        total > 0
          ? `Showing ${startRange} to ${endRange} data from ${total}`
          : "NO DATA",
      currentPage: page,
      totalPage: totalPages,
      data: formattedProducts,
    });
  } catch (err) {
    console.error("Error fetching products:", err);
    return res.status(500).json({
      status: false,
      message: "An error occurred while fetching products.",
    });
  }
};
module.exports.viewProductById = async (req, res) => {
  try {
    const { id } = req.body;
    const sql = `
  SELECT 
    tbl_products.*, 
    DATE_FORMAT(tbl_products.created_date, '%d %b %Y') AS created_date,
    tbl_categories.category_name,
    tbl_sub_categories.subcategory_name
  FROM tbl_products
  INNER JOIN tbl_categories 
    ON tbl_products.category_id = tbl_categories.category_id 
  INNER JOIN tbl_sub_categories 
    ON tbl_products.subcategory_id = tbl_sub_categories.id
  WHERE tbl_products.product_id = ?
`;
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

module.exports.updateProduct = async (req, res) => {
  try {
    const { product_id } = req.body;
    const {
      product_name,
      quantity,
      category_id,
      subcategory_id,
      description,
      price,
      discount_percentage,
      discount_amount,
      final_rate,
    } = req.body;
    let details = "";
    if (!req.file) {
      details = {
        product_name,
        quantity,
        category_id,
        subcategory_id,
        description,
        price,
        discount_percentage,
        discount_amount,
        final_rate,
        updated_date: new Date(),
      };
    } else {
      const fileName = req.file.filename;
      details = {
        product_name,
        quantity,
        category_id,
        subcategory_id,
        description,
        price,
        discount_percentage,
        discount_amount,
        final_rate,
        image: fileName,
        updated_date: new Date(),
      };
    }
    const sqlForUpdate = "UPDATE tbl_products SET ? WHERE product_id = ?";
    const result = await mysqlcon(sqlForUpdate, [details, product_id]);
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

module.exports.deleteProduct = async (req, res) => {
  try {
    const { product_id } = req.body;
    const deleteSql = "DELETE FROM tbl_products WHERE product_id = ?";
    const result = await mysqlcon(deleteSql, [product_id]);
    return res.status(200).json({
      message: "deleted Successfully",
    });
  } catch (err) {
    console.log(err);
    return res.status(200).json({
      message: "Internal Server Error",
    });
  }
};

// Attribute functionality api
module.exports.fetchAllAttributes = async (req, res) => {
  try {
    const Sql = "SELECT attributes_name,attribute_values FROM tbl_attributes";
    const result = await mysqlcon(Sql);
    return res.status(200).json({
     result
    });
  } catch (err) {
    console.log(err);
    return res.status(200).json({
      message: "Internal Server Error",
    });
  }
};
module.exports.setAttribute = async (req,res) => {
  try {
 const {product_id,product_attribute,discount_percentage,price,discount_amount,final_rate} = req.body;
 const details = {
  product_attribute,
  price,
  discount_percentage,
  discount_amount,
  final_rate
 }
 const sql = "UPDATE tbl_products SET ? WHERE product_id = ?"
 const result = await mysqlcon(sql,[details,product_id])
 return res.status(200).json(
  {
    message : "updated Successfully"
  }
 )
  } catch (err) {
    console.log(err);
    return res.status(500).json(
      {
        message : "Internal Server Error"
      }
    )
  }
}