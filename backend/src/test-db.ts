
import "dotenv/config";
import {prisma} from "./shared/lib/prisma.js";

async function main() {
    try {
        await prisma.$connect();

        console.log("Database connected successfully!");
    } catch (error) {
        console.error("Database connection failed:", error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
