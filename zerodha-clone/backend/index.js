require("dotenv").config();

const path = require("path");
const { randomBytes } = require("node:crypto");

const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const PORT = process.env.PORT || 3002;
const uri = process.env.MONGO_URL;
const JWT_SECRET = process.env.JWT_SECRET || randomBytes(32).toString("hex");

const app = express();

app.use(cors());
app.use(bodyParser.json());

const dashboardBuild = path.join(__dirname, "..", "dashboard", "build");
const frontendBuild = path.join(__dirname, "..", "frontend", "build");

app.use("/dashboard", express.static(dashboardBuild));
app.get("/dashboard", (req, res) => {
  res.sendFile(path.join(dashboardBuild, "index.html"));
});

app.get("/", (req, res) => {
  res.sendFile(path.join(frontendBuild, "index.html"));
});

// ============================================================
// In-memory data storage
// ============================================================

// The clone is runnable out of the box with its bundled demo data. Enable a
// database explicitly with USE_MONGO=true when a reachable MONGO_URL exists.
let useInMemory = process.env.USE_MONGO !== "true" || !uri || uri === "<<your_mongoDB_url_here>>";

// Users store
let inMemoryUsers = [
  {
    _id: "user1",
    username: "RK1234",
    email: "demo@zerodha.com",
    password: bcrypt.hashSync("demo123", 10),
    name: "Rahul Kumar",
    createdAt: new Date(),
  },
];

// Holdings data
let inMemoryHoldings = [
  { name: "BHARTIARTL", qty: 2, avg: 538.05, price: 541.15, net: "+0.58%", day: "+2.99%" },
  { name: "HDFCBANK", qty: 2, avg: 1383.4, price: 1522.35, net: "+10.04%", day: "+0.11%" },
  { name: "HINDUNILVR", qty: 1, avg: 2335.85, price: 2417.4, net: "+3.49%", day: "+0.21%" },
  { name: "INFY", qty: 1, avg: 1350.5, price: 1555.45, net: "+15.18%", day: "-1.60%", isLoss: true },
  { name: "ITC", qty: 5, avg: 202.0, price: 207.9, net: "+2.92%", day: "+0.80%" },
  { name: "KPITTECH", qty: 5, avg: 250.3, price: 266.45, net: "+6.45%", day: "+3.54%" },
  { name: "M&M", qty: 2, avg: 809.9, price: 779.8, net: "-3.72%", day: "-0.01%", isLoss: true },
  { name: "RELIANCE", qty: 1, avg: 2193.7, price: 2112.4, net: "-3.71%", day: "+1.44%" },
  { name: "SBIN", qty: 4, avg: 324.35, price: 430.2, net: "+32.63%", day: "-0.34%", isLoss: true },
  { name: "SGBMAY29", qty: 2, avg: 4727.0, price: 4719.0, net: "-0.17%", day: "+0.15%" },
  { name: "TATAPOWER", qty: 5, avg: 104.2, price: 124.15, net: "+19.15%", day: "-0.24%", isLoss: true },
  { name: "TCS", qty: 1, avg: 3041.7, price: 3194.8, net: "+5.03%", day: "-0.25%", isLoss: true },
  { name: "WIPRO", qty: 4, avg: 489.3, price: 577.75, net: "+18.08%", day: "+0.32%" },
];

// Positions data
let inMemoryPositions = [
  { product: "CNC", name: "EVEREADY", qty: 2, avg: 316.27, price: 312.35, net: "+0.58%", day: "-1.24%", isLoss: true },
  { product: "CNC", name: "JUBLFOOD", qty: 1, avg: 3124.75, price: 3082.65, net: "+10.04%", day: "-1.35%", isLoss: true },
];

// Orders store
let inMemoryOrders = [];

