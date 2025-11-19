import React, { useEffect, useState } from "react";
import { Modal, Button, Spinner, Badge } from "react-bootstrap";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import baseUrl from "../../BaseUrl/baseUrl";
import "../../css/Category.css";
import {
  FaReceipt,
  FaStar,
  FaCalendarAlt,
  FaCheckCircle,
} from "react-icons/fa";

const ViewProductModal = ({ show, onClose, id }) => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [productType, setProductType] = useState("");
  const [selectedSize, setSelectedSize] = useState(null);
  const [discountPercentage, setDiscountPercentage] = useState(0);
    const auth = sessionStorage.getItem('token');

  const calculateDiscount = (original, final) => {
    if (!final || final >= original) return 0;
    return Math.round(((original - final) / original) * 100);
  };

  const fetchSubCategory = async () => {
    setLoading(true);
    try {
      const config = {
        headers : {
          'Content-Type':'application/json',
          Authorization: `Bearer ${auth}`,
        }
      }
      const response = await axios.post(`${baseUrl}/viewProductById`, { id },config);
      if (response.data && response.data.result.length > 0) {
        const product = response.data.result[0];
          if (typeof product.price === "string") {
            product.price = JSON.parse(product.price);
          }
          if (typeof product.final_rate === "string") {
            product.final_rate = JSON.parse(product.final_rate);
          }
          setDiscountPercentage(response.data.result[0].discount_percentage);
          setProductType(response.data.result[0].product_type) 
          setData(product);
          if (Array.isArray(product.price) && product.price.length > 0) {
            const defaultSize = product.price[0];
            const matchedFinal = product.final_rate?.find(
              (rate) => rate.attribute === defaultSize.attribute
            );
            const finalPrice = matchedFinal?.finalRate ?? defaultSize.price;
            setSelectedSize({
              attribute: defaultSize.attribute,
              price: defaultSize.price,
              finalPrice: finalPrice,
            });
          }
        
      } else {
        setData(null);
      }
    } catch (error) {
      console.error("Failed to fetch product:", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (id) {
      fetchSubCategory();
    }
  }, [id]);

  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      size="lg"
      className="view-product-modal"
    >
      <Modal.Header closeButton>
        <Modal.Title>
          <FaReceipt className="me-2 text-primary" />
          Product Details
        </Modal.Title>
      </Modal.Header>
        <Modal.Body>
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
            </div>
          ) : data ? (
            <div className="container">
              <div className="row align-items-center mb-4">
                <div className="col-md-6 text-center mb-3">
                  <img
                    src={
                      data.image
                        ? `${baseUrl}/uploads/${data.image}`
                        : "https://via.placeholder.com/250x250"
                    }
                    alt={data.product_name}
                    className="img-fluid rounded shadow"
                    style={{ maxHeight: "320px", objectFit: "contain" }}
                  />
                </div>
                <div className="col-md-6">
                  <h4 className="fw-bold">{data.product_name}</h4>
                  <p className="text-muted mb-1">
                    {data.category_name} &nbsp;|&nbsp; {data.subcategory_name}
                  </p>

                  {/* Size Buttons */}
                  {Array.isArray(data.price) ? (
                    <div>
                     {productType!='simple' ? <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
                      <strong className="me-2">Select Size:</strong>:
                        {data.price.map((item, idx) => {
                          const matchedFinal = data.final_rate?.find(
                            (rate) => rate.attribute === item.attribute
                          );
                          const finalPrice =
                            matchedFinal?.finalRate ?? item.price;
                          return (
                            <Button
                              key={idx}
                              variant={
                                selectedSize?.attribute === item.attribute
                                  ? "primary"
                                  : "outline-primary"
                              }
                              size="sm"
                              className="rounded-pill"
                              onClick={() => {
                                const discount = calculateDiscount(
                                  item.price,
                                  matchedFinal?.finalRate
                                );

                                setSelectedSize({
                                  attribute: item.attribute,
                                  price: item.price,
                                  finalPrice: finalPrice,
                                });
                                setDiscountPercentage(data.discount_percentage);
                              }}
                            >
                              {item.attribute}
                            </Button>
                          );
                        })}
                      </div> : ""}

                      {/* Final Price + Discount */}
                      {selectedSize && (
                        <h5 className="mt-2 mb-2">
                          <span className="text-success fw-bold h4">
                            ₹{selectedSize.finalPrice}
                          </span>
                          {discountPercentage > 0 && (
                            <>
                              <del className="text-muted ms-3 h6">
                                ₹{selectedSize.price}.00
                              </del>
                              <Badge bg="danger" className="ms-2">
                                {discountPercentage}% OFF
                              </Badge>
                            </>
                          )}
                        </h5>
                      )}
                    </div>
                  ) : (
                    <h5 className="mt-2 mb-2 text-muted">
                      Size/price not available
                    </h5>
                  )}

                  {/* Rating and stock */}
                  <div className="mt-3">
                    <Badge bg="info" className="me-2">
                      <FaStar className="me-1" /> {data.rating || 0}/5
                    </Badge>
                    <Badge bg={data.quantity > 0 ? "success" : "danger"}>
                      {data.quantity > 0
                        ? `${data.quantity} in stock`
                        : "Out of Stock"}
                    </Badge>
                    {data.quantity > 0 && data.quantity <= 10 && (
                      <Badge bg="warning" text="dark" className="ms-2">
                        Hurry! Only {data.quantity} left
                      </Badge>
                    )}
                  </div>

                  {/* Release date */}
                  <div className="mt-3">
                    <p>
                      <FaCalendarAlt className="me-2 text-primary" />
                      <strong>Release Date:</strong>{" "}
                      {data.created_date}
                    </p>
                  </div>

                  <p className="mt-2 text-success">
                    <FaCheckCircle className="me-2" />
                    Free delivery on orders over ₹500
                  </p>
                </div>
              </div>
              <hr />

              {/* Description */}
              <div>
                <h5 className="fw-semibold mb-2">Description</h5>
                <p
                  className="text-muted"
                  dangerouslySetInnerHTML={{ __html: data.description }}
                />
              </div>
            </div>
          ) : (
            <p className="text-danger text-center py-3">
              Product details not found.
            </p>
          )}
        </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ViewProductModal;





