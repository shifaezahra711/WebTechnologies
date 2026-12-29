
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Product = require("./models/Product");

const products = [
    {
        name: "CAROTE 21pcs Non Stick Cookware Set",
        price: 99.99,
        image: "images/main.jpg",
        category: "Kitchen",
        description: "21-piece nonstick cookware set with detachable handles."
    },
    {
        name: "CAROTE Cream Cookware Set",
        price: 69.99,
        image: "images/cream.jpg",
        category: "Kitchen",
        description: "Cream-colored nonstick cookware set."
    },
    {
        name: "Beauty Essentials",
        price: 24.99,
        image: "images/box2.avif",
        category: "Beauty",
        description: "Everyday beauty essentials."
    },
    {
        name: "Home and Kitchen Essentials",
        price: 34.99,
        image: "images/box3.avif",
        category: "Home",
        description: "Useful products for your home."
    },
    {
        name: "Technology Accessories",
        price: 49.99,
        image: "images/box4.avif",
        category: "Technology",
        description: "Technology accessories for everyday use."
    },
    {
        name: "Toys and Games",
        price: 19.99,
        image: "images/box5.avif",
        category: "Toys",
        description: "Fun toys and games."
    }
];

const importProducts = async () => {
    try {
        await connectDB();

        await Product.insertMany(products);

        console.log("Six products added successfully!");

        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.log(error);
        await mongoose.disconnect();
        process.exit(1);
    }
};

importProducts();
