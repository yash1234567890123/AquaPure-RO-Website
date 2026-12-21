// Get the JWT token saved during admin login
const adminToken = sessionStorage.getItem("adminToken");

// Redirect to login if no token exists
if (!adminToken) {
    window.location.replace("login.html");
}
async function loadInquiries() {

    try {

        const response = await fetch(
    "https://aquapure-ro-website.onrender.com/inquiries",
    {
        headers: {
            "Authorization": `Bearer ${adminToken}`
        }
    }
);

if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("adminToken");
        window.location.replace("login.html");
        return;
    }

    throw new Error("Failed to load inquiries");
}

        const inquiries = await response.json();

        const container = document.getElementById("inquiriesContainer");

        inquiries.forEach(inquiry => {

            const card = document.createElement("div");
            card.classList.add("admin-product-card");

            card.classList.add("inquiry-card");

           // Display customer information safely
const heading = document.createElement("h3");
heading.textContent = inquiry.name || "";
card.appendChild(heading);

const fields = [
    ["Email", inquiry.email],
    ["Phone", inquiry.phone],
    ["Message", inquiry.message]
];

fields.forEach(([label, value]) => {
    const paragraph = document.createElement("p");
    const strong = document.createElement("strong");

    strong.textContent = label + ": ";
    paragraph.appendChild(strong);

    paragraph.appendChild(
        document.createTextNode(value || "")
    );

    card.appendChild(paragraph);
});

// Create the Delete Inquiry button
const deleteButton = document.createElement("button");

deleteButton.textContent = "Delete Inquiry";

deleteButton.addEventListener("click", () => {
    deleteInquiry(inquiry._id);
});

card.appendChild(deleteButton);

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
        method: "DELETE",
        headers: {
            "Authorization": `Bearer ${adminToken}`
        }
    }
);

if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("adminToken");
        window.location.replace("login.html");
        return;
    }

    throw new Error("Failed to delete inquiry");
}

        const data = await response.json();

        alert(data.message);

        location.reload();

    } catch (error) {

        console.log(error);

        alert("Error deleting inquiry");

    }

}

function logout() {

    // Remove the JWT token
    sessionStorage.removeItem("adminToken");

    // Remove the old login flag, if it still exists
    localStorage.removeItem("adminLoggedIn");

    // Redirect to the login page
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
   const image = document.getElementById("productImage").value.trim();

  try {

const response = await fetch(
    "https://aquapure-ro-website.onrender.com/products",
    {
        method: "POST",

        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${adminToken}`
        },

        body: JSON.stringify({
            name,
            price,
            description,
            image
        })
    }
);

if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("adminToken");
        window.location.replace("login.html");
        return;
    }

    throw new Error("Failed to save product");
}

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

  // Safely display product image
const image = document.createElement("img");

const imagePath = product.image || "images/product1.jpg";

image.src = (
    imagePath.startsWith("images/") ||
    imagePath.startsWith("https://")
)
    ? imagePath
    : "images/product1.jpg";

image.alt = product.name || "RO Product";
image.style.width = "120px";
image.style.height = "auto";

card.appendChild(image);


// Product name
const heading = document.createElement("h3");

heading.textContent = product.name || "";

card.appendChild(heading);


// Product price
const price = document.createElement("p");

const priceLabel = document.createElement("strong");
priceLabel.textContent = "Price: ";

price.appendChild(priceLabel);

price.appendChild(
    document.createTextNode("₹" + (product.price || ""))
);

card.appendChild(price);


// Product description
const description = document.createElement("p");

description.textContent = product.description || "";

card.appendChild(description);


// Edit Product button
const editButton = document.createElement("button");

editButton.textContent = "Edit Product";

editButton.addEventListener("click", () => {
    editProduct(
        product._id,
        product.name,
        product.price,
        product.description,
        product.image
    );
});

card.appendChild(editButton);


// Delete Product button
const deleteButton = document.createElement("button");

deleteButton.textContent = "Delete Product";

deleteButton.addEventListener("click", () => {
    deleteProduct(product._id);
});

card.appendChild(deleteButton);


// Separator
card.appendChild(document.createElement("hr"));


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
        method: "DELETE",
        headers: {
            "Authorization": `Bearer ${adminToken}`
        }
    }
);

if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("adminToken");
        window.location.replace("login.html");
        return;
    }

    throw new Error("Failed to delete product");
}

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
            "Content-Type": "application/json",
            "Authorization": `Bearer ${adminToken}`
        },

        body: JSON.stringify({
            name,
            price,
            description,
            image
        })
    }
);

if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("adminToken");
        window.location.replace("login.html");
        return;
    }

    throw new Error("Failed to update product");
}

  const data = await response.json();

  alert(data.message);

  loadProducts();

 } catch (error) {

  console.error(error);

  alert("Error updating product");

 }

}