// import React, { useEffect, useState } from "react";
// import { Modal, Button, Spinner, Badge } from "react-bootstrap";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";
// import baseUrl from "../../BaseUrl/baseUrl";
// import "../../css/Category.css";
// import {
//   FaReceipt,
//   FaStar,
//   FaCalendarAlt,
//   FaCheckCircle,
// } from "react-icons/fa";

// const ViewProductModal = ({ show, onClose, id }) => {
//   const navigate = useNavigate();
//   const [data, setData] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [productType, setProductType] = useState("");
//   const [selectedSize, setSelectedSize] = useState(null);
//   const [discountPercentage, setDiscountPercentage] = useState(0);
//     const auth = sessionStorage.getItem('token');

//   const calculateDiscount = (original, final) => {
//     if (!final || final >= original) return 0;
//     return Math.round(((original - final) / original) * 100);
//   };

//   const fetchSubCategory = async () => {
//     setLoading(true);
//     try {
//       const config = {
//         headers : {
//           'Content-Type':'application/json',
//           Authorization: `Bearer ${auth}`,
//         }
//       }
//       const response = await axios.post(`${baseUrl}/viewProductById`, { id },config);
//       if (response.data && response.data.result.length > 0) {
//         const product = response.data.result[0];
//         setProductType(product.product_type);
//         if (product.product_type == "configuration") {
//           console.log("product type is available here", productType);
//           if (typeof product.price === "string") {
//             product.price = JSON.parse(product.price);
//           }
//           if (typeof product.final_rate === "string") {
//             product.final_rate = JSON.parse(product.final_rate);
//           }
//           setDiscountPercentage(response.data.result[0].discount_percentage);
//           setData(product);
//           // Set default selected size
//           if (Array.isArray(product.price) && product.price.length > 0) {
//             const defaultSize = product.price[0];
//             const matchedFinal = product.final_rate?.find(
//               (rate) => rate.attribute === defaultSize.attribute
//             );
//             const finalPrice = matchedFinal?.finalRate ?? defaultSize.price;

//             const discount = calculateDiscount(
//               defaultSize.price,
//               matchedFinal?.finalRate
//             );

