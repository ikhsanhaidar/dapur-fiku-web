import { findPlaceholders, getContent, type Content } from "../src/lib/content";

let content: Content;
try {
  content = getContent();
} catch (error) {
  console.error("Konten di folder data/ tidak valid:");
  console.error(error);
  process.exit(1);
}

const placeholders = findPlaceholders(content);

if (placeholders.length > 0 && process.env.REQUIRE_REAL_CONTENT === "1") {
  console.error("Konten masih contoh:");
  for (const path of placeholders) console.error(`  - ${path}`);
  console.error("Ganti dengan data asli dari owner lalu hapus tanda \"placeholder\".");
  process.exit(1);
}

if (placeholders.length > 0) {
  console.warn(`Peringatan: ${placeholders.length} konten masih contoh (boleh untuk development dan preview).`);
} else {
  console.log("Konten valid.");
}
