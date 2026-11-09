const express = require("express");
const app = express();
const dotenv = require("dotenv");

dotenv.config();

const { connectToDatabase } = require("./config");
const cors = require("cors");
const routes = require("./routes");
const { notFound } = require("./middlewares/notFound.middleware");
const { errorHandler } = require("./middlewares/error.middleware");

const PORT_NUMBER = process.env.PORT;

connectToDatabase()
  .then(() => console.log("Connect to database successfully"))
  .catch((error) => console.log("Error while connecting to database: ", error));

app.use(cors({ origin: "*" }));
app.use(express.json());
app.use("/api", routes);
app.use(notFound);
app.use(errorHandler);

app.listen(PORT_NUMBER, () => {
  console.log(`Server started at port: ${PORT_NUMBER}`);
});
