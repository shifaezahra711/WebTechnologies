
require("dotenv").config();
const connectDB = require("./config/db");
const Product = require("./models/Product");

const products = [
    { name: "Premium Nonstick Cookware Set", price: 1200, category: "Kitchen", image: "cream.jpg", description: "Elegant nonstick cookware set for everyday cooking.", stock: 15 },
    { name: "Dishwasher Safe Frying Pan", price: 8500, category: "Kitchen", image: "dishwasher.jpg", description: "Durable nonstick frying pan with easy cleaning.", stock: 8 },
    { name: "Clothing Storage Rack", price: 900, category: "Fashion", image: "box1.avif", description: "Stylish rack for organizing clothes and accessories.", stock: 12 },
    { name: "Makeup Organizer Pouch", price: 1100, category: "Beauty", image: "box2.avif", description: "Compact pouch for beauty and makeup essentials.", stock: 10 },
    { name: "Coffee Maker and Appliance Set", price: 1300, category: "Kitchen", image: "box3.avif", description: "Useful small appliances for your kitchen.", stock: 10 },
    { name: "Slim Design Laptop", price: 1500, category: "Technology", image: "box4.avif", description: "Modern laptop for everyday computing.", stock: 7 },
    { name: "Kids Educational Toy Set", price: 1700, category: "Toys", image: "box5.avif", description: "Fun toys for creative play and learning.", stock: 9 },
    { name: "Kids Backpack and Watch Set", price: 2500, category: "Toys", image: "mini2.avif", description: "Colourful backpack and accessories set.", stock: 11 },
    { name: "Space Saving Cookware Organizer", price: 2000, category: "Kitchen", image: "space-saving.jpg", description: "Space-saving organizer for kitchen cookware.", stock: 14 }
];

async function seed() {
    await connectDB();
    await Product.deleteMany({});
    await Product.insertMany(products);
    console.log("Exactly 9 products inserted successfully");
    process.exit(0);
}

seed().catch(error => {
    console.error(error);
    process.exit(1);
});
