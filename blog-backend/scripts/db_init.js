require("dotenv").config();

const mongoose = require("mongoose");
const { EJSON } = require("bson");
const fs = require("fs");
const path = require("path");

const MONGO_URI = process.env.MONGODB_URI;
const DATA_DIR = path.join(__dirname, "../mongodb-export/blog_db_test");

if (!MONGO_URI) {
  console.error(" Missing MONGODB_URI");
  process.exit(1);
}

async function importCollections() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith(".json"));

    for (const file of files) {
      const collectionName = path.basename(file, ".json");
      const filePath = path.join(DATA_DIR, file);

      const raw = fs.readFileSync(filePath, "utf8");

      
      const documents = EJSON.parse(raw);

      if (!Array.isArray(documents) || documents.length === 0) {
        console.warn(`Skipping ${file}: invalid or empty`);
        continue;
      }

      
      const schema = new mongoose.Schema({}, { strict: false });
      const Model =
        mongoose.models[collectionName] ||
        mongoose.model(collectionName, schema, collectionName);

      

      await Model.insertMany(documents, { ordered: false });

      console.log(
        `Imported ${documents.length} docs into "${collectionName}"`
      );
    }
  } catch (err) {
    console.error(" Import failed:", err);
  } finally {
    await mongoose.disconnect();
  }
}

importCollections();
