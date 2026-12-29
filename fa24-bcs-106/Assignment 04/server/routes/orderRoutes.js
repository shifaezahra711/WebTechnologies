
const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const Product = require("../models/Product");
const protect = require("../middleware/authMiddleware");

router.post("/", protect, async (req, res) => {
    try {
        const { products } = req.body;

        if (!products || products.length === 0) {
            return res.status(400).json({ message: "Please add products" });
        }

        let totalAmount = 0;
        const orderProducts = [];

        for (const item of products) {
            const product = await Product.findById(item.product);

            if (!product) {
                return res.status(404).json({ message: "Product not found" });
            }

            if (!Number.isInteger(item.quantity) || item.quantity < 1) {
                return res.status(400).json({ message: "Invalid quantity" });
            }

            totalAmount += product.price * item.quantity;

            orderProducts.push({
                product: product._id,
                quantity: item.quantity
            });
        }

        const order = await Order.create({
            user: req.user.id,
            products: orderProducts,
            totalAmount
        });

        res.status(201).json({
            message: "Order placed successfully",
            order
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
