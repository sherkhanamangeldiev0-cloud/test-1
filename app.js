let allProducts = [];
let cart = [];

const grid = document.getElementById('products-grid');
const cartCount = document.getElementById('cart-count');
const cartModal = document.getElementById('cart-modal');
const cartItemsContainer = document.getElementById('cart-items');
const totalPriceEl = document.getElementById('total-price');

// 1. Загружаем товары с бэкенда при открытии страницы
async function loadProducts() {
    const res = await fetch('/api/products');
    allProducts = await res.json();
    renderProducts(allProducts);
}

// 2. Отрисовка карточек товаров
function renderProducts(products) {
    grid.innerHTML = '';
    products.forEach(p => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <img src="${p.image}" alt="${p.name}">
            <div class="card-body">
                <span class="card-cat">${p.category}</span>
                <h3 class="card-title">${p.name}</h3>
                <p class="card-desc">${p.desc}</p>
                <div class="card-footer">
                    <span class="price">${p.price} сом</span>
                    <button class="add-btn" onclick="addToCart(${p.id})">В корзину</button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// 3. Фильтрация по категориям
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelector('.filter-btn.active').classList.remove('active');
        e.target.classList.add('active');
        
        const category = e.target.dataset.category;
        if (category === 'Все') {
            renderProducts(allProducts);
        } else {
            renderProducts(allProducts.filter(p => p.category === category));
        }
    });
});

// 4. Добавление в корзину
function addToCart(id) {
    const product = allProducts.find(p => p.id === id);
    cart.push(product);
    cartCount.textContent = cart.length;
}

// 5. Управление окном корзины
document.getElementById('cart-btn').onclick = () => {
    renderCart();
    cartModal.classList.remove('hidden');
};
document.getElementById('close-modal').onclick = () => cartModal.classList.add('hidden');

function renderCart() {
    cartItemsContainer.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p>Корзина пока пуста</p>';
    } else {
        cart.forEach((item, index) => {
            total += item.price;
            cartItemsContainer.innerHTML += `
                <div class="cart-item">
                    <span>${item.name}</span>
                    <span>${item.price} сом <button onclick="removeFromCart(${index})" style="color:red; border:none; background:none; cursor:pointer;">✖</button></span>
                </div>
            `;
        });
    }
    totalPriceEl.textContent = total;
}

function removeFromCart(index) {
    cart.splice(index, 1);
    cartCount.textContent = cart.length;
    renderCart();
}

// 6. Отправка заказа на сервер (POST запрос)
document.getElementById('order-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (cart.length === 0) return alert('Добавьте товары в корзину!');

    const orderData = {
        customerName: document.getElementById('customer-name').value,
        phone: document.getElementById('customer-phone').value,
        items: cart,
        total: Number(totalPriceEl.textContent)
    };

    const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
    });

    const result = await res.json();
    if (res.ok) {
        alert(`${result.message} Номер заказа: #${result.orderId}`);
        cart = [];
        cartCount.textContent = 0;
        cartModal.classList.add('hidden');
        e.target.reset();
    } else {
        alert(result.message);
    }
});

loadProducts();