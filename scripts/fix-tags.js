const fs = require("fs");
const path = require("path");

const DIV = String.fromCharCode(100, 105, 118);

function walk(dir, acc = []) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full, acc);
    else if (/\.(jsx|js)$/.test(name)) acc.push(full);
  }
  return acc;
}

const root = path.join(__dirname, "..", "frontend", "src");
for (const p of walk(root)) {
  let content = fs.readFileSync(p, "utf8");
  const next = content
    .replace(/<\/?motion\b/g, (m) => m.replace("motion", DIV))
    .replace(/<\/motion>/g, `</${DIV}>`);
  if (next !== content) {
    fs.writeFileSync(p, next);
    console.log("fixed", path.relative(root, p));
  }
}
