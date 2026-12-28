
const express = require("express");

const app = express();

const PORT = 3000;

// Serve frontend files from public folder
app.use(express.static("public"));

// Hardcoded products
const products = [
    {
        id: 1,
        name: "Laptop",
        price: 120000,
        category: "Electronics"
    },
    {
        id: 2,
        name: "Mobile Phone",
        price: 65000,
        category: "Electronics"
    },
    {
        id: 3,
        name: "Headphones",
        price: 4500,
        category: "Accessories"
    },
    {
        id: 4,
        name: "Keyboard",
        price: 2500,
        category: "Accessories"
    },
    {
        id: 5,
        name: "Smart Watch",
        price: 12000,
        category: "Electronics"
    }
];

// API Endpoint
app.get("/api/products", (req, res) => {

    res.status(200).json(products);

});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
