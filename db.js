// fungsi prisma
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Debug: cek apakah URL terbaca
console.log("DATABASE_URL loaded:", process.env.DATABASE_URL ? "Yes" : "No");

// Buat instance PrismaClient
const prisma = new PrismaClient();

export default prisma;
