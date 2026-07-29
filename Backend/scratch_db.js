const mongoose = require('mongoose');
require('dotenv').config();

async function checkDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    // Load music model
    const musicSchema = new mongoose.Schema({
      title: String,
      url: String,
      artist: mongoose.Schema.Types.ObjectId
    });
    const musicModel = mongoose.models.music || mongoose.model("music", musicSchema);

    const tracks = await musicModel.find();
    console.log("Tracks in DB:", JSON.stringify(tracks, null, 2));

    await mongoose.disconnect();
  } catch (err) {
    console.error("Error:", err);
  }
}

checkDB();
