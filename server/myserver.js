const express = require("express");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;
const workshopRoot = path.join(__dirname, "..");

app.use(express.static(workshopRoot));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/status", (req, res) => {
  res.json({ ok: true, server: "myserver.js", port });
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
