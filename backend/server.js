require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");

const app = express();
// Trust one reverse proxy when running on Render
if (process.env.RENDER) {
    app.set("trust proxy", 1);
}
app.use(helmet());
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
        message: "Too many login attempts. Please try again after 15 minutes."
    }
});
// Limit customer inquiry submissions
const inquiryLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
        message: "Too many inquiries. Please try again after 15 minutes."
    }
});
mongoose.connect(process.env.MONGODB_URI)
.then(() => {
  console.log("MongoDB Connected Successfully");
})
.catch((error) => {
  console.log("MongoDB Connection Error:");
  console.log(error);
});

const allowedOrigins = [
    "http://127.0.0.1:5500",
    "http://localhost:5500",
    "https://aqua-pure-ro-website-backend.vercel.app"
];


app.use(cors({
    origin: function(origin, callback) {

        // Allow requests without an Origin header
        // (for example, server-side requests and API testing tools)
        if (!origin) {
            return callback(null, true);
        }

        // Allow trusted frontend origins
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        // Block browser requests from other origins
        return callback(new Error("Not allowed by CORS"));
    }
}));
const inquirySchema = new mongoose.Schema({
    name: String,
    email: String,
    phone: String,
    message: String
});

const Inquiry = mongoose.model("Inquiry", inquirySchema);
const productSchema = new mongoose.Schema({
 name: String,
 price: String,
 description: String,
 image: String
});

const Product = mongoose.model(
  "Product",
  productSchema
);

