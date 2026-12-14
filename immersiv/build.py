# Bygger app/src/main/assets/immersiv.html: Three.js packas in i sidan så att den fungerar utan nät.
# Kör: python3 immersiv/build.py <mapp med node_modules (three, esbuild)>
import re, subprocess, sys, os
here = os.path.dirname(os.path.abspath(__file__)); nm = sys.argv[1]
s = open(os.path.join(here, 'src.html')).read()
s = re.sub(r'<script type="importmap">.*?</script>\n', '', s, flags=re.S)
js = re.search(r'<script type="module">(.*?)</script>', s, re.S).group(1)
entry = os.path.join(nm, 'entry.mjs'); open(entry, 'w').write(js)
out = subprocess.run([os.path.join(nm, 'node_modules/.bin/esbuild'), entry, '--bundle', '--format=iife', '--minify', '--target=es2020', '--alias:three/addons=three/examples/jsm'],
                     cwd=nm, capture_output=True, text=True, check=True).stdout
s = s.replace('<script type="module">' + js + '</script>', '<script>' + out.replace('</script', '<\\/script') + '</script>')
dst = os.path.join(here, '..', 'app/src/main/assets/immersiv.html'); os.makedirs(os.path.dirname(dst), exist_ok=True)
open(dst, 'w').write(s); print(len(s))
