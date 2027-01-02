"""Apply verified replacement dubbed tracks; video/translation/caption catalogue remains unchanged.
Input: JSON array [{index,language,kind:'audio',id,size,chunk,dubStart,name}].
All R2 chunks must be uploaded and verified before invoking. For lesson 0, files must also be present beside the manifest and SHA-validated; revised captions are embedded.
"""
from pathlib import Path
import re,json,sys,hashlib
manifest=Path(sys.argv[1]);rows=json.loads(manifest.read_text()); langs={'en','es','fr','de','it','pt','ja','gu','mr','bn','ta'}
server=Path('server.mjs');s=server.read_text()
m=re.search(r'^const lessonTrackCatalogue=(\{.*\});?$',s,re.M)
assert m
cat=json.loads(m.group(1))
listen=Path('public/listen.js');l=listen.read_text()
d=re.search(r'const DUB_START_SECONDS=Object.freeze\((\[.*?\])\);',l);assert d
starts=json.loads(d.group(1));assert len(starts)==47
groups={}
subtitles=[]
for row in rows:
 i=row['index'];lang=row['language']
 if not isinstance(i,int) or not 0<=i<47 or lang not in langs|{'hi'} or row['kind'] not in ('audio','subtitles'): raise ValueError(row)
 if not re.fullmatch('[a-f0-9]{64}',row['id']) or row['size']<=0 or row['chunk']!=2097152:raise ValueError(row)
 if row['kind']=='subtitles':
  subtitles.append(row);continue
 if lang not in langs:raise ValueError(row)
 groups.setdefault(i,{})[lang]=row
for i,g in groups.items():
 requested={round(float(x['dubStart']),3) for x in g.values()}
 if len(requested)!=1: raise ValueError(f'Inconsistent start for {i}')
 new_start=requested.pop()
 if abs(new_start-starts[i])>.003:
  if set(g)!=langs: raise ValueError(f'Changed gate requires all eleven tracks for {i}')
  starts[i]=new_start
 for lang,row in g.items():
  if i==0:
   source=manifest.parent/row['name']
   if not source.is_file():raise ValueError('Missing embedded track '+str(source))
   data=source.read_bytes()
   if len(data)!=row['size'] or hashlib.sha256(data).hexdigest()!=row['id']:raise ValueError('Unverified embedded track '+str(source))
   cat.setdefault('0',{'audio':{},'subtitles':{}})['audio'][lang]={k:row[k] for k in ('id','size','chunk')}
  else:
   if lang not in cat[str(i)]['audio']:raise ValueError('Unexpected missing dub')
   cat[str(i)]['audio'][lang]={k:row[k] for k in ('id','size','chunk')}
for row in subtitles:
 i=row['index'];lang=row['language']
 if i==0:
  src=manifest.parent/row['name'];data=src.read_bytes()
  if len(data)!=row['size'] or hashlib.sha256(data).hexdigest()!=row['id'] or not data.startswith(b'WEBVTT'):raise ValueError('Invalid subtitle '+str(src))
  Path(lang+'.vtt').write_bytes(data)
 else:
  if lang not in cat[str(i)]['subtitles']:raise ValueError('Unexpected missing caption')
  cat[str(i)]['subtitles'][lang]={k:row[k] for k in ('id','size','chunk')}
server.write_text(s[:m.start(1)]+json.dumps(cat,separators=(',',':'))+s[m.end(1):])
listen.write_text(l[:d.start(1)]+json.dumps(starts,separators=(',',':'))+l[d.end(1):])
print('Updated existing audio only:',len(rows),'tracks,',len(groups),'lessons.')