//             setSelectedSize({
//               attribute: defaultSize.attribute,
//               price: defaultSize.price,
//               finalPrice: finalPrice,
//             });
//           }
//         } else {
//           setData(product);
//         }
//       } else {
//         setData(null);
//       }
//     } catch (error) {
//       console.error("Failed to fetch product:", error);
//     } finally {
//       setLoading(false);
//     }
//   };
//   useEffect(() => {
//     if (id) {
//       fetchSubCategory();
//     }
//   }, [id]);

//   return (
//     <Modal
//       show={show}
//       onHide={onClose}
//       centered
//       size="lg"
//       className="view-product-modal"
//     >
//       <Modal.Header closeButton>
//         <Modal.Title>
//           <FaReceipt className="me-2 text-primary" />
//           Product Details
//         </Modal.Title>
//       </Modal.Header>
//       {productType == "configuration" && (
//         <Modal.Body>
//           {loading ? (
//             <div className="text-center py-5">
//               <Spinner animation="border" variant="primary" />
//             </div>
//           ) : data ? (
//             <div className="container">
//               <div className="row align-items-center mb-4">
//                 <div className="col-md-6 text-center mb-3">
//                   <img
//                     src={
//                       data.image
//                         ? `${baseUrl}/uploads/${data.image}`
//                         : "https://via.placeholder.com/250x250"
//                     }
//                     alt={data.product_name}
//                     className="img-fluid rounded shadow"
//                     style={{ maxHeight: "320px", objectFit: "contain" }}
//                   />
//                 </div>
//                 <div className="col-md-6">
//                   <h4 className="fw-bold">{data.product_name}</h4>
//                   <p className="text-muted mb-1">
//                     {data.category_name} &nbsp;|&nbsp; {data.subcategory_name}
//                   </p>

//                   {/* Size Buttons */}
//                   {Array.isArray(data.price) ? (
//                     <>
//                       <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
//                         <strong className="me-2">Select Size:</strong>
//                         {data.price.map((item, idx) => {
//                           const matchedFinal = data.final_rate?.find(
//                             (rate) => rate.attribute === item.attribute
//                           );
//                           const finalPrice =
//                             matchedFinal?.finalRate ?? item.price;

//                           return (
//                             <Button
//                               key={idx}
//                               variant={
//                                 selectedSize?.attribute === item.attribute
//                                   ? "primary"
//                                   : "outline-primary"
//                               }
//                               size="sm"
//                               className="rounded-pill"
//                               onClick={() => {
//                                 const discount = calculateDiscount(
//                                   item.price,
//                                   matchedFinal?.finalRate
//                                 );

//                                 setSelectedSize({
//                                   attribute: item.attribute,
//                                   price: item.price,
//                                   finalPrice: finalPrice,
//                                 });
//                                 setDiscountPercentage(data.discount_percentage);
//                               }}
//                             >
//                               {item.attribute}
//                             </Button>
//                           );
//                         })}
//                       </div>

//                       {/* Final Price + Discount */}
//                       {selectedSize && (
//                         <h5 className="mt-2 mb-2">
//                           <span className="text-success fw-bold h4">
//                             ₹{selectedSize.finalPrice}
//                           </span>
//                           {discountPercentage > 0 && (
//                             <>
//                               <del className="text-muted ms-3 h6">
//                                 ₹{selectedSize.price}.00
//                               </del>
//                               <Badge bg="danger" className="ms-2">
//                                 {discountPercentage}% OFF
//                               </Badge>
//                             </>
//                           )}
//                         </h5>
//                       )}
//                     </>
//                   ) : (
//                     <h5 className="mt-2 mb-2 text-muted">
//                       Size/price not available
//                     </h5>
//                   )}

//                   {/* Rating and stock */}
//                   <div className="mt-3">
//                     <Badge bg="info" className="me-2">
//                       <FaStar className="me-1" /> {data.rating || 0}/5
//                     </Badge>
//                     <Badge bg={data.quantity > 0 ? "success" : "danger"}>
//                       {data.quantity > 0
//                         ? `${data.quantity} in stock`
//                         : "Out of Stock"}
//                     </Badge>
//                     {data.quantity > 0 && data.quantity <= 10 && (
//                       <Badge bg="warning" text="dark" className="ms-2">
//                         Hurry! Only {data.quantity} left
//                       </Badge>
//                     )}
//                   </div>

