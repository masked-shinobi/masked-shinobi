from itertools import groupby
from html import escape
art=open('assets/art.txt',encoding='utf-8').read().rstrip('\n').split('\n')
def cls(c): return 'a' if c in '+-' else 'b' if c in '×÷=' else 'c' if c in '≠√π' else 'd'
def text(x,y,s,c,extra=''): return f'<text x="{x}" y="{y}" class="{c}"{extra}>{escape(s)}</text>'
o=['''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1110 620" width="1110" height="620" role="img" aria-label="Sanjay Baskar, design engineer and cloud and security developer, with an ASCII ninja portrait">
<style>text{font-family:Consolas,Menlo,'DejaVu Sans Mono',monospace;white-space:pre;fill:#d7f5e6;font-size:15px}
.art{font-size:8.6px;font-weight:700}.a{fill:#eafff4}.b{fill:#55d995}.c{fill:#2c8f62}.d{fill:#184f38}.k{fill:#7dffba;font-weight:700}.m{fill:#3c7a5c}
.r{animation:in .3s both}.cur{animation:bl 1.1s steps(1) infinite}.bar{transform-box:fill-box;transform-origin:bottom;animation:up .7s ease-out both}
@keyframes in{from{opacity:0}}@keyframes bl{50%{opacity:0}}@keyframes up{from{transform:scaleY(0)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<rect x="1" y="1" width="1108" height="618" rx="14" fill="#04140f" stroke="#1d4d38" stroke-width="2"/>
<path d="M2 34H1108" stroke="#1d4d38"/><rect x="22" y="13" width="10" height="10" fill="#7dffba"/>''',
text(44,23,'masked-shinobi: session','a'),text(1010,23,'—  □  ✕','m'),
text(40,64,'$','k'),text(60,64,'fetch masked-shinobi','a')]
for i,line in enumerate(art):
    spans=''.join(f'<tspan class="{k}">{"".join(g)}</tspan>' if k!=' ' else ''.join(g)
        for k,g in groupby(line,lambda c:' ' if c==' ' else cls(c)))
    o.append(f'<g class="r" style="animation-delay:{i*.025:.2f}s"><text xml:space="preserve" x="34" y="{86+i*(488/(len(art)-1)):.1f}" class="art" textLength="{len(line)*4.95:.0f}" lengthAdjust="spacingAndGlyphs">{spans}</text></g>')
o+=[text(568,104,'Sanjay Baskar','a',' style="font-size:44px;font-weight:700"'),
 text(568,140,'Design engineer. I build cloud, security','a'),text(568,161,'and AI products, and the screens for them.','a'),
 '<path d="M568 184H1070" stroke="#2f8a60" stroke-width="2"/>']
rows=[('location','Chennai, IN'),('school','SRM IST, CSE, class of 2027'),('speaks','Python, TypeScript, C++'),('cloud','Docker, Linux, DevOps'),('research','King Faisal University'),('building','Resembler, SDN Sentinel'),('open to','collaborations')]
for i,(k,v) in enumerate(rows):
    y=214+i*29
    o+=[f'<path d="M660 {y-4}H{1062-len(v)*8.3:.0f}" stroke="#2a5c45" stroke-dasharray="1 6"/>',text(568,y,k,'k'),text(1070,y,v,'a',' text-anchor="end"')]
n=[1,17,7,7,5,2,2,0,1,2,2,4]
o.append(text(568,431,'public repos created per month, 2026','m'))
for i,(m,v) in enumerate(zip('JFMAMJJASOND',n)):
    x=568+i*42.4;h=max(2,v*5)
    o+=[f'<rect class="bar" style="animation-delay:{1+i*.07:.2f}s" x="{x:.0f}" y="{543-h}" width="34" height="{h}" fill="{"#eafff4" if v>=7 else "#7dffba"}"/>',
        text(f'{x+17:.0f}',537-h,str(v),'a',' text-anchor="middle" style="font-size:11px"'),text(f'{x+17:.0f}',561,m,'m',' text-anchor="middle"')]
o+=[text(40,600,'$','k'),'<rect class="cur" x="60" y="586" width="10" height="17" fill="#7dffba"/></svg>']
open('assets/terminal-card.svg','w',encoding='utf-8').write('\n'.join(o))
