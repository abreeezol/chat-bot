import 'dotenv/config';
import { drizzle } from 'drizzle-orm/postgres-js';
import { eq } from 'drizzle-orm';
import { fileTable } from './db/schema';
  
const db = drizzle(process.env.DATABASE_URL!);

export const insetFile = async (file_name: string, file_key: string) => {
  await db.insert(fileTable).values({
    file_name,
    file_key,
  });
}

export const getFiles = async () => {
  return await db.select().from(fileTable);
}