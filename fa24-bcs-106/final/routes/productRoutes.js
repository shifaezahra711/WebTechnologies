
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Product = require("../models/Product");

router.get("/", async (req, res, next) => {
    try {
        const products = await Product.find();
        res.render("index", { products });
    } catch (error) {
        next(error);
    }
});

router.get("/products/:id", async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(404).render("404");
        }

        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).render("404");
        }

        res.render("product", { product });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
