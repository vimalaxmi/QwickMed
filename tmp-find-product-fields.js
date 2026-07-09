const fs = require('fs');
const s = fs.readFileSync('functions/products.json', 'utf8');
const re = /"(side|Side|interaction|Interaction|indication|Indications)"/g;
let m;
let lines = [];
while ((m = re.exec(s)) && lines.length < 50) {
  const pos = m.index;
  const before = s.lastIndexOf('\n', pos);
  const after = s.indexOf('\n', pos);
  lines.push(s.slice(before + 1, after > -1 ? after : s.length));
}
console.log(lines.join('\n'));
