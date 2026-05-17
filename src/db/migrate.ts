// Use Node's built-in env-file loader (Node 20.6+).
try {
  // process.loadEnvFile is Node 20.6+; types may not include it on older @types/node
  (process as unknown as { loadEnvFile?: (p: string) => void }).loadEnvFile?.(
    ".env.local"
  );
} catch {
  /* ignore — file may not exist */
}

import { bootstrapSchema } from "./bootstrap";

const dbFile = (process.env.DATABASE_URL ?? "file:./local.db").replace(
  /^file:/,
  ""
);

console.log(`Bootstrapping schema in ${dbFile}…`);
bootstrapSchema(dbFile);
console.log("✓ Schema ready.");
