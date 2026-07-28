import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import router from "./routes/index";
import {createCollectionIfNotExists} from "./services/db.service";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
app.use(cors());
app.use(express.json());
app.use("/api", router);
createCollectionIfNotExists();

app.get("/", (_, res) => {
  res.send("Backend Running");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});