import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

// import { connectRedis } from "./config/redis";
// import { connectRabbitMQ } from "./config/rabbitmq";
import { authRoutes } from "./routes/auth.js";
import { loadEnvironment } from "./config/env.config.js";

loadEnvironment();

const app = express();

app.use(
  cors({
    origin: `${process.env.CLIENT_HOST}:${process.env.CLIENT_PORT}`,
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser() as any);

app.use("/api/auth", authRoutes);

app.get("/health", (req, res) => {
  res.json({ status: "OK", service: "auth-microservice" });
});

new RedisService();

const bootstrap = async () => {
  try {
    // await Promise.all([connectRedis(), connectRabbitMQ()]);

    app.listen(process.env.AUTH_SERVICE_PORT, () => {
      console.log(
        `Auth microservice successfully started on port ${process.env.AUTH_SERVICE_PORT}`,
      );
    });
  } catch (error) {
    console.error("Auth microservice failed:", error);
    process.exit(1);
  }
};

bootstrap();