//                   {/* Release date */}
//                   <div className="mt-3">
//                     <p>
//                       <FaCalendarAlt className="me-2 text-primary" />
//                       <strong>Release Date:</strong>{" "}
//                       {new Date(data.created_date).toLocaleDateString()}
//                     </p>
//                   </div>

//                   <p className="mt-2 text-success">
//                     <FaCheckCircle className="me-2" />
//                     Free delivery on orders over ₹500
//                   </p>
//                 </div>
//               </div>

//               <hr />

//               {/* Description */}
//               <div>
//                 <h5 className="fw-semibold mb-2">Description</h5>
//                 <p
//                   className="text-muted"
//                   dangerouslySetInnerHTML={{ __html: data.description }}
//                 />
//               </div>
//             </div>
//           ) : (
//             <p className="text-danger text-center py-3">
//               Product details not found.
//             </p>
//           )}
//         </Modal.Body>
//       )}
//       {productType == "simple" && (
//         <Modal.Body>
//           {loading ? (
//             <div className="text-center py-5">
//               <Spinner animation="border" variant="primary" />
//             </div>
//           ) : data ? (
//             <div className="container">
//               <div className="row align-items-center mb-4">
//                 <div className="col-md-6 text-center mb-3">
//                   <img
//                     src={
//                       data.image
//                         ? `${baseUrl}/uploads/${data.image}`
//                         : "https://via.placeholder.com/250x250"
//                     }
//                     alt={data.product_name}
//                     className="img-fluid rounded shadow"
//                     style={{ maxHeight: "320px", objectFit: "contain" }}
//                   />
//                 </div>
//                 <div className="col-md-6">
//                   <h4 className="fw-bold">{data.product_name}</h4>
//                   <p className="text-muted mb-1">
//                     {data.category_name} &nbsp;|&nbsp; {data.subcategory_name}
//                   </p>

//                   <>
//                     <h5 className="mt-2 mb-2">
//                       <span className="text-success fw-bold h4">
//                        ₹{data.price[0].price}
//                       </span>
//                       {data.discount_percentage > 0 && (
//                         <>
//                           <del className="text-muted ms-3 h6">
//                             ₹{data.price ? data.price : 0}
//                           </del>
//                           <Badge bg="danger" className="ms-2">
//                             {data.discount_percentage}% OFF
//                           </Badge>
//                         </>
//                       )}
//                     </h5>
//                   </>

//                   {/* Rating and stock */}
//                   <div className="mt-3">
//                     <Badge bg="info" className="me-2">
//                       <FaStar className="me-1" /> {data.rating || 0}/5
//                     </Badge>
//                     <Badge bg={data.quantity > 0 ? "success" : "danger"}>
//                       {data.quantity > 0
//                         ? `${data.quantity} in stock`
//                         : "Out of Stock"}
//                     </Badge>
//                     {data.quantity > 0 && data.quantity <= 10 && (
//                       <Badge bg="warning" text="dark" className="ms-2">
//                         Hurry! Only {data.quantity} left
//                       </Badge>
//                     )}
//                   </div>

//                   {/* Release date */}
//                   <div className="mt-3">
//                     <p>
//                       <FaCalendarAlt className="me-2 text-primary" />
//                       <strong>Release Date:</strong>{" "}
//                       {new Date(data.created_date).toLocaleDateString()}
//                     </p>
//                   </div>

//                   <p className="mt-2 text-success">
//                     <FaCheckCircle className="me-2" />
//                     Free delivery on orders over ₹500
//                   </p>
//                 </div>
//               </div>

//               <hr />

//               {/* Description */}
//               <div>
//                 <h5 className="fw-semibold mb-2">Description</h5>
//                 <p
//                   className="text-muted"
//                   dangerouslySetInnerHTML={{ __html: data.description }}
//                 />
//               </div>
//             </div>
//           ) : (
//             <p className="text-danger text-center py-3">
//               Product details not found.
//             </p>
//           )}
//         </Modal.Body>
//       )}
//       <Modal.Footer>
//         <Button variant="secondary" onClick={onClose}>
//           Close
//         </Button>
//       </Modal.Footer>
//     </Modal>
//   );
// };

// export default ViewProductModal;
