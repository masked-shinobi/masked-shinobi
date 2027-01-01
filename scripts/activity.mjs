// A self-contained SVG activity panel for the masked-shinobi profile.
// Run from the repository root with Node 20+ and the GitHub Actions token.
// An explicit --snapshot path allows offline builds from dated aggregates.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';

const owner = 'masked-shinobi';
const DAY = 86400000;
const iso = ms => new Date(ms).toISOString().slice(0, 10);
const day = d => Date.parse(d + 'T00:00:00Z');
const shift = (d, n) => iso(day(d) + n * DAY);
const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const fmt = d => Number(d.slice(8)) + ' ' + months[+d.slice(5,7)-1] + ' ' + d.slice(0,4);
const num = n => n.toLocaleString('en-US');
const repeat = (n, f) => Array.from({length:n}, (_,i)=>f(i)).join('');
const nonnegative = n => Number.isSafeInteger(n) && n >= 0;

async function query(query,variables) {
  const token=process.env.GITHUB_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN is required for a live refresh.');
  const response=await fetch('https://api.github.com/graphql', {
    method:'POST', headers:{'Content-Type':'application/json', Authorization:'Bearer '+token},
    body:JSON.stringify({query, variables}), signal:AbortSignal.timeout(30000)
  });
  if (!response.ok) throw new Error('GitHub GraphQL returned HTTP '+response.status);
  const json=await response.json();
  if (json.errors?.length || !json.data?.user) throw new Error('Incomplete GitHub response. The published cards are unchanged.');
  return json.data.user;
}

async function live() {
  const now = new Date(), asOf=iso(now);
  const user=await query(`query($login:String!) {
    user(login:$login) { createdAt repositories(privacy:PUBLIC,isFork:false,ownerAffiliations:[OWNER],first:1){totalCount} }
  }`, {login:owner});
  const joined=user.createdAt.slice(0,10);
  const counts={};
  // Use disjoint, sub-year requests. Reject partial calendars before writing.
  for (let end=asOf;end>=joined;) {
    const start = shift(end,-364)<joined ? joined : shift(end,-364);
    const u=await query(`query($login:String!, $from:DateTime!, $to:DateTime!){
      user(login:$login){ contributionsCollection(from:$from,to:$to){
        contributionCalendar{ weeks{contributionDays{date contributionCount}} }
      }}
    }`,{login:owner,from:start+'T00:00:00Z',to:end===asOf?now.toISOString():end+'T23:59:59Z'});
    for(const w of u.contributionsCollection.contributionCalendar.weeks) {
      for(const {date,contributionCount} of w.contributionDays) {
        if(date>=start && date<=end) counts[date]=contributionCount;
      }
    }
    end=shift(start,-1);
  }
  let best=0,current=0,contributions=0,run=0;
  for(let d=joined;d<=asOf;d=shift(d,1)){
    assert(nonnegative(counts[d]), 'Missing contribution day '+d);
    contributions+=counts[d];
    run=counts[d]>0?run+1:0;
    best=Math.max(best,run);
    // A streak ending yesterday stands until today has fully elapsed.
    if(d<asOf || counts[d]>0) current=run;
  }
  assert(contributions>0,'Empty activity response. Keeping the previous panel.');
  return {asOf,contributions,repos:user.repositories.totalCount,current,best,counts,kind:'contributions'};
}

