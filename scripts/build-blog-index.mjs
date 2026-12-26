import fs from "node:fs";
import path from "node:path";
const dir = "posts";
const files = fs.readdirSync(dir).filter((name) => name.endsWith(".md")).sort();
const entries = files.map((file) => {
  const raw = fs.readFileSync(path.join(dir, file), "utf8");
  const match = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?/);
  const meta = {};
  for (const line of (match?.[1] || "").split("\n")) {
    const index = line.indexOf(":");
    if (index > 0) meta[line.slice(0, index).trim()] = line.slice(index + 1).trim().replace(/^["']|["']$/g, "");
  }
  const category = meta.category || "Legal Insights";
  return {
    slug: file.replace(/\.md$/, ""),
    title: meta.title || file.replace(/\.md$/, "").replace(/-/g, " "),
    excerpt: meta.description || "",
    category,
    date: meta.date || "",
    author: meta.author || "Silverlink Editorial Team",
    image: category === "Family Law"
      ? "https://images.unsplash.com/photo-1476703993599-0035a21b17a9?auto=format&fit=crop&w=900&q=82"
      : "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=900&q=82"
  };
});
fs.writeFileSync(path.join(dir, "index.json"), JSON.stringify(entries, null, 2) + "\n");
console.log(`Indexed ${entries.length} Markdown articles.`);
