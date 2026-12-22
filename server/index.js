import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import { PORT, BASE_URL, JWT_SECRET } from "./config/env.js";
import urlRouter from "./routes/url.routes.js";
import authRouter from './routes/auth.routes.js'
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.use("/auth", authRouter); 
app.use("/", urlRouter);


app.use((err, req, res, next) => {
  console.error(err);

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON" });
  }

  return res.status(500).json({ error: "Internal server error" });
});


if(!BASE_URL){
    console.error("BASE_URL missing in .env");
    process.exit(1);
}

if(!JWT_SECRET){
    console.error("JWT_SECRET missing in .env");
    process.exit(1);
}
connectDB()
  .then(() =>
    app.listen(PORT, () => {
      console.log(`server is starting on port ${PORT}`);
    }),
  )