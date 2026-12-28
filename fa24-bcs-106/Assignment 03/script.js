
let cart = JSON.parse(sessionStorage.getItem("cart")) || [];

function saveCart() {
    sessionStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const count = document.getElementById("cart-count");

    if (count) {
        count.textContent = cart.reduce((total, item) => total + item.quantity, 0);
    }
}

async function loadProducts() {
    const container = document.getElementById("product-list");

    if (!container) return;

    try {
        const response = await fetch("products.json");

        if (!response.ok) {
            throw new Error("Products could not be loaded");
        }

        const products = await response.json();

        container.innerHTML = products.map(product => `
            <div class="product-card">
                <img src="${product.image}" alt="${product.name}">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <h3>$${product.price.toFixed(2)}</h3>
               <a class="view-product" href="product.html?id=${product.id}"> View Product
               </a>
                <button class="add-product" data-id="${product.id}">
                    Add to Cart
                </button>
            </div>
        `).join("");

        container.addEventListener("click", function(event) {
            if (event.target.classList.contains("add-product")) {
                const product = products.find(
                    item => item.id === Number(event.target.dataset.id)
                );

                addToCart(product);
            }
        });

    } catch (error) {
        container.innerHTML = "<p>Unable to load products.</p>";
        console.error(error);
    }
}

function addToCart(product, quantity = 1) {
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            ...product,
            quantity: quantity
        });
    }

    saveCart();
    alert("Product added to cart!");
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
            <img src="${item.image}" alt="${item.name}">
            <div>
                <h3>${item.name}</h3>
                <p>Price: $${item.price.toFixed(2)}</p>

                <label>
                    Quantity:
                    <input
                        type="number"
                        min="1"
                        value="${item.quantity}"
                        class="cart-quantity"
                        data-id="${item.id}"
                    >
                </label>

                <button class="remove-item" data-id="${item.id}">
                    Remove
                </button>
            </div>
            <p>$${(item.price * item.quantity).toFixed(2)}</p>
        </div>
    `).join("");

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    totalElement.textContent = total.toFixed(2);
}

function handleCartChanges(event) {
    const id = Number(event.target.dataset.id);

    if (event.target.classList.contains("remove-item")) {
        cart = cart.filter(item => item.id !== id);
        saveCart();
        renderCart();
    }

    if (event.target.classList.contains("cart-quantity")) {
        const quantity = Number(event.target.value);

        if (quantity < 1 || !Number.isInteger(quantity)) {
            event.target.value = 1;
            return;
        }

        cart = cart.map(item => {
            if (item.id === id) {
                return { ...item, quantity: quantity };
            }

            return item;
        });

        saveCart();
        renderCart();
    }
}


async function setupProductPage() {
    const container = document.getElementById("product-details");

    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const productId = Number(params.get("id")) || 1;

    try {
        const response = await fetch("products.json");
        const products = await response.json();

        const product = products.find(item => item.id === productId);

        if (!product) {
            container.innerHTML = "<h2>Product not found</h2>";
            return;
        }

        container.innerHTML = `
            <div class="product-detail">
                <img src="${product.image}" alt="${product.name}">

                <div class="product-information">
                    <h1>${product.name}</h1>
                    <h2>$${product.price.toFixed(2)}</h2>
                    <p>${product.description}</p>

                    <label for="product-quantity">Quantity:</label>
                    <input type="number" id="product-quantity"
                        value="1" min="1">

                    <button id="detail-add-cart">
                        Add to Cart
                    </button>
                </div>
            </div>
        `;

        document.getElementById("detail-add-cart")
            .addEventListener("click", function() {
                const quantity = Number(
                    document.getElementById("product-quantity").value
                );

                if (!Number.isInteger(quantity) || quantity < 1) {
                    alert("Please enter a valid quantity.");
                    return;
                }

                addToCart(product, quantity);
            });

    } catch (error) {
        container.innerHTML = "<p>Unable to load product details.</p>";
        console.error(error);
    }
}


function setupCheckout() {
    const form = document.getElementById("checkout-form");

    if (!form) return;

    form.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("customer-name").value.trim();
        const email = document.getElementById("customer-email").value.trim();
        const phone = document.getElementById("customer-phone").value.trim();
        const address = document.getElementById("customer-address").value.trim();

        const namePattern = /^[A-Za-z ]{3,}$/;
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phonePattern = /^\+?[0-9]{10,15}$/;

        let valid = true;

        document.querySelectorAll(".error").forEach(error => {
            error.textContent = "";
        });

        if (!namePattern.test(name)) {
            document.getElementById("name-error").textContent =
                "Enter a valid name (at least 3 letters).";
            valid = false;
        }

        if (!emailPattern.test(email)) {
            document.getElementById("email-error").textContent =
                "Enter a valid email address.";
            valid = false;
        }

        if (!phonePattern.test(phone)) {
            document.getElementById("phone-error").textContent =
                "Enter a valid phone number.";
            valid = false;
        }

        if (address.length < 8) {
            document.getElementById("address-error").textContent =
                "Please enter a complete address.";
            valid = false;
        }

        if (cart.length === 0) {
            alert("Your cart is empty.");
            valid = false;
        }

        if (!valid) return;

        alert("Order placed successfully!");

        cart = [];
        saveCart();
        form.reset();

        window.location.href = "index.html";
    });
}

document.addEventListener("DOMContentLoaded", function() {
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
