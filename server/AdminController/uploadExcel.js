const mysqlcon = require("../Database/connection");
const path = require("path");
const fs = require("fs");
const xlsx = require("xlsx");
module.exports.uploadExcel = async (req, res) => {
  try {
    function excelSerialToDate(serial) {
      const utc_days = Math.floor(serial - 25569);
      const utc_value = utc_days * 86400; // seconds
      const date_info = new Date(utc_value * 1000); // milliseconds
      return date_info;
    }
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    const filePath = path.join(
      __dirname,
      "../../uploads/excel",
      `${file.filename}`
    );
    try {
      await fs.promises.access(filePath, fs.constants.F_OK);
    } catch (err) {
      console.log(err);
      return res.status(404).json({ error: "File not found" });
    }
    const data = fs.readFileSync(filePath);
    const workbook = xlsx.read(data, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const jsonData = xlsx.utils.sheet_to_json(sheet);
    if (jsonData.length == 0) {
      return res.status(200).json({
        message: "No data found",
      });
    } else {
      //-------------------------------------Start code for category------------------------------------------
      const sqlForCategory = "SELECT category_name FROM tbl_categories";
      const resultToFetchCategory = await mysqlcon(sqlForCategory);
      const dbCategoryNames = resultToFetchCategory.map(
        (item) => item.category_name
      );
      const filteredData = jsonData.filter(
        (data) => !dbCategoryNames.includes(data.category_name)
      );
      if (filteredData.length > 0) {
        const categoryNames = filteredData.map((item) => {
          return {
            category_name: item.category_name,
            category_description: item.category_description
              ? item.category_description
              : "",
          };
        });
        const uniqueMap = new Map();
        categoryNames.forEach((item) => {
          if (!uniqueMap.has(item.category_name)) {
            uniqueMap.set(item.category_name, item);
          }
        });
        const uniqueCategoryNames = Array.from(uniqueMap.values());
        for (let i = 0; i < uniqueCategoryNames.length; i++) {
          let detailsForCategory = {
            category_image: "",
            category_name: uniqueCategoryNames[i].category_name,
            description: uniqueCategoryNames[i].category_description,
            created_date: new Date(),
            updated_date: new Date(),
          };
          let sqlForInsertCategory = "INSERT INTO	tbl_categories SET ?";
          let resultForInsertCategory = await mysqlcon(sqlForInsertCategory, [
            detailsForCategory,
          ]);
        }
      }
      //-------------------------------------End code for category------------------------------------------

      //-------------------------------------start code for sub-category------------------------------------------
      const sqlForSubCategory =
        "SELECT	id,subcategory_name FROM tbl_sub_categories";
      const resultToFetchSubCategory = await mysqlcon(sqlForSubCategory);
      const dbSubCategoryNames = resultToFetchSubCategory.map(
        (item) => item.subcategory_name
      );
      const filteredSubCategoryData = jsonData.filter(
        (data) => !dbSubCategoryNames.includes(data.subcategory_name)
      );
      if (filteredSubCategoryData.length > 0) {
        const subCategoryNames = filteredSubCategoryData.map((item) => {
          return {
            subcategory_name: item.subcategory_name,
            category_name: item.category_name,
          };
        });
        const uniqueMapForSubCategory = new Map();
        subCategoryNames.forEach((item) => {
          if (!uniqueMapForSubCategory.has(item.subcategory_name)) {
            uniqueMapForSubCategory.set(item.subcategory_name, item);
          }
        });

        const selectToFetchCategory =
          "SELECT category_id,category_name FROM tbl_categories";
        var resultForFetchCategory = await mysqlcon(selectToFetchCategory);

        const uniqueSubCategoryNames = Array.from(
          uniqueMapForSubCategory.values()
        );
        for (let i = 0; i < uniqueSubCategoryNames.length; i++) {
          const matchedCategory = resultForFetchCategory.find(
            (item) =>
              item.category_name === uniqueSubCategoryNames[i].category_name
          );
          let detailsForSubCategory = {
            image: "",
            category_id: matchedCategory ? matchedCategory.category_id : "",
            subcategory_name : uniqueSubCategoryNames[i].subcategory_name,
            created_date: new Date(),
            updated_date: new Date(),
          };
          let sqlForInsertSubCategory =
            "INSERT INTO tbl_sub_categories SET ?";
          let resultForInsertSubCategory = await mysqlcon(
            sqlForInsertSubCategory,
            [detailsForSubCategory]
          );
        }
      }
      //-------------------------------------End code for sub-category--------------------------------------------

      //-------------------------------------Start code for Product--------------------------------------------
      for (let i = 0; i < jsonData.length; i++) {
          const fetchAllCategory ="SELECT category_id,category_name FROM tbl_categories";
        const resultForFetchAllCategory = await mysqlcon(fetchAllCategory);
        const matchedCategory =await resultForFetchAllCategory.find(
          (item) => item.category_name === jsonData[i].category_name
        );
     const sqlForFetchSubCategory = "SELECT	id,subcategory_name FROM tbl_sub_categories";
      const resultForFetchAllSubCategory = await mysqlcon(sqlForFetchSubCategory);
        const matchedSubCategory =await resultForFetchAllSubCategory.find(
          (item) => item.subcategory_name === jsonData[i].subcategory_name
        );

//------------------start product image upload---------------------------------------------
let imageName = '';
if (jsonData[i].image && jsonData[i].image.trim() !== '') {
  const originalImagePath = jsonData[i].image; // path from Excel
  const baseImageName = path.basename(originalImagePath).replace(/\s+/g, '_');
  imageName = Date.now() + '-' + baseImageName;
  const imageTargetPath = path.join(__dirname, "../../uploads", imageName);
  if (fs.existsSync(originalImagePath)) {
    try {
      fs.copyFileSync(originalImagePath, imageTargetPath);
      console.log(`✅ Copied image: ${imageName}`);
    } catch (err) {
      console.error(`❌ Failed to copy image: ${imageName}`, err.message);
    }
  } else {
    console.warn(`⚠️  Image file not found at path: ${originalImagePath}`);
  }
}

let optionalImage = '';
if (jsonData[i].optional_image && jsonData[i].optional_image.trim() !== '') {
  const originalOptionalImagePath = jsonData[i].optional_image; // path from Excel
  const baseOptionalImageName = path.basename(originalOptionalImagePath).replace(/\s+/g, '_');
  optionalImage = Date.now() + '-' + baseOptionalImageName;
  const optionalImageTargetPath = path.join(__dirname, "../../uploads", optionalImage);
  if (fs.existsSync(originalOptionalImagePath)) {
    try {
      fs.copyFileSync(originalOptionalImagePath, optionalImageTargetPath);
      console.log(`✅ Copied image: ${optionalImage}`);
    } catch (err) {
      console.error(`❌ Failed to copy image: ${optionalImage}`, err.message);
    }
  } else {
    console.warn(`⚠️  Image file not found at path: ${originalOptionalImagePath}`);
  }
}

//------------------start product image upload---------------------------------------------

     if(jsonData[i].product_type=='configuration') {
       const sizeWithPrice = jsonData[i].price;
       const pricesArray = [];
       const discountArray = [];
       const finalRateArray = [];
       const sizeArray = [];
       if(sizeWithPrice) {
        const sizeData = sizeWithPrice.split(",");
        for(let i = 0;i<sizeData.length;i++){
         const allSizes = sizeData[i].split("-")
         const sizeValue = allSizes[0];
         const priceValue = allSizes[1];

        let discountPercentage = jsonData[i].discount_percentage ? jsonData[i].discount_percentage : 0;
        let discountAmount = (parseInt(priceValue) * parseInt(discountPercentage)) / 100;
        const finalAmount = priceValue - discountAmount;
        const calculatedPrice = {attribute : sizeValue,price:priceValue};
        const calculatedDiscount = {attribute : sizeValue,discountAmount};
        const calculatedFinalRate = {attribute : sizeValue,finalRate:finalAmount};
        pricesArray.push(calculatedPrice);
        discountArray.push(calculatedDiscount);
        finalRateArray.push(calculatedFinalRate);
        sizeArray.push(sizeValue);
        }
       }
       if(jsonData[i].attribute_type) {
        const sqlForCheckExistingAttribute = "SELECT attributes_name FROM tbl_attributes WHERE attributes_name = ?"
        const resultForExistingAttribute = await mysqlcon(sqlForCheckExistingAttribute,[jsonData[i].attribute_type])
        if(resultForExistingAttribute.length>0){
          const updateAttributeSql = "UPDATE tbl_attributes SET attribute_values = ? WHERE attributes_name = ?"
          const resultForInsertAttribute = await mysqlcon(updateAttributeSql,[JSON.stringify(sizeArray),jsonData[i].attribute_type])
        } else {
          const detailForAttribute = {
            attributes_name:jsonData[i].attribute_type,
            attribute_values:JSON.stringify(sizeArray),
            status:1,
            created_on:new Date(),
            updated_on:new Date()
          }
          const insertAttributeSql = "INSERT INTO tbl_attributes SET ?"
          const resultForInsertAttribute = await mysqlcon(insertAttributeSql,[detailForAttribute])
        }
       }
        const detailsForProduct = {
          product_name: jsonData[i].product_name,
          product_type: jsonData[i].product_type,
          quantity: jsonData[i].quantity,
          category_id: matchedCategory ? matchedCategory.category_id : "",
          subcategory_id: matchedSubCategory ? matchedSubCategory.id : "",
          rating: jsonData[i].rating,
          reviews: jsonData[i].reviews,
          price: JSON.stringify(pricesArray),
          discount_percentage: jsonData[i].discount_percentage ? jsonData[i].discount_percentage : 0,
          discount_amount: JSON.stringify(discountArray),
          final_rate: JSON.stringify(finalRateArray),
          description: jsonData[i].description,
          created_date: excelSerialToDate(jsonData[i].created_date),
          updated_date: excelSerialToDate(jsonData[i].created_date),
          image: imageName,
          optionalImage:optionalImage,
          // name : jsonData[i].name,
          product_attribute : jsonData[i].attribute_type,
        };
        const sqlForInsertProduct = "INSERT INTO tbl_products SET ?";
      const resultForInsertProduct = await mysqlcon(sqlForInsertProduct, [
        detailsForProduct,
      ]);
       console.log(detailsForProduct)
     } else if(jsonData[i].product_type == 'simple') {
        // calculate price,discount,final rate
        let price = jsonData[i].price;
        let discountPercentage = jsonData[i].discount_percentage
          ? jsonData[i].discount_percentage
          : 0;
        let discountAmount =
          (parseInt(price) * parseInt(discountPercentage)) / 100;
        const finalAmount = price - discountAmount;
        // end calculation
        let changedPrice = [{ attribute: "", price: price }];
        let changedDiscountAmount = [
          { attribute: "", discountAmount: discountAmount },
        ];
        let changedFinalRate = [{ attribute: "", finalAmount: finalAmount }];
        const detailsForProduct = {
          product_name: jsonData[i].product_name,
          product_type: jsonData[i].product_type,
          quantity: jsonData[i].quantity,
          category_id: matchedCategory ? matchedCategory.category_id : "",
          subcategory_id: matchedSubCategory ? matchedSubCategory.id : "",
          rating: jsonData[i].rating,
          reviews: jsonData[i].reviews,
          price: JSON.stringify(changedPrice),
          discount_percentage: discountPercentage,
          discount_amount: JSON.stringify(changedDiscountAmount),
          final_rate: JSON.stringify(changedFinalRate),
          description: jsonData[i].description,
          created_date: excelSerialToDate(jsonData[i].created_date),
          updated_date: excelSerialToDate(jsonData[i].created_date),
          image: imageName,
          optionalImage:optionalImage,
          // name : jsonData[i].name,
          learnings : jsonData[i].learnings,
          requirements : jsonData[i].requirements
        };
        const sqlForInsertProduct = "INSERT INTO tbl_products SET ?";
      const resultForInsertProduct = await mysqlcon(sqlForInsertProduct, [
        detailsForProduct,
      ]);
      console.log(detailsForProduct)
     }
      }
      return res.status(200).json({
        message: "inserted Successfully",
      });
      //-------------------------------------End code for Product--------------------------------------------
    }
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};















// module.exports.uploadExcel = async (req, res) => {
//   try {
//     function excelSerialToDate(serial) {
//       const utc_days = Math.floor(serial - 25569);
//       const utc_value = utc_days * 86400; // seconds
//       const date_info = new Date(utc_value * 1000); // milliseconds
//       return date_info;
//     }
//     const file = req.file;
//     if (!file) {
//       return res.status(400).json({ error: "No file uploaded" });
//     }
//     const filePath = path.join(
//       __dirname,
//       "../uploads/excel",
//       `${file.filename}`
//     );
//     try {
//       await fs.promises.access(filePath, fs.constants.F_OK);
//     } catch (err) {
//       console.log(err);
//       return res.status(404).json({ error: "File not found" });
//     }
//     const data = fs.readFileSync(filePath);
//     const workbook = xlsx.read(data, { type: "buffer" });
//     const sheetName = workbook.SheetNames[0];
//     const sheet = workbook.Sheets[sheetName];
//     const jsonData = xlsx.utils.sheet_to_json(sheet);
//     if (jsonData.length == 0) {
//       return res.status(200).json({
//         message: "No data found",
//       });
//     } else {
//       //-------------------------------------Start code for category------------------------------------------
//       const sqlForCategory = "SELECT category_name FROM skin_tbl_categories";
//       const resultToFetchCategory = await mysqlcon(sqlForCategory);
//       const dbCategoryNames = resultToFetchCategory.map(
//         (item) => item.category_name
//       );
//       const filteredData = jsonData.filter(
//         (data) => !dbCategoryNames.includes(data.category_name)
//       );
//       if (filteredData.length > 0) {
//         const categoryNames = filteredData.map((item) => {
//           return {
//             category_name: item.category_name,
//             category_description: item.category_description
//               ? item.category_description
//               : "",
//           };
//         });
//         const uniqueMap = new Map();
//         categoryNames.forEach((item) => {
//           if (!uniqueMap.has(item.category_name)) {
//             uniqueMap.set(item.category_name, item);
//           }
//         });
//         const uniqueCategoryNames = Array.from(uniqueMap.values());
//         for (let i = 0; i < uniqueCategoryNames.length; i++) {
//           let detailsForCategory = {
//             category_image: "",
//             category_name: uniqueCategoryNames[i].category_name,
//             description: uniqueCategoryNames[i].category_description,
//             created_date: new Date(),
//             updated_date: new Date(),
//           };
//           let sqlForInsertCategory = "INSERT INTO	skin_tbl_categories SET ?";
//           let resultForInsertCategory = await mysqlcon(sqlForInsertCategory, [
//             detailsForCategory,
//           ]);
//         }
//       }
//       //-------------------------------------End code for category------------------------------------------

//       //-------------------------------------start code for sub-category------------------------------------------
//       const sqlForSubCategory =
//         "SELECT	id,subcategory_name FROM skin_tbl_sub_categories";
//       const resultToFetchSubCategory = await mysqlcon(sqlForSubCategory);
//       const dbSubCategoryNames = resultToFetchSubCategory.map(
//         (item) => item.subcategory_name
//       );
//       const filteredSubCategoryData = jsonData.filter(
//         (data) => !dbSubCategoryNames.includes(data.subcategory_name)
//       );
//       if (filteredSubCategoryData.length > 0) {
//         const subCategoryNames = filteredSubCategoryData.map((item) => {
//           return {
//             subcategory_name: item.subcategory_name,
//             category_name: item.category_name,
//           };
//         });
//         const uniqueMapForSubCategory = new Map();
//         subCategoryNames.forEach((item) => {
//           if (!uniqueMapForSubCategory.has(item.subcategory_name)) {
//             uniqueMapForSubCategory.set(item.subcategory_name, item);
//           }
//         });

//         const selectToFetchCategory =
//           "SELECT category_id,category_name FROM skin_tbl_categories";
//         var resultForFetchCategory = await mysqlcon(selectToFetchCategory);

//         const uniqueSubCategoryNames = Array.from(
//           uniqueMapForSubCategory.values()
//         );
//         for (let i = 0; i < uniqueSubCategoryNames.length; i++) {
//           const matchedCategory = resultForFetchCategory.find(
//             (item) =>
//               item.category_name === uniqueSubCategoryNames[i].category_name
//           );
//           let detailsForSubCategory = {
//             image: "",
//             category_id: matchedCategory ? matchedCategory.category_id : "",
//             subcategory_name : uniqueSubCategoryNames[i].subcategory_name,
//             created_date: new Date(),
//             updated_date: new Date(),
//           };
//           let sqlForInsertSubCategory =
//             "INSERT INTO skin_tbl_sub_categories SET ?";
//           let resultForInsertSubCategory = await mysqlcon(
//             sqlForInsertSubCategory,
//             [detailsForSubCategory]
//           );
//         }
//       }
//       //-------------------------------------End code for sub-category--------------------------------------------

//       //-------------------------------------Start code for Product--------------------------------------------
//       for (let i = 0; i < jsonData.length; i++) {
//         const fetchAllCategory ="SELECT category_id,category_name FROM skin_tbl_categories";
//         const resultForFetchAllCategory = await mysqlcon(fetchAllCategory);
//         const matchedCategory =await resultForFetchAllCategory.find(
//           (item) => item.category_name === jsonData[i].category_name
//         );
//      const sqlForFetchSubCategory = "SELECT	id,subcategory_name FROM skin_tbl_sub_categories";
//       const resultForFetchAllSubCategory = await mysqlcon(sqlForFetchSubCategory);
//         const matchedSubCategory =await resultForFetchAllSubCategory.find(
//           (item) => item.subcategory_name === jsonData[i].subcategory_name
//         );
//         // calculate price,discount,final rate
//         let price = jsonData[i].price;
//         let discountPercentage = jsonData[i].discount_percentage
//           ? jsonData[i].discount_percentage
//           : 0;
//         let discountAmount =
//           (parseInt(price) * parseInt(discountPercentage)) / 100;
//         const finalAmount = price - discountAmount;
//         // end calculation
//         let changedPrice = [{ attribute: "", price: price }];
//         let changedDiscountAmount = [
//           { attribute: "", discountAmount: discountAmount },
//         ];
//         let changedFinalRate = [{ attribute: "", finalAmount: finalAmount }];
//         const detailsForProduct = {
//           product_name: jsonData[i].product_name,
//           product_type: jsonData[i].product_type,
//           quantity: jsonData[i].quantity,
//           category_id: matchedCategory ? matchedCategory.category_id : "",
//           subcategory_id: matchedSubCategory ? matchedSubCategory.id : "",
//           rating: jsonData[i].rating,
//           reviews: jsonData[i].reviews,
//           price: JSON.stringify(changedPrice),
//           discount_percentage: discountPercentage,
//           discount_amount: JSON.stringify(changedDiscountAmount),
//           final_rate: JSON.stringify(changedFinalRate),
//           description: jsonData[i].description,
//           created_date: excelSerialToDate(jsonData[i].created_date),
//           updated_date: excelSerialToDate(jsonData[i].created_date),
//           image: jsonData[i].image,
//         };
//         const sqlForInsertProduct = "INSERT INTO skin_tbl_products SET ?";
//       const resultForInsertProduct = await mysqlcon(sqlForInsertProduct, [
//         detailsForProduct,
//       ]);
//       }
//       return res.status(200).json({
//         message: "inserted Successfully",
//       });
//       //-------------------------------------End code for Product--------------------------------------------
//     }
//   } catch (err) {
//     console.log(err);
//     return res.status(500).json({
//       message: "Internal Server Error",
//     });
//   }
// };