// Funds store
let inMemoryFunds = {
  availableMargin: 4043.10,
  usedMargin: 3757.30,
  availableCash: 4043.10,
  openingBalance: 4043.10,
  payin: 4064.00,
  span: 0,
  deliveryMargin: 0,
  exposure: 0,
  optionsPremium: 0,
  collateralLiquid: 0,
  collateralEquity: 0,
  totalCollateral: 0,
};

// Transaction history
let inMemoryTransactions = [];

// ============================================================
// JWT Middleware
// ============================================================

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Access denied. No token provided." });

  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(403).json({ error: "Invalid or expired token." });
  }
};

// ============================================================
// AUTH ROUTES
// ============================================================

// Signup
app.post("/api/signup", async (req, res) => {
  try {
    const { username, email, password, name } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: "All fields are required." });
    }

    // Check duplicate
    const exists = inMemoryUsers.find(
      (u) => u.email === email || u.username === username
    );
    if (exists) {
      return res.status(400).json({ error: "User already exists with this email or username." });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const newUser = {
      _id: "user" + (inMemoryUsers.length + 1),
      username,
      email,
      password: hashedPassword,
      name: name || username,
      createdAt: new Date(),
    };
    inMemoryUsers.push(newUser);

    const token = jwt.sign(
      { _id: newUser._id, username: newUser.username, email: newUser.email, name: newUser.name },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    console.log(`New user registered: ${username} (${email})`);
    res.status(201).json({
      message: "User created successfully!",
      token,
      user: { _id: newUser._id, username: newUser.username, email: newUser.email, name: newUser.name },
    });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ error: "Server error." });
  }
});

// Login
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const user = inMemoryUsers.find((u) => u.email === email);
    if (!user) {
      return res.status(400).json({ error: "Invalid email or password." });
    }

    const validPassword = bcrypt.compareSync(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: "Invalid email or password." });
    }

    const token = jwt.sign(
      { _id: user._id, username: user.username, email: user.email, name: user.name },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    console.log(`User logged in: ${user.username}`);
    res.json({
      message: "Login successful!",
      token,
      user: { _id: user._id, username: user.username, email: user.email, name: user.name },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Server error." });
  }
});

// Verify token
app.get("/api/verify", authenticateToken, (req, res) => {
  res.json({ valid: true, user: req.user });
});

// ============================================================
// DATA ROUTES (Protected)
// ============================================================

app.get("/allHoldings", authenticateToken, async (req, res) => {
  if (useInMemory) return res.json(inMemoryHoldings);
  const { HoldingsModel } = require("./model/HoldingsModel");
  let allHoldings = await HoldingsModel.find({});
  res.json(allHoldings);
});

app.get("/allPositions", authenticateToken, async (req, res) => {
  if (useInMemory) return res.json(inMemoryPositions);
  const { PositionsModel } = require("./model/PositionsModel");
  let allPositions = await PositionsModel.find({});
  res.json(allPositions);
});

app.post("/newOrder", authenticateToken, async (req, res) => {
  const order = {
    name: req.body.name,
    qty: req.body.qty,
    price: req.body.price,
    mode: req.body.mode,
    user: req.user.username,
    timestamp: new Date(),
  };

  if (useInMemory) {
    inMemoryOrders.push(order);
    console.log("New order:", order);
    return res.json({ message: "Order saved!", order });
  }

  const { OrdersModel } = require("./model/OrdersModel");
  let newOrder = new OrdersModel(order);
  await newOrder.save();
  res.json({ message: "Order saved!", order });
});

app.get("/allOrders", authenticateToken, async (req, res) => {
  if (useInMemory) return res.json(inMemoryOrders);
  const { OrdersModel } = require("./model/OrdersModel");
  let allOrders = await OrdersModel.find({});
  res.json(allOrders);
});

// ============================================================
// FUNDS ROUTES (Protected)
// ============================================================

// Get funds data
app.get("/api/funds", authenticateToken, (req, res) => {
  res.json({
    funds: inMemoryFunds,
    transactions: inMemoryTransactions.slice(-20).reverse(),
  });
});

