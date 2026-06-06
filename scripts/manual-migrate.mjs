import postgres from "postgres";
import dotenv from "dotenv";

dotenv.config();

const sql = postgres(process.env.DATABASE_URL, { prepare: false });

async function main() {
    console.log("Applying manual migration...");
    try {
        await sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "department" text`;
        await sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "organization" text`;
        console.log("Migration applied successfully!");
    } catch (err) {
        console.error("Migration failed:", err);
    } finally {
        await sql.end();
    }
}

main();
