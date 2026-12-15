
let products = [];
let cart = [];

async function loadProducts() {
    const message = document.getElementById("shop-message");

    try {
        const response = await fetch("/api/products");

        if (!response.ok) {
            throw new Error("Could not load products.");
        }

        products = await response.json();
        showProducts(products);

        message.textContent = products.length + " products available";

    } catch (error) {
        message.textContent =
            "Server is not running. Start server.py and refresh.";
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }[char]));
}

function showProducts(items) {
    const grid = document.getElementById("product-grid");

    if (!grid) return;

    grid.innerHTML = items.map(product => `
        <article class="product-card">

            <div class="product-art">
                ${product.emoji}
            </div>

            <div class="product-info">

                <span class="product-category">
                    ${escapeHTML(product.category)}
                </span>

                <h3>${escapeHTML(product.name)}</h3>

                <p>${escapeHTML(product.description)}</p>

                <div class="product-bottom">

                    <span class="price">
                        ${Number(product.price).toLocaleString()} сом
                    </span>

                    <button
                        class="add-button"
                        onclick="addToCart(${product.id})">
                        Add to cart
                    </button>

                </div>

            </div>

        </article>
    `).join("");
}

// Add products to shopping cart
function addToCart(productId) {

    const product = products.find(
        item => item.id === productId
    );

    if (!product) return;

    const existing = cart.find(
        item => item.id === productId
    );

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    renderCart();
}

// Change product quantity
function changeQuantity(productId, change) {

    const item = cart.find(
        product => product.id === productId
    );

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(
            product => product.id !== productId
        );
    }

    renderCart();
}

// Display shopping cart
function renderCart() {

    const container = document.getElementById("cart-items");

    if (!container) return;

    const count = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    document.getElementById("cart-count").textContent = count;

    document.getElementById("cart-total").textContent =
        total.toLocaleString() + " сом";

    if (cart.length === 0) {
        container.innerHTML = "<p>Your cart is empty.</p>";
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="cart-row">

            <div>
                <strong>${escapeHTML(item.name)}</strong>
                <br>
                <small>${item.price} сом each</small>
            </div>

            <div class="cart-actions">

                <button onclick="changeQuantity(${item.id}, -1)">−</button>

                <span>${item.quantity}</span>

                <button onclick="changeQuantity(${item.id}, 1)">+</button>

            </div>

            <strong>
                ${item.price * item.quantity} сом
            </strong>

        </div>
    `).join("");
}

// Save an order in the database
async function placeOrder() {

    const message = document.getElementById("order-message");

    if (cart.length === 0) {
        message.textContent = "Your cart is empty.";
        return;
    }

    const userId = localStorage.getItem("futsalUserId");

    if (!userId) {
        message.textContent = "Please register first.";
        return;
    }

    try {

        const response = await fetch("/api/orders", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                user_id: Number(userId),

                items: cart.map(item => ({
                    product_id: item.id,
                    quantity: item.quantity
                }))
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error);
        }

        message.textContent =
            "Order successfully saved! Order ID: " +
            result.order_ids.join(", ");

        cart = [];
        renderCart();

    } catch (error) {
        message.textContent = error.message;
    }
}

// Register a new customer
async function registerUser(event) {

    event.preventDefault();

    const form = event.target;

    const message =
        document.getElementById("register-message");

    const data = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        password: form.elements.password.value
    };

    try {

        const response = await fetch("/api/register", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(data)

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error);
        }

        localStorage.setItem(
            "futsalUserId",
            result.user_id
        );

        message.textContent =
            "Registration successful!";

        form.reset();

    } catch (error) {
        message.textContent = error.message;
    }
}

// Start the website functions
document.addEventListener("DOMContentLoaded", () => {

    if (document.getElementById("product-grid")) {

        loadProducts();

        document.getElementById("place-order")
            .addEventListener("click", placeOrder);

        document.getElementById("category-filter")
            .addEventListener("change", event => {

                const category = event.target.value;

                showProducts(
                    category === "all"
                        ? products
                        : products.filter(
                            p => p.category === category
                        )
                );
            });

        renderCart();
    }

    const registrationForm =
        document.getElementById("registration-form");

    if (registrationForm) {
        registrationForm.addEventListener(
            "submit",
            registerUser
        );
    }
});
