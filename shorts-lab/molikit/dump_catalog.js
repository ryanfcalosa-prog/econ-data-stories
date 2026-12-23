// Writes molikit/catalog.json: templates (+fields), backgrounds, native objects, moods, moves.
// The spec checker and the Muse prompt read it, so they always match the renderer.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = { console, Math, JSON, Object, Array, String, Number, Set };
vm.createContext(ctx);
for (const f of ['core', 'faces', 'objects', 'backgrounds', 'widgets', 'scenes'])
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'lib', f + '.js'), 'utf8').replace(/^if \(typeof module.*$/m, ''), ctx);
const TOP = path.join(__dirname, 'topics');
if (fs.existsSync(TOP)) for (const f of fs.readdirSync(TOP).filter(f => f.endsWith('.js')).sort()) vm.runInContext(fs.readFileSync(path.join(TOP, f), 'utf8'), ctx);
const MK = vm.runInContext('MK', ctx);
const out = {
  templates: Object.fromEntries(Object.entries(MK.TEMPLATES).map(([k, v]) => [k, Object.assign({ desc: v.desc, fields: v.fields }, v.custom ? { custom: true } : {})])),
  field_types: MK.FIELD_TYPES,
  backgrounds: Object.fromEntries(Object.entries(MK.BG).map(([k, v]) => [k, v.desc])),
  native_objects: Object.fromEntries(Object.entries(MK.NATIVE).map(([k, v]) => [k, v.desc])),
  moods: MK.MOODS, moves: Object.keys(MK.MOVES),
  reactions: ['tears', 'zap', 'sweat', 'glow', 'shiver', 'sparkle'],
  layouts: Object.fromEntries(Object.entries(MK.LAYOUTS).map(([k, v]) => [k, { W: v.W, H: v.H }])),
};
fs.writeFileSync(path.join(__dirname, 'catalog.json'), JSON.stringify(out, null, 1));
console.log(`catalog: ${Object.keys(out.templates).length} templates, ${Object.keys(out.backgrounds).length} backgrounds, ${Object.keys(out.native_objects).length} native objects`);
