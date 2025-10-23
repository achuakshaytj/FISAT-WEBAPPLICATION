import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/fisat";


app.use(cors());
app.use(express.json());

// Connect to MongoDB
async function connectDB() {
  try {
    console.log(MONGO_URI);
    mongoose.set("strictQuery", true);
    await mongoose.connect(MONGO_URI, {
      dbName: process.env.MONGO_DB || undefined,
    });
    
    // eslint-disable-next-line no-console
    console.log("MongoDB connected");
  } catch (err) {
    // eslint-disable-next-line no-console
    
  }
}

// Health endpoint
app.get("/api/health", async (_req, res) => {
  const state = mongoose.connection.readyState; // 0=disconnected,1=connected,2=connecting,3=disconnecting
  res.json({ ok: true, dbState: state });
});

// Example: simple items collection
const ItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
  },
  { timestamps: true }
);
const Item = mongoose.models.Item || mongoose.model("Item", ItemSchema);

app.get("/api/items", async (_req, res) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch items" });
  }
});

app.post("/api/items", async (req, res) => {
  try {
    const item = await Item.create({ name: req.body?.name });
    res.status(201).json(item);
  } catch (e) {
    res.status(400).json({ error: "Failed to create item" });
  }
});
console.log(MONGO_URI);
// Start server
//connectDB().then(() => {
  //app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    //console.log(`API server listening on http://localhost:${PORT}`);
  //});
//});
