require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
mongoose.connect(process.env.MONGODB_URI)
.then(() => {
  console.log("MongoDB Connected Successfully");
})
.catch((error) => {
  console.log("MongoDB Connection Error:");
  console.log(error);
});

app.use(cors());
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
app.use(express.json());


app.get("/", (req, res) => {
    res.send("AquaPure RO Backend Running Successfully!");
});


app.post("/inquiry", async (req, res) => {
    console.log("POST /inquiry endpoint hit");


    try {

        console.log("New Inquiry Received");

        console.log(req.body);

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

        console.log(error);

        res.status(500).json({
            message: "Error saving inquiry"
        });

    }

});
app.get("/inquiries", async (req, res) => {

    try {

        const inquiries = await Inquiry.find();

        res.json(inquiries);

    } catch (error) {

        res.status(500).json({
            message: "Error fetching inquiries"
        });

    }

});
app.delete("/inquiries/:id", async (req, res) => {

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
app.post("/products", async (req, res) => {
  try {
    console.log("New Product Received");
console.log(req.body);
   const product = new Product({
 name: req.body.name,
 price: req.body.price,
 description: req.body.description,
 image: req.body.image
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
  app.delete("/products/:id", async (req, res) => {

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

app.put("/products/:id", async (req, res) => {

 try {

 await Product.findByIdAndUpdate(
 req.params.id,
 {
  name: req.body.name,
  price: req.body.price,
  description: req.body.description,
  image: req.body.image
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

});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});