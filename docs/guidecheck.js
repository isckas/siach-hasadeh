/* Guide check (owner, 1 Dec: "make sure the artifact matches the admin functionality ... on each push").
   Every label, button and section the admins' guide names must exist in the admin page (or the site, for «quoted» site text),
   in the same language. Usage: node guidecheck.js [guide.html] [repo dir] */
const fs = require('fs'), vm = require('vm');
const GUIDE = process.argv[2] || '/tmp/claude-0/-home-claude/96201bc9-5181-5374-aede-a39ba484cebe/scratchpad/guide/index.html';
const REPO = process.argv[3] || require('path').resolve(__dirname, '..');
const g = fs.readFileSync(GUIDE, 'utf8');
const a = g.indexOf('var SECTIONS'), b = g.indexOf('\n];', g.indexOf('var TASKS')) + 3;
const ctx = {}; vm.createContext(ctx); vm.runInContext(g.slice(a, b).replace(/\bvar (SECTIONS|GROUPS|AREAS|NEWS|TASKS)\b/g, 'this.$1'), ctx);
const { SECTIONS, TASKS } = ctx; const NEWS = ctx.NEWS || [];
// the app's own strings, both languages
const strs = { he: [], en: [] };
for (const f of ['app.js', 'v3/skin.js']) {
  const src = fs.readFileSync(REPO + '/' + f, 'utf8');
  const re = /([A-Za-z_]\w*):\[(['"])((?:\\.|(?!\2).)*)\2,\s*(['"])((?:\\.|(?!\4).)*)\4\]/g; let m;
  while ((m = re.exec(src))) { strs.he.push(m[3].replace(/\\(.)/g, '$1')); strs.en.push(m[5].replace(/\\(.)/g, '$1')); }
}
const norm = s => String(s).toLowerCase().replace(/[֑-ׇ]/g, '').replace(/[״׳"'`’]/g, '').replace(/\s+/g, ' ').trim();
const pats = { he: strs.he.map(s => norm(s)), en: strs.en.map(s => norm(s)) };
/* text that isn't the page's own: the browser's print dialog, and the language buttons, which read עברית and English in both languages */
const OUTSIDE = ['save as pdf', 'שמירה כ-pdf', 'שמירה כ pdf', 'עברית', 'english'];
const has = (lang, tok) => {
  let t = norm(tok).replace(/^\+\s*/, '').replace(/…$/, '').trim(); if (!t || OUTSIDE.includes(t)) return true;
  return pats[lang].some(s => { if (s.includes(t)) return true; if (!/\{\w+\}/.test(s)) return false;
    const parts = s.split(/\s*\{\w+\}\s*/); if (parts.join('').replace(/\s/g, '').length < 4) return false;   /* "{n}" alone would match anything */
    const rx = new RegExp(parts.map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*(?:\\S.{0,38}?\\s)?\\s*')); return rx.test(t); });
};
const problems = [], seen = new Set(); let checked = 0;
const toks = s => { const out = []; const re = /\[\[(.+?)\]\]|\[\^(.+?)\]|\[!(.+?)\]|\[(.+?)\]|\{\{([a-z]+)\}\}|\{(.+?)\}|«(.+?)»/g; let m;
  while ((m = re.exec(s))) { if (m[5]) out.push({ sec: m[5] }); else out.push({ t: m[1] || m[2] || m[3] || m[4] || m[6] || m[7], msg: !!m[7] }); } return out; };
const check = (where, lang, s) => { for (const k of toks(s || '')) {
  if (k.sec) { if (!SECTIONS[k.sec]) problems.push(where + ' [' + lang + ']: unknown section {{' + k.sec + '}}'); continue; }
  checked++; const key = lang + '|' + k.t; if (seen.has(key)) continue; seen.add(key);
  if (!has(lang, k.t)) problems.push(where + ' [' + lang + ']: "' + k.t + '" is not on the admin page or the site'); } };
for (const k in SECTIONS) for (const lang of ['he', 'en']) if (!has(lang, SECTIONS[k][lang])) problems.push('section ' + k + ' [' + lang + ']: "' + SECTIONS[k][lang] + '" is not a section name in the admin page');
const ids = new Set(TASKS.map(t => t.id));
for (const t of TASKS) {
  if (t.tab && !SECTIONS[t.tab]) problems.push('task ' + t.id + ': unknown section ' + t.tab);
  for (const r of t.rel || []) if (!ids.has(r)) problems.push('task ' + t.id + ': related task ' + r + ' does not exist');
  for (const lang of ['he', 'en']) { check('task ' + t.id + ' title', lang, t[lang] && t[lang].t); check('task ' + t.id + ' summary', lang, t[lang] && t[lang].s);
    (t.steps || []).forEach((st, i) => { check('task ' + t.id + ' step ' + (i + 1), lang, st[lang]); if (st.tip) check('task ' + t.id + ' step ' + (i + 1) + ' tip', lang, st.tip[lang]); }); }
}
for (const n of NEWS) { if (n.task && !ids.has(n.task)) problems.push('news ' + n.d + ': task ' + n.task + ' does not exist'); for (const lang of ['he', 'en']) check('news ' + n.d, lang, n[lang]); }
console.log('guide check: ' + TASKS.length + ' tasks, ' + checked + ' labels checked, ' + problems.length + ' problem(s)');
problems.forEach(p => console.log('  ' + p));
process.exit(problems.length ? 1 : 0);
