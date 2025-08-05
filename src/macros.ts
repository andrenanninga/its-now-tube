import { Database } from "bun:sqlite";

const db = new Database("./db.sqlite");
export const videos = await db.query("SELECT * FROM videos").all();
