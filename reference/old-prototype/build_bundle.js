const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'public');
let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(dir, 'styles.css'), 'utf8');
const i18nJs = fs.readFileSync(path.join(dir, 'i18n.js'), 'utf8');
const js = fs.readFileSync(path.join(dir, 'app.js'), 'utf8');

// Replace CSS link
const cssRegex = /<link\s+rel=["']stylesheet["']\s+href=["']styles\.css["']\s*\/?>/i;
html = html.replace(cssRegex, `<style>\n${css}\n</style>`);

// Replace i18n script tag
const i18nRegex = /<script\s+src=["']i18n\.js["']><\/script>/i;
html = html.replace(i18nRegex, `<script>\n${i18nJs}\n</script>`);

// Replace Firebase config script tag if present
if (fs.existsSync(path.join(dir, 'firebase-config.js'))) {
  const firebaseJs = fs.readFileSync(path.join(dir, 'firebase-config.js'), 'utf8');
  const firebaseRegex = /<script\s+type=["']module["']\s+src=["']firebase-config\.js["']><\/script>/i;
  html = html.replace(firebaseRegex, `<script type="module">\n${firebaseJs}\n</script>`);
}

// Replace JS script tag
const jsRegex = /<script\s+src=["']app\.js["']><\/script>/i;
html = html.replace(jsRegex, `<script>\n${js}\n</script>`);

fs.writeFileSync(path.join(dir, 'bundle.html'), html, 'utf8');
console.log('Successfully generated bundle.html! Size: ' + fs.statSync(path.join(dir, 'bundle.html')).size + ' bytes');
