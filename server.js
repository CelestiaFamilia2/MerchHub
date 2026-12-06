// merch-kiosk/server.js
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'src')));

// Ensure 'storage' directory exists
const storageDir = path.join(__dirname, 'storage');
if (!fs.existsSync(storageDir)) {
    fs.mkdirSync(storageDir, { recursive: true });
}

const dbPath = path.join(storageDir, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error('SQLite Connection Error:', err.message);
    else console.log(`Connected to SQLite database: storage/database.sqlite`);
});

// Initialize Schema & Seed Data
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS students (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        pin TEXT NOT NULL,
        points INTEGER DEFAULT 0,
        balance REAL DEFAULT 0.0
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        price REAL NOT NULL,
        image TEXT,
        description TEXT,
        stock INTEGER DEFAULT 0
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS vouchers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        value REAL DEFAULT 0,
        pointsCost INTEGER NOT NULL,
        freeProductId TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS points_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        studentId TEXT NOT NULL,
        title TEXT NOT NULL,
        date TEXT NOT NULL,
        ref TEXT NOT NULL,
        points INTEGER NOT NULL,
        type TEXT NOT NULL
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS orders (
        ref TEXT PRIMARY KEY,
        studentId TEXT NOT NULL,
        total REAL NOT NULL,
        paymentMethod TEXT NOT NULL,
        status TEXT NOT NULL,
        date TEXT NOT NULL,
        items TEXT NOT NULL
    )`);

    // Seed Multi-Student Accounts
    db.get(`SELECT COUNT(*) as count FROM students`, (err, row) => {
        if (row && row.count === 0) {
            const students = [
                ['7230400', 'Alex Santos', '1234', 350, 1750.00],
                ['7230401', 'Kybel Pancho Manguilimotan', '1234', 520, 2500.00],
                ['7230402', 'Jade Lisondra', '1234', 280, 1200.00],
                ['7230403', 'James Pantinople', '1234', 190, 950.00],
                ['7230404', 'Rosejenel Garcia', '1234', 410, 1600.00]
            ];
            const stmt = db.prepare(`INSERT INTO students VALUES (?, ?, ?, ?, ?)`);
            students.forEach(s => stmt.run(s));
            stmt.finalize();
        }
    });

    // Seed 28 Distinct Products
    db.get(`SELECT COUNT(*) as count FROM products`, (err, row) => {
        if (row && row.count === 0) {
            const products = [
                ['p1', 'CTU Classic Navy Hoodie', 'Hoodies', 850, 'images/product-hoodie.jpg', 'Navy Blue • Size M', 12],
                ['p2', 'CTU Heavyweight Fleece Hoodie', 'Hoodies', 890, 'images/product-hoodie.jpg', 'Navy Blue • Size L', 8],
                ['p3', 'CTU Varsity Bomber Jacket', 'Hoodies', 1250, 'images/product-hoodie.jpg', 'Embroidered Crest • Size L', 5],
                ['p4', 'CTU Athletic Zip-Up Hoodie', 'Hoodies', 920, 'images/product-hoodie.jpg', 'Breathable Cotton • Size S', 14],
                ['p5', 'CTU Argao Campus Pullover', 'Hoodies', 850, 'images/product-hoodie.jpg', 'Limited Edition • Size XL', 6],
                ['p6', 'CTU All-Weather Windbreaker', 'Hoodies', 980, 'images/product-hoodie.jpg', 'Water Resistant • Size M', 10],

                ['p7', 'CTU Batch 1 T-shirt', 'T-Shirts', 350, 'images/product-shirt.jpg', 'Off-White Premium Cotton', 25],
                ['p8', 'CTU Core Crest Black Tee', 'T-Shirts', 350, 'images/product-shirt.jpg', 'Jet Black • Size M', 30],
                ['p9', 'CTU BSIT Department Shirt', 'T-Shirts', 380, 'images/product-shirt.jpg', 'Tech Edition • Size L', 20],
                ['p10', 'CTU Intramurals Dry-Fit Tee', 'T-Shirts', 320, 'images/product-shirt.jpg', 'Moisture Wicking • Size S', 18],
                ['p11', 'CTU Classic Pique Polo Shirt', 'T-Shirts', 450, 'images/product-shirt.jpg', 'Collared Uniform Style • Size M', 15],
                ['p12', 'CTU Minimalist Line-Art Tee', 'T-Shirts', 340, 'images/product-shirt.jpg', 'Soft Combed Cotton • Size L', 22],
                ['p13', 'CTU Technologist Pride Tee', 'T-Shirts', 360, 'images/product-shirt.jpg', 'Navy Print • Size XL', 16],
                ['p14', 'CTU Founding Year Graphic Tee', 'T-Shirts', 370, 'images/product-shirt.jpg', 'Vintage Wash • Size M', 19],

                ['p15', 'CTU Insulated Tumbler', 'Drinkware', 450, 'images/product-drinkware.jpg', '750ml Thermal Stainless Steel', 0],
                ['p16', 'CTU Matte Navy Vacuum Flask', 'Drinkware', 520, 'images/product-drinkware.jpg', '1000ml Hot & Cold', 14],
                ['p17', 'CTU Ceramic Campus Mug', 'Drinkware', 220, 'images/product-drinkware.jpg', '350ml with Coaster Lid', 28],
                ['p18', 'CTU Sports Hydration Bottle', 'Drinkware', 280, 'images/product-drinkware.jpg', 'BPA-Free Flip Cap', 24],
                ['p19', 'CTU Eco Bamboo Travel Mug', 'Drinkware', 480, 'images/product-drinkware.jpg', 'Sustainable Exterior', 9],
                ['p20', 'CTU Double-Wall Iced Cup', 'Drinkware', 350, 'images/product-drinkware.jpg', 'Includes Metal Straw', 17],

                ['p21', 'CTU A5 Dotted Notebook', 'Accessories', 120, 'images/product-notebook.jpg', 'Hardcover Dotted Grid', 40],
                ['p22', 'CTU Heavy Canvas Tote', 'Accessories', 280, 'images/product-tote.jpg', 'Heavy Canvas Utility Bag', 15],
                ['p23', 'CTU Woven ID Lanyard', 'Accessories', 150, 'images/product-accessory.jpg', 'Detachable Metal Clasp', 50],
                ['p24', 'CTU Enamel Lapel Pin Set', 'Accessories', 180, 'images/product-accessory.jpg', '3-Piece Crest Badges', 35],
                ['p25', 'CTU RFID-Blocking ID Holder', 'Accessories', 210, 'images/product-accessory.jpg', 'Synthetic Leather Case', 25],
                ['p26', 'CTU Extended Desk Mousepad', 'Accessories', 250, 'images/product-accessory.jpg', 'Stitched Anti-Fray Edges', 20],
                ['p27', 'CTU Embroidered Campus Cap', 'Accessories', 320, 'images/product-accessory.jpg', 'Adjustable Cotton Twill', 14],
                ['p28', 'CTU Vinyl Sticker Pack (10pcs)', 'Accessories', 90, 'images/product-accessory.jpg', 'Waterproof Laptop Decals', 60]
            ];
            const stmt = db.prepare(`INSERT INTO products VALUES (?, ?, ?, ?, ?, ?, ?)`);
            products.forEach(p => stmt.run(p));
            stmt.finalize();
        }
    });

    // Seed Vouchers
    db.get(`SELECT COUNT(*) as count FROM vouchers`, (err, row) => {
        if (row && row.count === 0) {
            const vouchers = [
                ['r1', '₱50 Off Store Voucher', 'discount', 50, 100, null],
                ['r2', '₱100 Off Apparel Voucher', 'discount', 100, 180, null],
                ['r3', '₱200 Mega Student Discount', 'discount', 200, 320, null],
                ['r4', 'Free CTU Woven Lanyard', 'free_item', 0, 80, 'p23'],
                ['r5', 'Free CTU Sticker Pack', 'free_item', 0, 60, 'p28']
            ];
            const stmt = db.prepare(`INSERT INTO vouchers VALUES (?, ?, ?, ?, ?, ?)`);
            vouchers.forEach(v => stmt.run(v));
            stmt.finalize();
        }
    });
});

// --- API ROUTES ---

app.post('/api/auth/login', (req, res) => {
    const { id, pin } = req.body;
    if (pin) {
        db.get(`SELECT * FROM students WHERE id = ? AND pin = ?`, [id, pin], (err, row) => {
            if (err) return res.status(500).json({ error: err.message });
            if (!row) return res.status(401).json({ error: 'Invalid Student ID or PIN.' });
            res.json(row);
        });
    } else {
        db.get(`SELECT * FROM students WHERE id = ?`, [id], (err, row) => {
            if (err) return res.status(500).json({ error: err.message });
            if (!row) return res.status(404).json({ error: 'Student ID not found in CTU registry.' });
            res.json(row);
        });
    }
});

app.post('/api/auth/register', (req, res) => {
    const { name, id, pin, points, balance } = req.body;
    db.run(
        `INSERT INTO students (id, name, pin, points, balance) VALUES (?, ?, ?, ?, ?)`,
        [id, name, pin, points || 100, balance || 1000.0],
        function(err) {
            if (err) return res.status(400).json({ error: 'Student ID already registered.' });
            db.get(`SELECT * FROM students WHERE id = ?`, [id], (err, student) => {
                res.json({ success: true, student });
            });
        }
    );
});

const activeSessions = {};
app.get('/api/mobile-sync/init', (req, res) => {
    const sessionToken = 'sess_' + Math.random().toString(36).substring(2);
    activeSessions[sessionToken] = { status: 'pending', student: null };
    res.json({ sessionToken });
});

app.post('/api/mobile-sync/complete', (req, res) => {
    const { sessionToken, student } = req.body;
    if (activeSessions[sessionToken]) {
        activeSessions[sessionToken] = { status: 'completed', student };
        return res.json({ success: true });
    }
    res.status(404).json({ error: 'Session expired or invalid.' });
});

app.get('/api/mobile-sync/poll/:token', (req, res) => {
    const token = req.params.token;
    if (activeSessions[token]) {
        res.json(activeSessions[token]);
    } else {
        res.json({ status: 'expired' });
    }
});

// Product Catalog & Admin CRUD Routes
app.get('/api/products', (req, res) => {
    db.all(`SELECT * FROM products`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/products', (req, res) => {
    const { id, name, category, price, image, description, stock } = req.body;
    const prodId = id || `p_${Date.now()}`;
    const numericPrice = Number(price) || 0;
    const numericStock = Math.max(0, parseInt(stock, 10) || 0);

    if (!name || !category) {
        return res.status(400).json({ error: 'Product name and category are required.' });
    }

    db.run(
        `INSERT INTO products (id, name, category, price, image, description, stock) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            prodId,
            name,
            category,
            numericPrice,
            image || 'images/product-hoodie.jpg',
            description || '',
            numericStock
        ],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            db.get(`SELECT * FROM products WHERE id = ?`, [prodId], (err, row) => {
                if (err) return res.status(500).json({ error: err.message });
                res.status(201).json(row);
            });
        }
    );
});

