"""Merge only verified Chapter 2 video rows. Never inserts or edits page markup."""
import json, re, sys
from pathlib import Path
p=Path('server.mjs');s=p.read_text()
m=re.search(r'^const catalogue=(\{.*\})$', s, re.M)
if not m: raise SystemExit('Missing media catalogue')
rows=json.loads(Path(sys.argv[1]).read_text())
cat=json.loads(m.group(1))
for row in rows:
    verse=row['verse']
    if verse=='intro': continue
    if not re.fullmatch(r'2\.(?:[1-9]|[1-6][0-9]|7[0-2])', verse): raise ValueError(verse)
    n=int(verse.split('.')[1]); key='/api/video/'+str(46+n)
    new={'id':row['sha'],'size':row['size'],'chunk':2097152,'label':verse}
    if not re.fullmatch(r'[a-f0-9]{64}',new['id']) or not isinstance(new['size'],int) or new['size']<=0: raise ValueError(row)
    if key in cat and cat[key]['id']!=new['id']: raise ValueError('Refusing to replace existing '+verse)
    cat[key]=new
p.write_text(s[:m.start(1)]+json.dumps(cat,separators=(',',':'))+s[m.end(1):])
app=Path('public/app.js');a=app.read_text()
ids=sorted(set([int(k.rsplit('/',1)[1]) for k in cat if k.startswith('/api/video/')]+[0,1,33]))
a,n=re.subn(r'^const recorded=new Set\(\[[^\n]*\]\)', 'const recorded=new Set('+json.dumps(ids)+')',a,flags=re.M)
if n!=1 or a.count('chapter-intro-video')!=1: raise ValueError('Unexpected path structure; source unchanged')
app.write_text(a)
print('Verified Chapter 2 lessons in catalogue:',sum(47<=i<=118 for i in ids))