const data=process.argv[2]==='--snapshot' ? JSON.parse(await readFile(process.argv[3], 'utf8')) : await live();
const {asOf,contributions,repos,current,best,counts,kind}=data;
assert(iso(day(asOf))===asOf && ['commits','contributions'].includes(kind));
assert([contributions,repos,current,best,...Object.values(counts)].every(nonnegative) && best>=current);
const first=shift(asOf,-364);
const sunday=shift(first,-new Date(day(first)).getUTCDay());
const weeks=Array.from({length:53},(_,i)=>{
  const days=Array.from({length:7},(_,r)=>{
    const date=shift(sunday,i*7+r);
    return {date,count:date<first||date>asOf?null:counts[date]??0};
  });
  return {days,active:days.filter(d=>d.count>0).length};
});
const active=weeks.reduce((sum,w)=>sum+w.active,0);
const total=weeks.flatMap(w=>w.days).reduce((sum,d)=>sum+(d.count||0),0);
const label=kind==='commits'?(total===1?'public commit':'public commits'):(total===1?'contribution':'contributions');
const daysText=active+(active===1?' active day':' active days');
const palette=['#103427','#1b6247','#299766','#4ad48c','#8affc5'];
const tone=n=>n===0?0:n<=2?1:n<=4?2:n<=8?3:4;
const white='#effff7', mint='#7dffba', light='#c0dfd0', muted='#91bba7', orange='#ffad72';
const bg='#04140f',border='#1d4d38';
const mono="Consolas,Menlo,'DejaVu Sans Mono',monospace";
const center='text-anchor="middle"',end='text-anchor="end"';
const text=(x,y,s,size,color=light,weight=400,extra='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" font-weight="'+weight+'" '+extra+'>'+s+'</text>\n';
const box=(x,y,w,h,fill,rx=0,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" '+extra+'/>';
const dot=(x,y,r,fill,more='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+more+'/>';
const line=(d,color,width=1,extra='')=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" fill="none" '+extra+'/>';
const icons=[
  'M9 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M1 12h8m8 0h7',
  'M5 20V5a2.5 2.5 0 0 1 2.5-2.5H21V18H7.5a2.5 2.5 0 0 0 0 5H21v-5M10 3v9l3-2 3 2V3',
  'M12 2C13 8 7 9 8 14C6 13 5 11 5 9C0 17 6 23 12 23C21 23 25 10 12 2ZM12 22q-5-2 1-9q5 7-1 9',
  'M7 3h11v6q0 7-5.5 7T7 9ZM7 5H2q0 8 6 8m10-8h5q0 8-6 8m-4.5 3v5m-5 1h10'
];
function metric(i,x,y,mobile){
  const c=i===3?orange:mint;
  const title=['Contributions','Public repos','Current streak','Longest streak'][i];
  const n=[contributions,repos,current,best][i], value=num(n);
  const font=Math.min(mobile?60:58,Math.floor((i<2?222:130)/(.605*value.length)));
  let s='<g transform="translate('+x+' '+y+')">';
  s+='<g transform="translate(0 2)">'+line(icons[i],c,2.2,'stroke-linejoin="round" stroke-linecap="round"')+'</g>';
  s+=text(37,23,title,mobile?25:23,light,600);
  s+=text(0,91,value,font,i===3?orange:white,700,'font-family="'+mono+'"');
  if(i===1 && value.length<=3)s+=text(Math.ceil(font*.605*value.length)+13,90,"excl. forks",mobile?21:19,muted,400);
  if(i>=2)s+=text(Math.ceil(font*.605*value.length)+11,90,n===1?'day':'days',mobile?24:22,i===3?orange:mint,500);
  return s+'</g>';
}
// Columns are weeks. Enter each one from the left, then sweep between
// two rows that cover ALL its active days. Optimise the seven possible
// exit rows together. A route never doubles back through its own body.
function plan(cols){
  let choices=Array.from({length:7},(_,r)=>({cost:Math.abs(r-3)*.1,rows:[r]}));
  for(let x=0;x<cols.length;x++){
    const food=cols[x].days.map((d,r)=>d.count>0?r:-1).filter(r=>r>=0);
    const lo=Math.min(...food),hi=Math.max(...food);
    const drift=3+1.7*Math.sin(x*.63);
    choices=Array.from({length:7},(_,r)=>{
      let best=null;
      choices.forEach((c,from)=>{
        if(!c || Math.min(from,r)>lo || Math.max(from,r)<hi) return;
        const score=c.cost+Math.abs(r-from)+(food.length?0:.62*Math.abs(drift-r));
        if(!best || score<best.cost)best={cost:score,rows:[...c.rows,r]};
      });
      return best;
    });
  }
  const {rows}=choices.filter(Boolean).sort((a,b)=>a.cost-b.cost)[0];
  const path=[];
  for(let x=0;x<cols.length;x++){
    const step=Math.sign(rows[x+1]-rows[x]);
    for(let y=rows[x];;y+=step){
      path.push({x,y,...cols[x].days[y]});
      if(y===rows[x+1])break;
    }
  }
  assert.equal(path.filter(p=>p.count>0).length,cols.flatMap(c=>c.days).filter(d=>d.count>0).length);
  return path;
}

// Time is in milliseconds. Every cell, jaw movement, particle and body
// segment shares one phase, so an eaten square stays empty until reset.
function snake(cols,unit,x,y,tag){
  let route=plan(cols);
  const firstBite=route.findIndex(p=>p.count>0);
  if(firstBite<0)return {shape:'',css:'',food:new Map()};
  // A half-step entrance keeps even a first-column bite visible.
  if(!firstBite)route.unshift({x:-.5,y:route[0].y,count:0});
  const visible=Math.max(0,firstBite-4);
  const headStart=Math.min(4,visible);
  route=route.slice(visible-headStart);
  const start=headStart;
  const reach=route.findLastIndex(p=>p.count>0);
  route=route.slice(0,Math.min(reach+5,route.length));
  const cx=p=>x+unit*(p.x+.5),cy=p=>y+unit*(p.y+.5);
  const bites=route.filter(p=>p.count>0);
  const pace=Math.max(.62,Math.min(1,25500/(route.length*110+bites.length*248)));
  let clock=320,n=0;
  route.forEach((p,i)=>{
    if(i<start)return;
    p.leave=clock;
    clock+=i===start?0:Math.round((p.count?223:108)*pace);
    p.arrive=clock;
    if(p.count){p.number=++n;clock+=Math.round(162*pace)}
    p.go=clock;
    p.angle=i===start?0:Math.sign(p.y-route[i-1].y)*90;
  });
  const end=clock+300;
  const duration=end+1560;
  const reset=duration-530;
  const food=new Map();
  let css='',shape='',effects='';
  // Frame values are time, translation, scale, opacity, and angle.
  function motion(name,frames){
    const id='s'+tag+'_'+name;
    const list=frames.map(([t,x=0,y=0,k=1,a=1,r=0])=>[t,x,y,k,a,r]);
    const unique=Array.from(new Map(list.map(f=>[f[0],f])).values()).sort((a,b)=>a[0]-b[0]);
    const keys=unique.map(([t,tx,ty,k,alpha,angle])=>{
      assert(t>=0&&t<=duration);
      return +(100*t/duration).toFixed(5)+'%{transform:translate('+tx+'px,'+ty+'px) scale('+k+') rotate('+angle+'deg);opacity:'+alpha+'}';
    });
    css+='@keyframes '+id+'{'+keys.join('')+'}\n';
    return 'style="animation:'+id+' '+duration+'ms linear infinite"';
  }
  // A full-strength tile sits over the same empty background as its neighbours.
  // It pulses before the bite, contracts into the mouth, then stays transparent.
  for(const p of bites){
    const t=p.arrive, hit=p.number, scale=pace;
    const before=t-Math.round(310*scale);
    const restore=reset+Math.round(230*p.x/cols.length);
    const tile=motion('day'+hit,[
      [0],[before],[t-Math.round(144*scale),0,0,1.24],[t-12,0,0,.08,0],
      [restore,0,0,.08,0],[restore+175,0,0,1.08],[restore+255],[duration]
    ]);
    const glow=motion('focus'+hit,[
      [0,0,0,.85,0],[before,0,0,.85,0],[t-Math.round(164*scale),0,0,1,1],
      [t-8,0,0,1.35,0],[duration,0,0,1.35,0]
    ]);
    food.set(p.date,'<g transform="translate('+cx(p)+' '+cy(p)+')" data-bite="'+p.date+'" data-at="'+t+'">'+
      '<g '+tile+'>'+box(-8.5,-8.5,17,17,palette[tone(p.count)],3.5)+'</g>'+
      '<g class="fx" '+glow+'>'+box(-10,-10,20,20,'none',5,'stroke="#b7ffca" stroke-width="2"')+'</g></g>');
    const pop=motion('spark'+hit,[
      [0,0,0,.55,0],[t-36,0,0,.55,0],[t+52,0,0,.93,1],
      [t+225,0,0,1.42,0],[duration,0,0,1,0]
    ]);
    const offset=p.y<2?1:-1;
    // Float the daily count behind the head, leaving the next tile visible.
    const dir=p.x<3?1:-1;
    const slide=dir*(34+String(p.count).length*5);
    const show=ms=>t+Math.round(ms*scale);
    const sign=motion('score'+hit,[
      [0,dir*27,offset*14,.65,0],[t,dir*27,offset*14,.65,0],
      [show(75),slide,offset*22,1,1],[show(270),slide,offset*28,1,1],
      [show(380),slide,offset*36,.92,0],[duration,slide,offset*36,.92,0]
    ]);
    const w=16+String(p.count).length*11+10;
    effects+='<g transform="translate('+cx(p)+' '+cy(p)+')">'+
      '<g class="fx" '+pop+'>'+repeat(8,i=>line('M0 -13v-5',i%2?mint:'#fff8bf',2.8,'stroke-linecap="round" transform="rotate('+i*45+')"'))+'</g>'+
      '<g class="fx" '+sign+'>'+box(-w/2,-11,w,22,'#042116',7,'stroke="#61fda2" stroke-width="1.2"')+
      text(0,6,'+'+p.count,17,'#b3ffcb',700,center)+'</g></g>';
  }
  const size=Math.min(11,5+bites.length);
  for(let i=size-1;i>=0;i--){
    const frames=[],r=10-i*.48;
    let seen=false;
    for(let j=start;j<route.length;j++){
      const p=route[j],q=route[Math.max(0,j-i)];
      const prev=route[Math.max(0,j-i-1)];
      const enabled=(q.x>=0 && j>=i && (i<5 || (bites[i-5] && p.arrive>=bites[i-5].arrive)));
      let angle=i?0:p.angle;
      const k=i?1:p.count?1.15:1;
      if(j===start)frames.push([0,cx(q),cy(q),1,enabled && q.x>=0?1:0,angle]);
      if(j>start&&i===0){
        const a=route[j-1].angle;
        if(a!==angle)frames.push([p.leave,cx(prev),cy(prev),1,1,a],[p.leave+Math.min(44,(p.arrive-p.leave)*.4),cx(prev),cy(prev),1,1,angle]);
      }
      if(j>start && !i && p.count){
        // Slow the approach, then close the jaw and move over the cleared cell.
        frames.push([p.arrive-Math.round(128*pace),(cx(prev)+cx(q))*.5,(cy(prev)+cy(q))*.5,1,1,angle]);
      }
      frames.push([p.arrive,cx(q),cy(q),k,enabled?1:0,angle]);
      if(p.go>p.arrive)frames.push([p.go,cx(q),cy(q),1,enabled?1:0,angle]);
      if(enabled)seen=true;
    }
    if(!seen)continue;
    const final=frames.at(-1);
    frames.push([end,...final.slice(1)],[end+370,...final.slice(1,3),.1,0,final[5]],[duration,...final.slice(1,3),.1,0,final[5]]);
    const movement=motion('part'+i,frames);
    if(i){
      const c=['','#ffb471','#ffad66','#ffa35e','#ff9957','#f18b48','#e27e40','#d77238','#c66a32','#b46130','#a7562c'][i];
      shape+='<g class="trail" '+movement+'>'+box(-r,-r,2*r,2*r,c,4.1,'stroke="#04140f" stroke-width="1.3"')+'</g>';
    }else{
      const jaw=[[0,0,0,1,0]];
      for(const p of bites){
        const t=p.arrive;
        jaw.push([p.leave,0,0,.1,0],[p.leave+(t-p.leave)*.4,0,0,1,1],[t-16,0,0,1,1],[t+13,0,0,.1,0]);
      }
      jaw.push([duration,0,0,.1,0]);
      shape+='<g class="trail" '+movement+'>'+
        box(-11.6,-11.6,23.2,23.2,'#ffcb85',6,'stroke="#081b12" stroke-width="1.6"')+
        dot(1,-5.4,2.45,bg)+dot(1,5.4,2.45,bg)+dot(1.8,-6.1,.85,white)+dot(1.8,4.7,.85,white)+
        '<g '+motion('jaw',jaw)+'><path d="M3 0L12 -5.7V5.7Z" fill="#102d1e"/><path d="M7 0H13L16 -2M13 0L16 2" fill="none" stroke="#ff7860" stroke-width="1.6" stroke-linecap="round"/></g></g>';
    }
  }
  return {shape:shape+effects,css,food};
}
function chart(cols,baseY,mobile,tag){
  const step=21;
  const x=mobile?67:80;
  const last=x+step*cols.length;
  const point=i=>x+(i+.5)*step;
  const top=baseY, bottom=top+112;
  const rowY=bottom+57;
  const pixels=snake(cols,step,x,rowY,tag);
  let body='';
  for(let v of [0,3,7]){
    body+=text(x-16,bottom-16*v+6,v,18,muted,500,end);
    body+=line('M'+x+' '+(bottom-16*v)+'H'+last,'#25513f',1.3,v?'stroke-dasharray="3 7"':'');
  }
  const y=i=>bottom-cols[i].active*16;
  let curve='M'+point(0)+' '+y(0);
  for(let i=1;i<cols.length;i++){
    const mid=point(i)-step/2;
    curve+=' C'+mid+' '+y(i-1)+' '+mid+' '+y(i)+' '+point(i)+' '+y(i);
  }
  body+='<path fill="url(#area)" d="'+curve+'V'+bottom+'H'+point(0)+'Z"/>';
  body+=line(curve,mint,3.6,'stroke-linecap="round" stroke-linejoin="round"');
  const peak=Math.max(...cols.map(w=>w.active));
  let lastLabel=-5;
  cols.forEach((w,i)=>{
    if(w.active){
      const hot=w.active===peak;
      if(hot)body+=dot(point(i),y(i),10,orange,'class="pulse" opacity=".23"');
      body+=dot(point(i),y(i),hot?5.3:3.8,hot?orange:white,'stroke="#061d15" stroke-width="1.5"');
    }
    const usable=w.days.filter(d=>d.count!==null);
    let labelDay=usable.find(d=>d.date.endsWith('-01'));
    // Do not use the remaining days of June to label a row starting in July.
    if(!i && !labelDay && usable.length && +usable[0].date.slice(-2)<=15) labelDay=usable[0];
    if(labelDay&&i-lastLabel>=3&&i<=cols.length-2){
      body+=text(x+i*step,bottom+34,months[+labelDay.date.slice(5,7)-1],mobile?21:19,muted,500);
      lastLabel=i;
    }
    w.days.forEach(({date,count},j)=>{
      if(count===null)return;
      body+=box(x+step*i+2,rowY+step*j+2,step-4,step-4,palette[0],3.5,'data-day="'+date+'" data-n="'+count+'"');
      if(count)body+=pixels.food.get(date);
    });
  });
  ['Mon','Wed','Fri'].forEach((s,i)=>body+=text(x-13,rowY+(1.5+i*2)*step+6,s,17,muted,500,end));

  body+=pixels.shape;
  return {body,css:pixels.css};
}
function render(mobile){
  const W=mobile?660:1240,H=mobile?1244:711;
  let css='',b='';
  b+=box(1,1,W-2,H-2,bg,18,'stroke="'+border+'" stroke-width="2"');
  b+=box(2,2,W-4,56,'#0b251b',17)+box(2,29,W-4,28,'#0b251b');
  b+=line('M2 57H'+(W-2),border,1.5);
  b+=box(28,23,13,13,mint,2,'class="status"');
  b+=text(56,36,'masked-shinobi: activity',mobile?21:20,white,500,'font-family="'+mono+'"');
  b+=text(W-29,36,fmt(asOf),mobile?21:19,light,500,end+' font-family="'+mono+'"');
  if(mobile){
    b+=metric(0,32,91,true)+metric(1,361,91,true)+metric(2,32,231,true)+metric(3,361,231,true);
    b+=line('M330 87V329M31 208H629',border,1.5);
  }else{
    [45,350,651,951].forEach((x,i)=>b+=metric(i,x,95,false));
    for (let x of [310,610,910])b+=line('M'+x+' 95v96',border,2);
  }
  const sep=mobile?358:229, pad=mobile?30:42;
  b+=line('M'+pad+' '+sep+'H'+(W-pad),border,1.6);
  b+=text(pad,sep+54,'Active days per week',mobile?32:30,white,700);
  b+=text(mobile?pad:W-pad,sep+(mobile?96:53),num(total)+' '+label+'  ·  '+daysText,mobile?24:22,mint,500,mobile?'':end);
  const pieces=mobile?[weeks.slice(0,26),weeks.slice(26)]:[weeks];
  pieces.forEach((part,i)=>{
    const result=chart(part,(mobile?488:sep+95)+i*362,mobile,i);
    b+=result.body;
    css+=result.css;
  });
  const fy=H-30;
  b+=text(pad,fy,fmt(first)+' – '+fmt(asOf),19,muted,400);
  const gx=W-pad-170;
  b+=text(gx-12,fy,'Less',18,muted,500,end);
  palette.forEach((c,i)=>b+=box(gx+i*22,fy-15,17,17,c,3));
  b+=text(gx+118,fy,'More',18,muted,500);
  const desc=owner+' on '+fmt(asOf)+'. '+num(contributions)+' total contributions, '+repos+' public repositories excluding forks. Current streak '+current+' days, longest streak '+best+' days. '+num(total)+' '+label+' across '+active+' days from '+fmt(first)+' to '+fmt(asOf)+'.';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="activity-title">
<title id="activity-title">${desc}</title>
<defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#6bffa9" stop-opacity=".45"/><stop offset="1" stop-color="#2fbf7f" stop-opacity=".045"/></linearGradient></defs>
<style>
text{font-family:Inter,"Segoe UI",Arial,sans-serif}
text[font-family]{font-family:${mono}}
.fx,.trail{opacity:0}
.status{animation:pulse 2.6s ease-in-out infinite}
.pulse{animation:pulse 2.8s ease-in-out infinite}
@keyframes pulse{50%{opacity:.1}}
${css}
@media(prefers-reduced-motion:reduce){*{animation:none!important}.trail,.fx{display:none}}
</style>
${b}
</svg>\n`;
}
const folder='assets/terminal';
await mkdir(folder,{recursive:true});
const normal=render(false),small=render(true);
await writeFile(folder+'/activity.svg',normal);
await writeFile(folder+'/activity-small.svg',small);
