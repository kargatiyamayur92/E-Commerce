import dotenv from 'dotenv'
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";
dotenv.config()

const adapter = new PrismaPg({
    host: process.env.DATABASE_HOST as string,
    port: Number(process.env.DATABASE_PORT) || 5432,
    user: process.env.DATABASE_USER as string,
    password: process.env.DATABASE_PASSWORD as string,
    database: process.env.DATABASE_NAME as string,
});

const prisma = new PrismaClient({ adapter });

export default prisma;
