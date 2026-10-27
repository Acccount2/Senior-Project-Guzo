import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config(); 


mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log("Connected to MongoDB");
  testCollection();
})
.catch((err) => {
  console.error("MongoDB connection error:", err);
});

async function testCollection() {
  try {
    
    const SampleSchema = new mongoose.Schema({}, { strict: false });
    const Sample = mongoose.model("sample_collection", SampleSchema);

   
    const docs = await Sample.find({});
    console.log("📂 Documents in sample_collection:", docs);

   
    const newDoc = await Sample.create({ testField: "Hello ExploreEthiopia" });
    console.log("Inserted new doc:", newDoc);

   
    mongoose.connection.close();
  } catch (err) {
    console.error("Error during test:", err);
    mongoose.connection.close();
  }
}