// Add funds
app.post("/api/funds/add", authenticateToken, (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0) {
    return res.status(400).json({ error: "Invalid amount" });
  }
  if (amount > 1000000) {
    return res.status(400).json({ error: "Maximum deposit is ₹10,00,000" });
  }

  inMemoryFunds.availableMargin += amount;
  inMemoryFunds.availableCash += amount;
  inMemoryFunds.payin += amount;

  const txn = {
    id: "TXN" + Date.now(),
    type: "DEPOSIT",
    amount,
    status: "Completed",
    timestamp: new Date(),
    user: req.user.username,
  };
  inMemoryTransactions.push(txn);

  console.log(`💰 Funds added: ₹${amount} by ${req.user.username}`);
  res.json({ message: `₹${amount.toLocaleString()} added successfully!`, funds: inMemoryFunds, transaction: txn });
});

// Withdraw funds
app.post("/api/funds/withdraw", authenticateToken, (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0) {
    return res.status(400).json({ error: "Invalid amount" });
  }
  if (amount > inMemoryFunds.availableCash) {
    return res.status(400).json({ error: `Insufficient funds. Available: ₹${inMemoryFunds.availableCash.toFixed(2)}` });
  }

  inMemoryFunds.availableMargin -= amount;
  inMemoryFunds.availableCash -= amount;

  const txn = {
    id: "TXN" + Date.now(),
    type: "WITHDRAWAL",
    amount,
    status: "Completed",
    timestamp: new Date(),
    user: req.user.username,
  };
  inMemoryTransactions.push(txn);

  console.log(`💸 Funds withdrawn: ₹${amount} by ${req.user.username}`);
  res.json({ message: `₹${amount.toLocaleString()} withdrawn successfully!`, funds: inMemoryFunds, transaction: txn });
});

// Single-origin web app serving
app.use(express.static(frontendBuild));
app.get("/dashboard/*", (req, res) => {
  res.sendFile(path.join(dashboardBuild, "index.html"));
});
app.get("*", (req, res) => {
  res.sendFile(path.join(frontendBuild, "index.html"));
});

// ============================================================
// Start Server
// ============================================================

app.listen(PORT, () => {
  console.log(`\n🚀 Backend API running on http://localhost:${PORT}`);
  console.log(`📡 Auth endpoints: POST /api/signup, POST /api/login, GET /api/verify`);
  console.log(`📊 Data endpoints: GET /allHoldings, GET /allPositions, POST /newOrder, GET /allOrders`);
  console.log(`💰 Funds endpoints: GET /api/funds, POST /api/funds/add, POST /api/funds/withdraw`);

  if (useInMemory) {
    console.log(`\n💾 Running with IN-MEMORY data`);
    console.log(`   Demo login: demo@zerodha.com / demo123`);
    console.log(`   Holdings: ${inMemoryHoldings.length} stocks | Positions: ${inMemoryPositions.length} | Users: ${inMemoryUsers.length}`);
  } else {
    const mongoose = require("mongoose");
    mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 }).then(async () => {
      console.log("DB connected!");
      const { HoldingsModel } = require("./model/HoldingsModel");
      const { PositionsModel } = require("./model/PositionsModel");
      
      const hCount = await HoldingsModel.countDocuments({});
      if (hCount === 0) {
        await HoldingsModel.insertMany(inMemoryHoldings);
        console.log("Seed: inserted in-memory holdings to DB");
      }
      
      const pCount = await PositionsModel.countDocuments({});
      if (pCount === 0) {
        await PositionsModel.insertMany(inMemoryPositions);
        console.log("Seed: inserted in-memory positions to DB");
      }
    }).catch(err => {
      // A configured URI should not prevent the demo from running when the
      // database is temporarily unavailable (for example, on a fresh clone).
      useInMemory = true;
      console.warn("DB connection failed; using in-memory demo data:", err.message);
    });
  }
  console.log("");
});
