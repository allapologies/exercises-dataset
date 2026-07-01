import fs from "node:fs";
import path from "node:path";
import db from "./connection";

export function migrate(): void {
  const schemaPath = path.resolve(__dirname, "schema.sql");
  const schema = fs.readFileSync(schemaPath, "utf-8");
  db.exec(schema);
}

if (require.main === module) {
  migrate();
  console.log("Migration complete.");
}
