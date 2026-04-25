const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Create uploads directory
if (!fs.existsSync('./uploads')) {
  fs.mkdirSync('./uploads', { recursive: true });
}

// Multer config for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './uploads');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// MySQL pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'greenplatter',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Auth middleware
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access denied' });

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.userId = verified.userId;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// ============ AUTH ROUTES ============

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, phone, 'customer']
    );

    const userId = result.insertId;
    const token = jwt.sign({ userId }, process.env.JWT_SECRET || 'secret');

    res.status(201).json({
      token,
      user: { id: userId, name, email, phone, role: 'customer' },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) return res.status(401).json({ message: 'Invalid credentials' });

    const user = rows[0];
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'secret');

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ CATEGORY ROUTES ============

app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM categories');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ DISH ROUTES ============

app.get('/api/dishes', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT d.*, c.name as categoryName 
      FROM dishes d 
      LEFT JOIN categories c ON d.category = c.id
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/dishes/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT d.*, c.name as categoryName 
       FROM dishes d 
       LEFT JOIN categories c ON d.category = c.id 
       WHERE d.id = ?`,
      [req.params.id]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ ORDER ROUTES ============

app.get('/api/orders', authenticate, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT o.*, u.name as userName 
      FROM orders o 
      JOIN users u ON o.user_id = u.id 
      ORDER BY o.created_at DESC
    `);

    for (let order of rows) {
      const [items] = await pool.execute(
        `SELECT oi.*, d.name as dishName, d.price 
         FROM order_items oi 
         JOIN dishes d ON oi.dish_id = d.id 
         WHERE oi.order_id = ?`,
        [order.id]
      );
      order.items = items;
    }

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/orders/my', authenticate, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC`,
      [req.userId]
    );

    for (let order of rows) {
      const [items] = await pool.execute(
        `SELECT oi.*, d.name as dishName, d.price 
         FROM order_items oi 
         JOIN dishes d ON oi.dish_id = d.id 
         WHERE oi.order_id = ?`,
        [order.id]
      );
      order.items = items;
    }

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/orders', authenticate, async (req, res) => {
  try {
    const { items, totalAmount } = req.body;

    const [result] = await pool.execute(
      'INSERT INTO orders (user_id, total_amount, status) VALUES (?, ?, ?)',
      [req.userId, totalAmount, 'pending']
    );

    const orderId = result.insertId;

    for (const item of items) {
      await pool.execute(
        'INSERT INTO order_items (order_id, dish_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.dish, item.quantity, item.price]
      );
    }

    const [order] = await pool.execute('SELECT * FROM orders WHERE id = ?', [orderId]);
    res.status(201).json(order[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/orders/:id', async (req, res) => {
  try {
    const { status } = req.body;
    await pool.execute('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    const [rows] = await pool.execute('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ RESERVATION ROUTES ============

app.get('/api/reservations', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT r.*, u.name as userName 
      FROM reservations r 
      JOIN users u ON r.user_id = u.id 
      ORDER BY r.date DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/reservations/my', authenticate, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM reservations WHERE user_id = ? ORDER BY date DESC',
      [req.userId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/reservations', authenticate, async (req, res) => {
  try {
    const { name, phone, guests, date } = req.body;
    const [result] = await pool.execute(
      'INSERT INTO reservations (user_id, name, phone, guests, date) VALUES (?, ?, ?, ?, ?)',
      [req.userId, name, phone, guests, date]
    );
    const [rows] = await pool.execute('SELECT * FROM reservations WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Initialize DB tables
app.get('/api/init-db', async (req, res) => {
  try {
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        role ENUM('customer','admin','chef','waiter') DEFAULT 'customer',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS categories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        image VARCHAR(255)
      )
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS dishes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        price DECIMAL(10,2) NOT NULL,
        image VARCHAR(255),
        category INT,
        FOREIGN KEY (category) REFERENCES categories(id)
      )
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        total_amount DECIMAL(10,2) NOT NULL,
        status ENUM('pending','processing','ready','completed','cancelled') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT,
        dish_id INT,
        quantity INT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (dish_id) REFERENCES dishes(id)
      )
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS reservations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        guests INT NOT NULL,
        date DATETIME NOT NULL,
        status ENUM('pending','confirmed','cancelled') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    // Insert sample data
    const [catCount] = await pool.execute('SELECT COUNT(*) as count FROM categories');
    if (catCount[0].count === 0) {
      await pool.execute("INSERT INTO categories (name) VALUES ('Appetizers'), ('Main Course'), ('Desserts'), ('Beverages')");
      await pool.execute(`
        INSERT INTO dishes (name, description, price, image, category) VALUES 
        ('Grilled Salmon', 'Fresh Atlantic salmon with lemon butter sauce', 24.99, 'salmon.jpg', 2),
        ('Chicken Curry', 'Spicy Indian curry with rice', 18.99, 'curry.jpg', 2),
        ('Caesar Salad', 'Crispy romaine with parmesan', 12.99, 'salad.jpg', 1),
        ('Chocolate Cake', 'Rich chocolate cake with frosting', 8.99, 'cake.jpg', 3),
        ('Iced Tea', 'Freshly brewed iced tea', 3.99, 'tea.jpg', 4)
      `);
    }

    res.json({ message: 'Database initialized successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});