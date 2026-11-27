from pathlib import Path
from html.parser import HTMLParser
import shutil,json,re
ROOT=Path(__file__).resolve().parent
class Page(HTMLParser):
 def __init__(self):super().__init__();self.refs=[];self.ids=[];self.h1=0;self.current=0;self.lang=False
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if 'id' in a:self.ids.append(a['id'])
  if tag=='h1':self.h1+=1
  if tag=='html':self.lang=a.get('lang')=='ko'
  if a.get('aria-current')=='page':self.current+=1
  for key in ['href','src']:
   if a.get(key):self.refs.append(a[key])
pages={}
for name in ['index.html','faq.html','links.html']:
 p=Page();text=(ROOT/name).read_text(encoding='utf-8');p.feed(text)
 assert p.h1==1 and p.lang and p.current==1,name
 assert len(p.ids)==len(set(p.ids)),f'Duplicate IDs: {name}'
 assert not re.search(r'<form|<input|localStorage|fetch\(',text,re.I),f'Unexpected data collection: {name}'
 pages[name]=p
for name,p in pages.items():
 for ref in p.refs:
  if ref.startswith(('https:','http:','mailto:','tel:')):continue
  file,_,anchor=ref.partition('#');file=file or name
  assert (ROOT/file).exists(),f'{name}: missing {ref}'
  if anchor and file in pages:assert anchor in pages[file].ids,f'Unknown anchor: {ref}'
dist=ROOT/'dist';dist.mkdir(exist_ok=True)
files=['index.html','faq.html','links.html','site.css','site.js','tokens.css','tokens.json','디자인_시스템.md','내일컨설팅_브랜드_가이드.md','design-system-preview.html']
for file in files:shutil.copy2(ROOT/file,dist/file)
shutil.copytree(ROOT/'assets',dist/'assets',dirs_exist_ok=True)
print('BUILD PASS: 3 pages, Korean metadata, unique IDs, local links/assets, navigation and anchor targets verified.')
(ROOT/'build-result.json').write_text(json.dumps({'result':'PASS','pages':list(pages),'checks':['metadata','local links and assets','navigation','anchors','no collection forms']},ensure_ascii=False,indent=2),encoding='utf-8')
