from html import escape
def svg(name,w,h,label,body):
    head=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{escape(label)}">
<style>text{{font-family:Inter,'Segoe UI',Arial,sans-serif;fill:#b9d8ca;font-size:22px}}.h{{fill:#f0fff8;font-weight:700;font-size:32px}}.g{{fill:#7dffba;font-weight:700}}.o{{fill:#ffad72;font-weight:700}}
.bar{{transform-box:fill-box;transform-origin:left;animation:grow 1.4s ease-out both}}.flow{{stroke-dasharray:8 10;animation:flow 2s linear infinite}}.glow{{animation:glow 2.4s ease-in-out infinite}}
@keyframes grow{{from{{transform:scaleX(0)}}}}@keyframes flow{{to{{stroke-dashoffset:-36}}}}@keyframes glow{{50%{{opacity:.3}}}}
@media(prefers-reduced-motion:reduce){{*{{animation:none!important}}}}</style>
<rect x="1" y="1" width="{w-2}" height="{h-2}" rx="20" fill="#04140f" stroke="#1d4d38" stroke-width="2"/>'''
    open(f'assets/terminal/{name}.svg','w',encoding='utf-8').write(head+body+'</svg>')
def t(x,y,s,c='',a=''): return f'<text x="{x}" y="{y}" class="{c}" {a}>{escape(s)}</text>'

b=t(40,58,'What reinforcement learning changed','h')+t(40,94,'Small corrections to speed and steering, tested on 30 Gazebo routes.')
for y,l,v,c,k in [(132,'Classical control',12.96,'#ffad72','o'),(196,'With deep RL',51.84,'#7dffba','g')]:
    b+=t(40,y+28,l)+f'<rect x="290" y="{y}" width="760" height="40" rx="8" fill="#0d2a1f"/><rect class="bar" x="290" y="{y}" width="{760*v/100:.0f}" height="40" rx="8" fill="{c}"/>'+t(1200,y+30,f'{v}%',k,'text-anchor="end" style="font-size:32px"')
b+=t(40,278,'Share of scheduled steps spent 0.8–1.2 m from the target')
svg('result',1240,310,'Time in target range: 12.96 percent with classical control, 51.84 percent with deep reinforcement learning',b)

b=t(40,58,'Experience','h')+'<path class="flow" d="M52 104V320" stroke="#7dffba" stroke-width="3" fill="none"/>'
for i,(a,d) in enumerate([('SRM Institute of Science and Technology','Computer Science and Engineering, Chennai'),('King Faisal University','Image classification research'),('CJ Network and Smartcookie','Web interfaces'),('Infosys Springboard','Virtual Python internship')]):
    y=112+i*66
    b+=f'<circle class="glow" style="animation-delay:{i*.5}s" cx="52" cy="{y}" r="10" fill="#7dffba"/>'+t(84,y+8,a,'h','style="font-size:26px"')+t(1200,y+8,d,'','text-anchor="end"')
svg('experience',1240,360,'Experience: SRM IST, King Faisal University, CJ Network and Smartcookie, Infosys Springboard',b)

def small(name,title,lines,nodes):
    b=t(28,52,title,'h','style="font-size:30px"')
    for i,l in enumerate(lines): b+=t(28,90+i*30,l)
    b+='<path class="flow" d="M60 216H340" stroke="#7dffba" stroke-width="3"/>'
    for i,n in enumerate(nodes):
        x=60+i*140
        b+=f'<circle cx="{x}" cy="216" r="22" fill="#0d2a1f" stroke="#7dffba" stroke-width="3"/><circle class="glow" style="animation-delay:{i*.8}s" cx="{x}" cy="216" r="8" fill="#ffad72"/>'+t(x,270,n,'','text-anchor="middle" style="font-size:18px"')
    svg(name,400,294,title+'. '+' '.join(lines),b)
small('transport','Transport management',['Provision paths and monitor','capacity. React, Spring Boot.'],['path','capacity','monitor'])
small('resumind','Resumind',['Compare a résumé with a job','description and review edits.'],['résumé','compare','suggest'])
small('email','Email flow simulator',['Follow a message from','sender to recipient.'],['sender','server','inbox'])
