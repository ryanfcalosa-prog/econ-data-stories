"""Build molikit Studio: one self-contained HTML page (library + topic packs + fonts inline) to preview and
check a spec and a new topic pack in any browser.   python3 tools/studio/build.py OUT.html"""
import base64, json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); KIT = os.path.join(H, '..', '..', 'molikit'); EP = os.path.join(H, '..', '..', 'episodes')
font = lambda w, f: f"@font-face{{font-family:P;font-weight:{w};src:url(data:font/ttf;base64,{base64.b64encode(open(os.path.join(KIT, 'fonts', f), 'rb').read()).decode()})}}"
libs = ''.join(open(os.path.join(KIT, 'lib', f + '.js')).read() + '\n' for f in ['core', 'faces', 'objects', 'backgrounds', 'widgets', 'scenes', 'page'])
tops = ''.join(open(os.path.join(KIT, 'topics', f)).read() + '\n' for f in sorted(os.listdir(os.path.join(KIT, 'topics'))) if f.endswith('.js'))
ex_spec = json.load(open(os.path.join(EP, 'pressure_short_weight.json')))
ex_pack = open(os.path.join(KIT, 'topics', 'pressure.js')).read()
page = open(os.path.join(H, 'page.html')).read()
page = page.replace('/*FONTS*/', font(700, 'Poppins-Bold.ttf') + font(800, 'Poppins-ExtraBold.ttf') + font(900, 'Poppins-Black.ttf'))
page = page.replace('/*LIB*/', libs.replace('</script', '<\\/script') + tops.replace('</script', '<\\/script'))
page = page.replace('/*EXAMPLE*/', 'window.EXAMPLE_SPEC=' + json.dumps(json.dumps(ex_spec, indent=1, ensure_ascii=False)) + ';window.EXAMPLE_PACK=' + json.dumps(ex_pack) + ';')
page = page.replace('/*APP*/', open(os.path.join(H, 'app.js')).read())
open(sys.argv[1], 'w').write(page)
print(sys.argv[1], len(page) // 1024, 'KB')
