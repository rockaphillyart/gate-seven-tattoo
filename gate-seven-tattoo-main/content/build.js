const fs = require('fs');
const path = require('path');

// Build news index.json
const newsDir = path.join(__dirname, 'content', 'news');
const galleryDir = path.join(__dirname, 'content', 'gallery');

function parseFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) return { meta: {}, body: content };
  const meta = {};
  match[1].split('\n').forEach(line => {
    const m = line.match(/^(\w+):\s*"?([^"]*)"?\s*$/);
    if (m) meta[m[1]] = m[2];
  });
  return { meta, body: match[2].trim() };
}

function buildIndex(dir, outputFile) {
  if (!fs.existsSync(dir)) { fs.mkdirSync(dir, { recursive: true }); }
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));
  const items = files.map(f => {
    const raw = fs.readFileSync(path.join(dir, f), 'utf8');
    const { meta, body } = parseFrontmatter(raw);
    return { ...meta, body, slug: f.replace('.md', '') };
  });
  fs.writeFileSync(path.join(dir, 'index.json'), JSON.stringify(items, null, 2));
  console.log(`Built ${outputFile}: ${items.length} items`);
}

buildIndex(newsDir, 'content/news/index.json');
buildIndex(galleryDir, 'content/gallery/index.json');
