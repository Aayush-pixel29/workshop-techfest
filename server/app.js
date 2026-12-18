const express = require("express");
const path = require("path");
const { MongoClient } = require("mongodb");

const app = express();
const port = process.env.PORT || 3000;

// Use local MongoDB by default, or set MONGO_URI for MongoDB Atlas
const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
const dbName = "workshopDB";

app.use(express.json());

let db;

async function connectDB() {
  const client = new MongoClient(mongoUri);
  await client.connect();
  db = client.db(dbName);
  console.log(`Connected to MongoDB (${dbName})`);
}

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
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
