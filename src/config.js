const mongoose = require("mongoose");

const connectToDatabase = async () => {
  return await mongoose.connect("mongodb://127.0.0.1:27017/constems-ai");
};

module.exports = { connectToDatabase };
