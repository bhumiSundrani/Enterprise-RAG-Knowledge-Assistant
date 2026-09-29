import express from "express";
import cors from "cors";
import router from "./routes/index";
import { errorHandler } from "./middlewares/errorHandler.middleware";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import { logger } from "./utils/logger";
import { env } from "./config/env";

const app = express();
app.use(pinoHttp({
  logger,
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "req.headers['set-cookie']",
    ],
    censor: "[REDACTED]",
  },
}));
app.use(helmet())
app.use(cors(
  {
    credentials: true,
    origin: env.FRONTEND_URL,
  }
));
app.use(compression())
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api", router);
// Routes
app.get("/", (_, res) => {
  res.status(200).json({
    success: true,
    message: "Backend Running",
  });
});

app.use("/api", router);
app.use(errorHandler);

export default app;

