
const API = "http://localhost:5000/api";
let cart = JSON.parse(sessionStorage.getItem("cart")) || [];

function saveCart() {
    sessionStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const count = document.getElementById("cart-count");
    if (count) {
        count.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

async function getProducts() {
    const response = await fetch(`${API}/products`);
    if (!response.ok) throw new Error("Products could not be loaded");
    return response.json();
}

async function loadProducts() {
    const container = document.getElementById("product-list");
    if (!container) return;

    try {
        const products = await getProducts();

        container.innerHTML = products.map(product => `
            <div class="product-card">
                <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}">
                <h3>${escapeHTML(product.name)}</h3>
                <p>${escapeHTML(product.description)}</p>
                <h3>$${Number(product.price).toFixed(2)}</h3>
                <a class="view-product" href="product.html?id=${product._id}">View Product</a>
                <button class="add-product" data-id="${product._id}">Add to Cart</button>
            </div>
        `).join("");

        container.addEventListener("click", event => {
            const button = event.target.closest(".add-product");
            if (!button) return;

            const product = products.find(item => item._id === button.dataset.id);
            if (product) addToCart(product);
        });
    } catch (error) {
        container.innerHTML = "<p>Unable to load products. Make sure the backend is running.</p>";
        console.error(error);
    }
}

function addToCart(product, quantity = 1) {
    const existing = cart.find(item => item._id === product._id);

    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({ ...product, quantity });
    }

    saveCart();
    alert("Product added to cart!");
}

async function setupProductPage() {
    const container = document.getElementById("product-details");
    if (!container) return;

    const id = new URLSearchParams(window.location.search).get("id");

    try {
        const response = await fetch(`${API}/products/${encodeURIComponent(id)}`);

        if (!response.ok) {
            container.innerHTML = "<h2>Product not found</h2>";
            return;
        }

        const product = await response.json();

        container.innerHTML = `
            <div class="product-detail">
                <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}">
                <div class="product-information">
                    <h1>${escapeHTML(product.name)}</h1>
                    <h2>$${Number(product.price).toFixed(2)}</h2>
                    <p>${escapeHTML(product.description)}</p>
                    <label for="product-quantity">Quantity:</label>
                    <input type="number" id="product-quantity" value="1" min="1">
                    <button id="detail-add-cart">Add to Cart</button>
                </div>
            </div>
        `;

        document.getElementById("detail-add-cart").addEventListener("click", () => {
            const quantity = Number(document.getElementById("product-quantity").value);

            if (!Number.isInteger(quantity) || quantity < 1) {
                alert("Enter a valid quantity.");
                return;
            }

            addToCart(product, quantity);
        });
    } catch (error) {
        container.innerHTML = "<p>Unable to load product details.</p>";
        console.error(error);
    }
}

function renderCart() {
    const container = document.getElementById("cart-items");
    const totalElement = document.getElementById("cart-total");
    if (!container || !totalElement) return;

    if (cart.length === 0) {
        container.innerHTML = "<p>Your cart is empty.</p>";
        totalElement.textContent = "0.00";
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}">
            <div>
                <h3>${escapeHTML(item.name)}</h3>
                <p>Price: $${Number(item.price).toFixed(2)}</p>
                <label>Quantity:
                    <input type="number" min="1" value="${item.quantity}"
                        class="cart-quantity" data-id="${item._id}">
                </label>
                <button class="remove-item" data-id="${item._id}">Remove</button>
            </div>
            <p>$${(item.price * item.quantity).toFixed(2)}</p>
        </div>
    `).join("");

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    totalElement.textContent = total.toFixed(2);
}

function handleCartChanges(event) {
    const id = event.target.dataset.id;
    if (!id) return;

    if (event.target.classList.contains("remove-item")) {
        cart = cart.filter(item => item._id !== id);
        saveCart();
        renderCart();
    }

    if (event.target.classList.contains("cart-quantity")) {
        const quantity = Number(event.target.value);

        if (!Number.isInteger(quantity) || quantity < 1) {
            alert("Enter a valid quantity.");
            renderCart();
            return;
        }

        cart = cart.map(item =>
            item._id === id ? { ...item, quantity } : item
        );

        saveCart();
        renderCart();
    }
}

function setupCheckout() {
    const form = document.getElementById("checkout-form");
    if (!form) return;

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const token = sessionStorage.getItem("token");

        if (!token) {
            alert("Please login before placing an order.");
            window.location.href = "auth.html";
            return;
        }

        if (cart.length === 0) {
            alert("Your cart is empty.");
            return;
        }

        const name = document.getElementById("customer-name").value.trim();
        const email = document.getElementById("customer-email").value.trim();
        const phone = document.getElementById("customer-phone").value.trim();
        const address = document.getElementById("customer-address").value.trim();

        if (!name || !email || !phone || !address) {
            alert("Please fill in all checkout fields.");
            return;
        }

        const button = form.querySelector("button[type='submit']");
        button.disabled = true;
        button.textContent = "Placing Order...";

        try {
            const response = await fetch(`${API}/orders`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    products: cart.map(item => ({
                        product: item._id,
                        quantity: item.quantity
                    }))
                })
            });

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 401) {
                    sessionStorage.removeItem("token");
                    alert("Your login session expired. Please login again.");
                    window.location.href = "auth.html";
                    return;
                }
                throw new Error(data.message || "Order could not be placed");
            }

            alert("Order placed successfully! Order ID: " + data.order._id);
            cart = [];
            saveCart();
            form.reset();
            window.location.href = "index.html";
        } catch (error) {
            alert(error.message);
        } finally {
            button.disabled = false;
            button.textContent = "Place Order";
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    updateCartCount();
    loadProducts();
    setupProductPage();

    const cartContainer = document.getElementById("cart-items");

    if (cartContainer) {
        cartContainer.addEventListener("change", handleCartChanges);
        cartContainer.addEventListener("click", handleCartChanges);
        renderCart();
    }

    setupCheckout();
});
