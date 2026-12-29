const express = require("express");
const router = express.Router();
const Product = require("../models/Product");

const Q = 4;
const T = 600;

router.post("/add/:id", async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product || product.stock <= 0) {
            req.flash("error", "Product is unavailable");
            return res.redirect("back");
        }

        const qty = Number(req.body.qty) || 1;
        const cart = req.session.cart || [];
        const id = String(product._id);
        const item = cart.find(i => i.productId === id);
        const newQty = (item ? item.qty : 0) + qty;

        if (qty < 1 || newQty > Q || newQty > product.stock) {
            req.flash("error", `Maximum quantity is ${Math.min(Q, product.stock)}`);
            return res.redirect("back");
        }

        if (item) {
            item.qty = newQty;
        } else {
            cart.push({ productId: id, qty });
        }

        req.session.cart = cart;
        req.flash("success", `${product.name} added to cart`);
        res.redirect("/cart");
    } catch (error) {
        next(error);
    }
});

router.get("/", async (req, res, next) => {
    try {
        const cart = req.session.cart || [];
        const ids = cart.map(item => item.productId);
        const products = await Product.find({ _id: { $in: ids } });

        const items = products.map(product => {
            const item = cart.find(i => i.productId === String(product._id));
            return {
                product,
                qty: item.qty,
                total: product.price * item.qty
            };
        });

        const subtotal = items.reduce((sum, item) => sum + item.total, 0);
        const shipping = subtotal >= T || subtotal === 0 ? 0 : 200;

        req.session.cart = cart.filter(item =>
            products.some(p => String(p._id) === item.productId)
        );

        res.render("cart", {
            items,
            subtotal,
            shipping,
            grandTotal: subtotal + shipping,
            remaining: Math.max(0, T - subtotal)
        });
    } catch (error) {
        next(error);
    }
});

router.post("/update/:id", async (req, res, next) => {
    try {
        const cart = req.session.cart || [];
        const item = cart.find(i => i.productId === req.params.id);
        const product = await Product.findById(req.params.id);
        const qty = Number(req.body.qty);

        if (!item || !product) {
            req.flash("error", "Product not found");
            return res.redirect("/cart");
        }

        if (qty <= 0) {
            req.session.cart = cart.filter(i => i.productId !== req.params.id);
        } else if (qty > Q || qty > product.stock) {
            req.flash("error", `Maximum quantity is ${Math.min(Q, product.stock)}`);
            return res.redirect("/cart");
        } else {
            item.qty = qty;
        }

        res.redirect("/cart");
    } catch (error) {
        next(error);
    }
});

router.post("/remove/:id", (req, res) => {
    req.session.cart = (req.session.cart || []).filter(
        item => item.productId !== req.params.id
    );

    req.flash("success", "Product removed");
    res.redirect("/cart");
});

router.post("/clear", (req, res) => {
    req.session.cart = [];
    req.flash("success", "Cart cleared");
    res.redirect("/cart");
});

module.exports = router;