const PORT = process.env.PORT || 5000;
// Validate MongoDB document IDs
function validateMongoId(req, res, next) {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
        return res.status(400).json({
            message: "Invalid document ID."
        });
    }

    next();
}
app.use(express.json({ limit: "10kb" }));
// Middleware to protect admin API routes
function authenticateAdmin(req, res, next) {

    const authHeader = req.headers.authorization;

    // Check whether an authorization header exists
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access denied. Authentication token required."
        });
    }

    const token = authHeader.split(" ")[1];

    try {

        // Verify the JWT token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        // Ensure the token belongs to an admin
        if (decoded.role !== "admin") {
            return res.status(403).json({
                message: "Admin access required."
            });
        }

        req.admin = decoded;

        // Allow the request to continue
        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired authentication token."
        });

    }
}
// Secure Admin Login API
app.post("/admin/login", loginLimiter, async (req, res) => {
    try {
        const { username, password } = req.body;

        // Check whether credentials were provided
        if (
            typeof username !== "string" ||
            typeof password !== "string" ||
            !username ||
            !password
        ) {
            return res.status(400).json({
                message: "Username and password are required"
            });
        }

        // Check required environment variables
        if (
            !process.env.ADMIN_USERNAME ||
            !process.env.ADMIN_PASSWORD_HASH ||
            !process.env.JWT_SECRET
        ) {
            console.error("Admin authentication is not configured");

            return res.status(500).json({
                message: "Login service unavailable"
            });
        }

        // Verify username and password
        const validPassword = await bcrypt.compare(
            password,
            process.env.ADMIN_PASSWORD_HASH
        );

        if (
            username !== process.env.ADMIN_USERNAME ||
            !validPassword
        ) {
            return res.status(401).json({
                message: "Invalid username or password"
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { role: "admin" },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({
            message: "Login successful",
            token: token
        });

    } catch (error) {
        console.error("Admin login error:", error.message);

        res.status(500).json({
            message: "Server error during login"
        });
    }
});

app.get("/", (req, res) => {
    res.send("AquaPure RO Backend Running Successfully!");
});


app.post("/inquiry", inquiryLimiter, async (req, res) => {
    console.log("POST /inquiry endpoint hit");


    try {
        // Validate customer inquiry information
const { name, email, phone, message } = req.body;

if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof phone !== "string" ||
    typeof message !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !phone.trim() ||
    !message.trim()
) {
    return res.status(400).json({
        message: "All inquiry fields are required."
    });
}

if (
    name.length > 100 ||
    email.length > 254 ||
    phone.length > 20 ||
    message.length > 2000
) {
    return res.status(400).json({
        message: "Inquiry contains fields that are too long."
    });
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (!emailPattern.test(email.trim())) {
    return res.status(400).json({
        message: "Please enter a valid email address."
    });
}

       console.log("New Inquiry Received");

const inquiry = new Inquiry({
            name: req.body.name,
            email: req.body.email,
            phone: req.body.phone,
            message: req.body.message
        });

        await inquiry.save();
        console.log("Inquiry Saved To MongoDB");

        res.json({
            message: "Inquiry saved successfully"
        });

    } catch (error) {

        console.error("Error saving inquiry");

        res.status(500).json({
            message: "Error saving inquiry"
        });

    }

});
app.get("/inquiries", authenticateAdmin, async (req, res) => {


    try {

        const inquiries = await Inquiry.find();

        res.json(inquiries);

    } catch (error) {

        res.status(500).json({
            message: "Error fetching inquiries"
        });

    }

});
app.delete("/inquiries/:id", authenticateAdmin, validateMongoId, async (req, res) => {


    try {

        await Inquiry.findByIdAndDelete(req.params.id);

        res.json({
            message: "Inquiry deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: "Error deleting inquiry"
        });

    }

});
app.post("/products", authenticateAdmin, async (req, res) => {
  try {
     // Validate product information
const { name, price, description, image } = req.body;

if (
    typeof name !== "string" ||
    typeof price !== "string" ||
    typeof description !== "string" ||
    typeof image !== "string" ||
    !name.trim() ||
    !price.trim() ||
    !description.trim() ||
    !image.trim()
) {
    return res.status(400).json({
        message: "All product fields are required."
    });
}

if (
    name.length > 100 ||
    price.length > 30 ||
    description.length > 2000 ||
    image.length > 500
) {
    return res.status(400).json({
        message: "Product information is too long."
    });
}

if (!/^\d+(\.\d{1,2})?$/.test(price.trim())) {
    return res.status(400).json({
        message: "Please enter a valid product price."
    });
}

const imagePath = image.trim();

const validLocalImage =
    /^images\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\.(jpg|jpeg|png|webp)$/i.test(imagePath);

let validHttpsImage = false;

if (imagePath.startsWith("https://")) {
    try {
        const imageUrl = new URL(imagePath);
        validHttpsImage =
            imageUrl.protocol === "https:" &&
            !imageUrl.username &&
            !imageUrl.password &&
            !imageUrl.hash;
    } catch {
        validHttpsImage = false;
    }
}

if (!validLocalImage && !validHttpsImage) {
    return res.status(400).json({
        message: "Please enter a valid product image path."
    });
}
    console.log("New Product Received");

   const product = new Product({
 name: req.body.name,
 price: req.body.price,
 description: req.body.description,
 image: imagePath
});

    await product.save();

    res.json({
      message: "Product saved successfully"
    });

  } catch (error) {

    res.status(500).json({
      message: "Error saving product"
    });

  }
});
app.get("/products", async (req, res) => {

  try {

    const products = await Product.find();

    res.json(products);

  } catch (error) {

    res.status(500).json({
      message: "Error fetching products"
    });

  }
  });
  app.delete("/products/:id", authenticateAdmin, validateMongoId, async (req, res) => {

  try {

    await Product.findByIdAndDelete(
      req.params.id
    );

    res.json({
      message: "Product deleted successfully"
    });

  } catch (error) {

    res.status(500).json({
      message: "Error deleting product"
    });

  }

});

app.put("/products/:id", authenticateAdmin, validateMongoId, async (req, res) => {

 try {
  // Validate updated product information
const { name, price, description, image } = req.body;

if (
    typeof name !== "string" ||
    typeof price !== "string" ||
    typeof description !== "string" ||
    typeof image !== "string" ||
    !name.trim() ||
    !price.trim() ||
    !description.trim() ||
    !image.trim()
) {
    return res.status(400).json({
        message: "All product fields are required."
    });
}

if (
    name.length > 100 ||
    price.length > 30 ||
    description.length > 2000 ||
    image.length > 500
) {
    return res.status(400).json({
        message: "Product information is too long."
    });
}

if (!/^\d+(\.\d{1,2})?$/.test(price.trim())) {
    return res.status(400).json({
        message: "Please enter a valid product price."
    });
}

const imagePath = image.trim();

const validLocalImage =
    /^images\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\.(jpg|jpeg|png|webp)$/i.test(imagePath);

let validHttpsImage = false;

if (imagePath.startsWith("https://")) {
    try {
        const imageUrl = new URL(imagePath);

        validHttpsImage =
            imageUrl.protocol === "https:" &&
            !imageUrl.username &&
            !imageUrl.password &&
            !imageUrl.hash;
    } catch {
        validHttpsImage = false;
    }
}

if (!validLocalImage && !validHttpsImage) {
    return res.status(400).json({
        message: "Please enter a valid product image path."
    });
}

 await Product.findByIdAndUpdate(
 req.params.id,
 {
  name: req.body.name,
  price: req.body.price,
  description: req.body.description,
  image: imagePath
 }
);

  res.json({
   message: "Product updated successfully"
  });

 } catch (error) {

  res.status(500).json({
   message: "Error updating product"
  });

 }

});


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});