app.put('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const { name, category, price, image, description, stock } = req.body;

    db.get(`SELECT * FROM products WHERE id = ?`, [id], (err, existing) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!existing) return res.status(404).json({ error: 'Product not found.' });

        const updatedName = name !== undefined ? name : existing.name;
        const updatedCategory = category !== undefined ? category : existing.category;
        const updatedPrice = price !== undefined ? Number(price) : existing.price;
        const updatedImage = image !== undefined ? image : existing.image;
        const updatedDesc = description !== undefined ? description : existing.description;
        const updatedStock = stock !== undefined ? Math.max(0, parseInt(stock, 10)) : existing.stock;

        db.run(
            `UPDATE products
             SET name = ?, category = ?, price = ?, image = ?, description = ?, stock = ?
             WHERE id = ?`,
            [updatedName, updatedCategory, updatedPrice, updatedImage, updatedDesc, updatedStock, id],
            function (err) {
                if (err) return res.status(500).json({ error: err.message });
                db.get(`SELECT * FROM products WHERE id = ?`, [id], (err, row) => {
                    if (err) return res.status(500).json({ error: err.message });
                    res.json(row);
                });
            }
        );
    });
});

app.delete('/api/products/:id', (req, res) => {
    const { id } = req.params;

    db.run(`DELETE FROM products WHERE id = ?`, [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Product not found.' });
        res.json({ success: true, deletedId: id });
    });
});

