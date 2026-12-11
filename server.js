 const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

// Позволяем серверу принимать JSON и отдавать статические файлы из папки public
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Имитация базы данных товаров для футзала
const products = [
    {
        id: 1,
        name: "Joma Top Flex Rebound",
        category: "Футзалки",
        price: 8500,
        image: "https://images.unsplash.com/photo-1511886929837-354d827aae26?auto=format&fit=crop&w=500&q=80",
        desc: "Натуральная кожа, подошва с высокой амортизацией для паркета."
    },
    {
        id: 2,
        name: "Nike Lunar Gato II",
        category: "Футзалки",
        price: 10200,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=500&q=80",
        desc: "Легкие футзалки с мягкой передней частью и отличным сцеплением."
    },
    {
        id: 3,
        name: "Select Futsal Master",
        category: "Мячи",
        price: 4200,
        image: "https://images.unsplash.com/photo-1614632537423-1e6c2e7e0aab?auto=format&fit=crop&w=500&q=80",
        desc: "Мяч с низким отскоком, одобренный FIFA Quality Pro."
    },
    {
        id: 4,
        name: "Щитки с защитой голеностопа",
        category: "Экипировка",
        price: 1800,
        image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=500&q=80",
        desc: "Легкие пластиковые щитки с мягкой подкладкой."
    }
];

// Временное хранилище заказов (в реальном проекте здесь будет база данных)
const orders = [];

// API: Получить список всех товаров
app.get('/api/products', (req, res) => {
    res.json(products);
});

// API: Оформить заказ
app.post('/api/orders', (req, res) => {
    const { customerName, phone, items, total } = req.body;

    if (!customerName || !phone || !items || items.length === 0) {
        return res.status(400).json({ message: "Заполните все данные и добавьте товары!" });
    }

    const newOrder = {
        id: orders.length + 1,
        date: new Date().toLocaleString(),
        customerName,
        phone,
        items,
        total
    };

    orders.push(newOrder);
    console.log("🔥 НОВЫЙ ЗАКАЗ:", newOrder); // Заказ выведется в консоль VS Code

    res.status(201).json({ message: "Заказ успешно оформлен!", orderId: newOrder.id });
});

app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
});