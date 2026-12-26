# python3 build.py  ->  index.html (source in src/)
import os,json
os.chdir(os.path.dirname(os.path.abspath(__file__)))
r=lambda f:open('src/'+f,encoding='utf-8').read().replace('咖波','胖橘')
h=r('tpl.html').replace('__DATA__',r('D.json')).replace('__ALL__',r('ALL.json')).replace('__FX__',r('FX.json')).replace('__PZ__',r('puzzles.json'))
import hashlib
for f in ('extras.css','extras.js'):   # 改版後瀏覽器立刻抓新檔
    h=h.replace('"'+f+'"','"%s?v=%s"'%(f,hashlib.md5(open(f,'rb').read()).hexdigest()[:8]))
open('index.html','w',encoding='utf-8').write(h)
print(len(h),'chars')
