const express = require("express");
const path = require("path");
const { MongoClient } = require("mongodb");

const app = express();
const port = process.env.PORT || 3000;
const workshopRoot = path.join(__dirname, "..");

// Use local MongoDB by default, or set MONGO_URI for MongoDB Atlas
const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
const dbName = "workshopDB";

app.use(express.json());
app.use(express.static(workshopRoot));

let db;

async function connectDB() {
  const client = new MongoClient(mongoUri);
  await client.connect();
  db = client.db(dbName);
  console.log(`Connected to MongoDB (${dbName})`);
}

app.get("/", (req, res) => {
  res.sendFile(
    path.join(
      workshopRoot,
      "css",
      "layouts",
      "responsive media query",
      "webpage_responsive.html"
    )
  );
});

app.get("/test-ui", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Save a visitor's contact form submission permanently in MongoDB
app.post("/contact", async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res
        .status(400)
        .json({ error: "Name, email, and message are required." });
    }
    const entry = { name, email, message, createdAt: new Date() };
    const result = await db.collection("contacts").insertOne(entry);
    res.status(201).json({ ok: true, insertedId: result.insertedId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// View all saved contact form submissions
app.get("/contacts", async (req, res) => {
  try {
    const contacts = await db
      .collection("contacts")
      .find()
      .sort({ createdAt: -1 })
      .toArray();
    res.json(contacts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Quick browser test route: inserts a sample user and returns all users
app.get("/test", async (req, res) => {
  try {
    const sampleUser = {
      name: "Test User",
      createdAt: new Date(),
    };
    const result = await db.collection("users").insertOne(sampleUser);
    const allUsers = await db.collection("users").find().toArray();
    res.json({
      message: "Inserted test user into MongoDB!",
      insertedId: result.insertedId,
      totalUsers: allUsers.length,
      users: allUsers,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all users from MongoDB
app.get("/users", async (req, res) => {
  try {
    const users = await db.collection("users").find().toArray();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add a new user to MongoDB
app.post("/users", async (req, res) => {
  try {
    const result = await db.collection("users").insertOne(req.body);
    res.status(201).json({ insertedId: result.insertedId, data: req.body });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server is running at http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err.message);
    console.error(
      "Make sure MongoDB is running locally on 127.0.0.1:27017 or set MONGO_URI."
    );
    process.exit(1);
  });
