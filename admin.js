if (localStorage.getItem("adminLoggedIn") !== "true") {

    window.location.replace("login.html");

}
async function loadInquiries() {

    try {

        const response = await fetch("https://aquapure-ro-website.onrender.com/inquiries");

        const inquiries = await response.json();

        const container = document.getElementById("inquiriesContainer");

        inquiries.forEach(inquiry => {

            const card = document.createElement("div");
            card.classList.add("admin-product-card");

            card.classList.add("inquiry-card");

            card.innerHTML = `
    <h3>${inquiry.name}</h3>
    <p><strong>Email:</strong> ${inquiry.email}</p>
    <p><strong>Phone:</strong> ${inquiry.phone}</p>
    <p><strong>Message:</strong> ${inquiry.message}</p>

    <button onclick="deleteInquiry('${inquiry._id}')">
        Delete Inquiry
    </button>
`;

            container.appendChild(card);

        });

    } catch (error) {

        console.log(error);

    }

}

loadInquiries();



async function deleteInquiry(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this inquiry?"
    );

    if (!confirmDelete) {
        return;
    }

    try {

        const response = await fetch(
            `https://aquapure-ro-website.onrender.com/inquiries/${id}`,
            {
                method: "DELETE"
            }
        );

        const data = await response.json();

        alert(data.message);

        location.reload();

    } catch (error) {

        console.log(error);

        alert("Error deleting inquiry");

    }

}

function logout() {

    localStorage.removeItem("adminLoggedIn");

    window.location.replace("login.html");

}
const productForm = document.getElementById("productForm");

if (productForm) {

 productForm.addEventListener("submit", async function(event) {

  event.preventDefault();

  const name =
   document.getElementById("productName").value;

  const price =
   document.getElementById("productPrice").value;

  const description =
   document.getElementById("productDescription").value;
   const image =
document.getElementById("productImage").value;

  try {

   const response = await fetch(
    "https://aquapure-ro-website.onrender.com/products",
    {
     method: "POST",

     headers: {
      "Content-Type": "application/json"
     },

     body: JSON.stringify({
 name,
 price,
 description,
 image
})
    }
   );

   const data = await response.json();

   alert(data.message);

   productForm.reset();

  } catch (error) {

   console.error(error);

   alert("Error saving product");

  }

 });

}
async function loadProducts() {

 try {

  const response = await fetch(
   "https://aquapure-ro-website.onrender.com/products"
  );

  const products = await response.json();

  const productsContainer =
   document.getElementById("productsContainer");

  productsContainer.innerHTML = "";

  products.forEach(product => {

  const card = document.createElement("div");
card.classList.add("admin-product-card");

  card.innerHTML = `
 <img
  src="${product.image || 'images/product1.jpg'}"
  alt="${product.name}"
  style="width:120px;height:auto;"
 >

 <h3>${product.name}</h3>

 <p>
 <strong>Price:</strong>
 ₹${product.price}
 </p>

 <p>
 ${product.description}
 </p>

<button onclick="editProduct(
 '${product._id}',
 '${product.name}',
 '${product.price}',
 '${product.description}',
 '${product.image}'
)">
 Edit Product
 </button>

 <button onclick="deleteProduct('${product._id}')">
 Delete Product
 </button>

 <hr>
`;

   productsContainer.appendChild(card);

  });

 } catch (error) {

  console.error(error);

 }

}

loadProducts();
async function deleteProduct(id) {

 const confirmDelete = confirm(
  "Are you sure you want to delete this product?"
 );

 if (!confirmDelete) {
  return;
 }

 try {

  const response = await fetch(
   `https://aquapure-ro-website.onrender.com/products/${id}`,
   {
    method: "DELETE"
   }
  );

  const data = await response.json();

  alert(data.message);

  loadProducts();

 } catch (error) {

  console.error(error);

  alert("Error deleting product");

 }

}
async function editProduct(
 id,
 currentName,
 currentPrice,
 currentDescription,
 currentImage
) {

 const name = prompt(
  "Enter Product Name",
  currentName
 );

 if (name === null) return;

 const price = prompt(
  "Enter Product Price",
  currentPrice
 );

 if (price === null) return;

 const description = prompt(
  "Enter Product Description",
  currentDescription
 );

 if (description === null) return;
 const image = prompt(
 "Enter Image Path",
 currentImage
);

if (image === null) return;

 try {

  const response = await fetch(
   `https://aquapure-ro-website.onrender.com/products/${id}`,
   {
    method: "PUT",

    headers: {
     "Content-Type": "application/json"
    },

    body: JSON.stringify({
     name,
     price,
     description
    })
   }
  );

  const data = await response.json();

  alert(data.message);

  loadProducts();

 } catch (error) {

  console.error(error);

  alert("Error updating product");

 }

}