app.get('/api/vouchers', (req, res) => {
    db.all(`SELECT * FROM vouchers`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/students/:id/topup', (req, res) => {
    const amount = req.body.amount || 500;
    const bonusPoints = 10;
    const studentId = req.params.id;

    db.run(
        `UPDATE students SET balance = balance + ?, points = points + ? WHERE id = ?`,
        [amount, bonusPoints, studentId],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            const dateStr = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
            db.run(
                `INSERT INTO points_history (studentId, title, date, ref, points, type) VALUES (?, ?, ?, ?, ?, ?)`,
                [studentId, 'Account balance top-up', dateStr, `TOPUP-₱${amount}`, bonusPoints, 'earn']
            );
            db.get(`SELECT * FROM students WHERE id = ?`, [studentId], (err, student) => {
                res.json(student);
            });
        }
    );
});

app.get('/api/students/:id/activity', (req, res) => {
    const studentId = req.params.id;
    db.all(`SELECT * FROM points_history WHERE studentId = ? ORDER BY id DESC`, [studentId], (err, history) => {
        if (err) return res.status(500).json({ error: err.message });
        db.all(`SELECT * FROM orders WHERE studentId = ? ORDER BY date DESC`, [studentId], (err, orders) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ history, orders });
        });
    });
});

app.get('/api/orders', (req, res) => {
    db.all(`SELECT * FROM orders ORDER BY date DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/checkout', (req, res) => {
    const { studentId, paymentMethod, items, appliedReward } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'Cannot process checkout with an empty cart.' });
    }

    const refNo = `CTU-${Math.floor(10000000 + Math.random() * 90000000)}`;
    const dateStr = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

    const runCheckout = (studentRow, voucherRow, freeProductRow) => {
        const paidItems = items.filter(i => !i.isFreeReward && i.product);
        const subtotal = paidItems.reduce((sum, i) => sum + (Number(i.product.price) || 0) * (Number(i.qty) || 0), 0);

        let discount = 0;
        let pointsSpent = 0;

        if (voucherRow) {
            if (!studentRow) {
                return res.status(400).json({ error: 'Student login is required to redeem vouchers.' });
            }
            if (studentRow.points < voucherRow.pointsCost) {
                return res.status(400).json({ error: 'Insufficient points for selected voucher.' });
            }
            pointsSpent = voucherRow.pointsCost;
            if (voucherRow.type === 'discount') {
                discount = Number(voucherRow.value) || 0;
            }
        }

        const finalTotal = Math.max(0, subtotal - discount);

        if (studentRow && paymentMethod === 'rfid' && studentRow.balance < finalTotal) {
            return res.status(400).json({ error: 'Insufficient RFID balance.' });
        }

        db.serialize(() => {
            db.run('BEGIN TRANSACTION');

            const earnedPts = studentRow ? Math.floor(finalTotal * 0.02) : 0;

            if (studentRow) {
                db.run(
                    `UPDATE students
                     SET points = MAX(0, points - ? + ?),
                         balance = CASE WHEN ? = 'rfid' THEN MAX(0, balance - ?) ELSE balance END
                     WHERE id = ?`,
                    [pointsSpent, earnedPts, paymentMethod, finalTotal, studentRow.id]
                );

                if (pointsSpent > 0 && voucherRow) {
                    db.run(
                        `INSERT INTO points_history (studentId, title, date, ref, points, type) VALUES (?, ?, ?, ?, ?, ?)`,
                        [studentRow.id, `Redeemed ${voucherRow.name}`, dateStr, refNo, pointsSpent, 'deduct']
                    );
                }

                if (earnedPts > 0) {
                    db.run(
                        `INSERT INTO points_history (studentId, title, date, ref, points, type) VALUES (?, ?, ?, ?, ?, ?)`,
                        [studentRow.id, 'Campus store purchase', dateStr, refNo, earnedPts, 'earn']
                    );
                }
            }

            const finalOrderItems = [...paidItems];

            for (const item of paidItems) {
                db.run(
                    `UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?`,
                    [item.qty, item.product.id]
                );
            }

            if (voucherRow) {
                if (voucherRow.type === 'free_item' && freeProductRow) {
                    db.run(
                        `UPDATE products SET stock = MAX(0, stock - 1) WHERE id = ?`,
                        [freeProductRow.id]
                    );
                    finalOrderItems.push({
                        qty: 1,
                        isFreeReward: true,
                        product: {
                            id: freeProductRow.id,
                            name: `[Free Reward] ${freeProductRow.name}`,
                            image: freeProductRow.image,
                            description: `Redeemed via ${voucherRow.name}`,
                            price: 0
                        }
                    });
                } else {
                    finalOrderItems.push({
                        qty: 1,
                        isFreeReward: true,
                        product: {
                            id: voucherRow.id,
                            name: `[Voucher Applied] ${voucherRow.name}`,
                            image: 'images/product-accessory.jpg',
                            description: voucherRow.type === 'discount' ? `₱${discount.toFixed(2)} discount` : 'Loyalty reward',
                            price: 0
                        }
                    });
                }
            }

            let paymentMethodText = 'Student RFID Card';
            if (paymentMethod === 'ewallet') paymentMethodText = 'GCash / Maya E-Wallet (Paid via QR)';
            if (paymentMethod === 'cash') paymentMethodText = 'Campus Cash (Pay at Counter #1)';

            const status = paymentMethod === 'cash' ? 'Pending Cash Payment at Counter #1' : 'Ready for Pickup';

            db.run(
                `INSERT INTO orders VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [refNo, studentRow ? studentRow.id : 'GUEST', finalTotal, paymentMethodText, status, dateStr, JSON.stringify(finalOrderItems)]
            );

            db.run('COMMIT', (err) => {
                if (err) {
                    db.run('ROLLBACK');
                    return res.status(500).json({ error: err.message });
                }
                if (studentRow) {
                    db.get(`SELECT * FROM students WHERE id = ?`, [studentRow.id], (err, updatedStudent) => {
                        if (err) return res.status(500).json({ error: err.message });
                        res.json({ success: true, refNo, finalTotal, updatedStudent });
                    });
                } else {
                    res.json({ success: true, refNo, finalTotal });
                }
            });
        });
    };

    const loadVoucherAndProceed = (studentRow) => {
        if (!appliedReward || !appliedReward.id) {
            return runCheckout(studentRow, null, null);
        }
        db.get(`SELECT * FROM vouchers WHERE id = ?`, [appliedReward.id], (err, voucherRow) => {
            if (err) return res.status(500).json({ error: err.message });
            if (!voucherRow) return res.status(400).json({ error: 'Selected voucher does not exist.' });

            if (voucherRow.type === 'free_item' && voucherRow.freeProductId) {
                db.get(`SELECT * FROM products WHERE id = ?`, [voucherRow.freeProductId], (err, prodRow) => {
                    if (err) return res.status(500).json({ error: err.message });
                    return runCheckout(studentRow, voucherRow, prodRow || null);
                });
            } else {
                return runCheckout(studentRow, voucherRow, null);
            }
        });
    };

    if (studentId) {
        db.get(`SELECT * FROM students WHERE id = ?`, [studentId], (err, studentRow) => {
            if (err) return res.status(500).json({ error: err.message });
            if (!studentRow) return res.status(404).json({ error: 'Student not found.' });
            return loadVoucherAndProceed(studentRow);
        });
    } else {
        return loadVoucherAndProceed(null);
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Modular CTU Merch-Kiosk running at http://0.0.0.0:${PORT}`);
});