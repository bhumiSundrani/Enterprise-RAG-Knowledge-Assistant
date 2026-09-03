import { cleanEnv, str, port } from "envalid";
import dotenv from "dotenv";

dotenv.config();
export const env = cleanEnv(process.env, {
    PORT: port(),
    QDRANT_URL: str(),
    GEMINI_API_KEY: str(),
    MONGODB_URI: str(),
    GROQ_API_KEY: str(),
    JWT_ACCESS_SECRET: str(),
    JWT_REFRESH_SECRET: str(),
    S3_ACCESS_KEY_ID: str(),
    S3_SECRET_ACCESS_KEY: str(),
    S3_BUCKET_NAME: str(),
    S3_BUCKET_REGION: str(),
    JWT_ISSUER: str(),
    JWT_AUDIENCE: str(),
    NODE_ENV: str(),
    REDIS_URL: str(),
    RESEND_API_KEY: str(),
    EMAIL_FROM: str(),
    FRONTEND_URL: str(),
});