// อ่านใบรายงานแสดงผลการศึกษาสะสม จากภาพหน้า (gray) หรือจากข้อความใน PDF
(function(R){
const S=R.Seg||require('./seg.js').Seg,U=R.Rules||require('./rules.js').Rules;let M;
const dec=([s,b],n)=>{const t=atob(b),o=new Float32Array(n);for(let i=0;i<n;i++){let v=t.charCodeAt(i);if(v>127)v-=256;o[i]=v*s}return o};
function load(m){M={};for(const k in m){const q=m[k],[a,h,c]=q.n;M[k]={c:q.c,a,h,k:c,W0:dec(q.W0,a*h),b0:dec(q.b0,h),W1:dec(q.W1,h*c),b1:dec(q.b1,c)}}}
function logp(k,x){const m=M[k],H=Float32Array.from(m.b0);for(let i=0;i<m.a;i++)if(x[i])for(let j=0;j<m.h;j++)H[j]+=m.W0[i*m.h+j];const o=Float64Array.from(m.b1);for(let j=0;j<m.h;j++)if(H[j]>0)for(let c=0;c<m.k;c++)o[c]+=H[j]*m.W1[j*m.k+c];const mx=Math.max(...o);let s=0;for(let c=0;c<m.k;c++)s+=Math.exp(o[c]-mx);const L=Math.log(s)+mx;return o.map(v=>Math.max(-9,v-L))}
const top=(k,l)=>{let i=0;for(let j=1;j<l.length;j++)if(l[j]>l[i])i=j;return[M[k].c[i],Math.exp(l[i])]};
const KN=[...new Set([...Object.keys(U.N70),...Object.keys(U.N65),'108001'])];
const PI=10.95,MG=2.2;
function digits(b,w,h,x,y,n,pitch){let best=null;for(const dy of[0,1,-1,2,3,4,5,6]){if(dy&&best.s>-2)break;for(const dx of[-1,0,1]){const L=[];let s=0;for(let i=0;i<n;i++){const l=logp('d',S.patch(b,w,h,x-4+dx+Math.round(2.5+i*pitch),y-2+dy,15,20));L.push(l);s+=Math.max(...l)}if(!best||s>best.s)best={s,L,dy}}}return best}
function creditLog(b,w,h,cr){let o=null;for(const d of[0,1,2,3,4])for(const e of[1,2]){const l=logp('d',S.patch(b,w,h,cr.x-d,cr.y-e,15,20));if(!o)o=Array.from(l);else l.forEach((v,i)=>{if(v>o[i])o[i]=v})}return o}
function code(b,w,h,r,cl){if(r.x2-r.x>=65)return{code:'EEE001',p:1};const d=digits(b,w,h,r.x,r.y,6,PI);let k=null,ks=-1e9;const al=[];for(const c of KN){let s=0;for(let i=0;i<6;i++)s+=d.L[i][+c[i]];const q=U.credit(c,2565);if(cl&&q)s+=.5*Math.max(-4,cl[q]);al.push([c,s]);if(s>ks){ks=s;k=c}}al.sort((a,b)=>b[1]-a[1]);const alt=al.slice(0,6).map(([c,s])=>[c,ks-s]);const free=d.L.map(l=>top('d',l)[0]).join('');if(free!==k&&d.s-ks>6)return{code:free,p:Math.exp(d.s/6),unk:1};return{code:k,p:Math.exp(ks/6),alt}}
function number(b,w,h,m){let s='',p=1;for(const d of m){if(d.dot){s+='.';continue}const[c,q]=top('b',logp('b',S.patch(b,w,h,d.x,d.y,14,20)));s+=c;p=Math.min(p,q)}const v=parseFloat(s);return{v:/^\d+(\.\d+)?$/.test(s)?v:null,p}}
function studentId(b,w,h){for(const[s,e]of S.bands(b,w,250,372,130,230,1)){if(e-s<14||e-s>40)continue;const rs=S.runs(b,w,225,430,s,e,9);for(const[a,z]of rs){const t=S.tight(b,w,a,z,s,e);if(z-a<125||z-a>152)continue;let d=null;for(const pt of[10.45,10.55,10.65]){const q=digits(b,w,h,a,t[0],13,pt);if(!d||q.s>d.s)d=q}const id=d.L.map(l=>top('d',l)[0]).join('');if(/^[67]\d{12}$/.test(id)&&d.s>-6)return{id,p:Math.exp(d.s/13),box:nameBox(b,w,h,a,t[0]+d.dy)}}}return null}
// ชื่อในใบสแกนอยู่บรรทัดเดียวกับรหัส ทางขวาของคำว่า "ชื่อ :" -> คืนกรอบภาพ
function nameBox(b,w,h,x,y){const x0=x+378,x1=Math.min(w-20,x0+620);
 // แถวที่มีหมึกหนาแน่นใกล้แนวรหัส (ข้ามเส้นประเหนือบรรทัด)
 const bd=S.bands(b,w,x0,x1,y-26,y+54,1).flatMap(([s,e])=>{const o=[];let k=-1;for(let q=s;q<=e;q++){let n=0;if(q<e)for(let i=x0;i<x1;i++)n+=b[q*w+i];if(n>=9){if(k<0)k=q}else if(k>=0){o.push([k,q]);k=-1}}return o}).filter(([s,e])=>e-s>=7).sort((p,q)=>(q[1]-q[0])-(p[1]-p[0]))[0];if(!bd)return null;
 const y0=bd[0]-13,y1=bd[1]+9,g=S.runs(b,w,x0,x1,bd[0],bd[1],60).sort((p,q)=>(q[1]-q[0])-(p[1]-p[0]))[0];return g&&g[1]-g[0]>40?[g[0]-8,y0,g[1]-g[0]+16,y1-y0]:null}
const GV={A:4,'B+':3.5,B:3,'C+':2.5,C:2,'D+':1.5,D:1};
// เลือกชุดเกรดที่น่าจะเป็นที่สุดและให้ยอด CE/GP ตรงกับที่พิมพ์ไว้
function solve(rows,CE,GP){let st=new Map([['0|0',[{s:0,g:[]}]]]);const lab=M.g.c;for(const r of rows){const mx=Math.max(...r.l),sure=mx>-.02;const c=r.l.map((v,i)=>[lab[i],v]).filter(q=>q[0]!=='?'&&q[1]>(sure?mx-1e-9:-6.5)).sort((a,b)=>b[1]-a[1]).slice(0,7),n=new Map;for(const[k,arr]of st){const[a,q]=k.split('|').map(Number);for(const[g,v]of c){const ps=g in GV||g==='CE',A=a+(ps?r.credit:0),Q=q+(GV[g]||0)*r.credit;if(A>CE||Q>GP+1e-6)continue;const kk=A+'|'+Q,l=n.get(kk)||[];for(const e of arr)l.push({s:e.s+v,g:[...e.g,g]});l.sort((x,y)=>y.s-x.s);n.set(kk,l.slice(0,2))}}st=n}return st.get(CE+'|'+GP)||null}
function finish(ev){ // ev เรียงตามลำดับอ่าน: {row}|{tot}
 const sems=[];let c=[],k=0,T=null,C=null,H='';const push=()=>{if(c.length||T)sems.push({rows:c,tot:T,cum:C,term:H});if(c.length||T)H='';c=[];k=0;T=C=null};
 for(const e of ev){if(e.head){if(c.length||k)push();H=e.head;continue}if(e.row){if(k)push();c.push(e.row)}else{if(k===0)T=e.tot;else if(k===1)C=e.tot;k++}}push();
 const seen=new Map;for(const s of sems){const here=new Map;for(const r of s.rows){const bad=q=>here.has(q)||seen.has(q);if(r.alt&&bad(r.code)){const z=here.get(r.code)||seen.get(r.code),pick=x=>x.alt&&x.alt.slice(1).find(([c])=>!bad(c)&&U.credit(c,2565)===U.credit(x.code,2565));const a=pick(r),b=z&&pick(z);let t=null;if(a&&(!b||a[1]<=b[1]))t=[r,a];else if(b)t=[z,b];if(t&&t[1][1]<7){t[0].code=t[1][0];t[0].fixed=1;if(t[1][1]>3)t[0].unk=1}else r.unk=1}here.set(r.code,r)}for(const[c,r]of here){const g=U.norm(r.grade);if(g in GV||g==='CE')seen.set(r.code,r)}}
 for(const s of sems)for(const r of s.rows)delete r.alt;
 let prev=null;
 for(const s of sems){const f=()=>{let a=0,q=0;for(const r of s.rows){const g=U.norm(r.grade);if(g in GV||g==='CE'||g==='S')a+=+r.credit;q+=(GV[g]||0)*r.credit}return[a,q]};
  let[a,q]=f();
  if(s.tot&&!s.cum&&prev&&s.tot.ce>=prev.ce&&s.tot.ce-prev.ce<=30&&s.tot.gp>=prev.gp&&s.tot.ca>=prev.ca){s.cum=s.tot;s.tot={ca:0,ce:s.cum.ce-prev.ce,cp:s.cum.cp-prev.cp,gp:s.cum.gp-prev.gp,ok:s.cum.ok}} // อ่านได้แต่บรรทัดสะสม
  if(s.tot&&!s.tot.ok&&a===s.tot.ce&&s.tot.gpa!=null&&s.tot.cp&&Math.abs(q/s.tot.cp-s.tot.gpa)<.0102)s.tot={...s.tot,gp:q,ok:true};
  if(s.cum&&s.cum.ok)prev=s.cum;
  const sane=s.tot&&(s.tot.ok||(a===s.tot.ce&&q===s.tot.gp));
  if(sane&&(a!==s.tot.ce||q!==s.tot.gp)&&s.rows.every(r=>r.l)){const z=solve(s.rows,s.tot.ce,s.tot.gp);if(z&&z[0].s>-9){const amb=z[1]&&z[0].s-z[1].s<1.6;s.rows.forEach((r,i)=>{if(r.grade!==z[0].g[i]){r.grade=z[0].g[i];r.fixed=1}if(amb&&z[1].g[i]!==z[0].g[i])r.weak=1});[a,q]=f()}}
  s.match=!!sane&&a===s.tot.ce&&q===s.tot.gp;s.sum=[a,q];if(!s.term&&s.rows.length&&s.rows.every(r=>r.grade==='CE'))s.term='เทียบโอน';
  for(const r of s.rows){r.flag=!!(r.weak||r.unk||r.grade==='?'||r.grade===''||(!s.match&&r.p<.9));delete r.l}
  if(!s.match&&s.tot&&!s.rows.some(r=>r.flag))s.check=1}
 return sems}
function page(gray,w,h){const b=S.bin(gray),cs=S.codeRows(b,w,h).filter(r=>r.y>362||r.x2-r.x<63),ev=[];let bottom=h;
 for(const r of cs){if(r.y>2085)continue;const yc=(r.y+r.y2)/2,cr=S.cell(b,w,h,r.x+608,r.x+650,yc),cl=cr&&creditLog(b,w,h,cr),c=code(b,w,h,r,cl);if(c.p<.35)continue;const gr=S.cell(b,w,h,r.x+654,r.x+735,yc-1);
  let cd=U.credit(c.code,2565);if(c.code==='005007'||c.code==='005008'||cd==null){if(U.credit(c.code,2570)&&cd==null)cd=3;if(cl){let k=1;for(const n of[1,2,3])if(cl[n]>cl[k])k=n;cd=k}}
  let g='',p=0,l=new Float64Array(M.g.k).fill(-3);if(gr){l=logp('g',S.patch(b,w,h,gr.x-3,gr.y-3,46,24));[g,p]=top('g',l)}
  if(c.code==='EEE001'){if(g!=='PX'){g='';p=0}}else if(g==='PX'){g='';p=0}
  ev.push({k:[r.side,r.y],row:{code:c.code,credit:cd??'',grade:g==='?'||p<.35?'':g,p,l:Array.from(l),unk:c.unk||c.p<.6||(c.alt&&c.alt[1][1]<MG)?1:0,alt:c.alt,box:[Math.max(0,r.x-8),Math.round(yc-27),750,46]}})}
 const TR=S.totalRows(b,w,h,cs);for(const z of S.headRows(b,w,h,cs,TR.filter(t=>S.numbers(b,w,t)))){const y=number(b,w,h,z.Y).v,t=z.T.length===1?number(b,w,h,z.T).v:null;if(y>=2550&&y<=2599)ev.push({k:[z.side,z.y],head:(t>=1&&t<=3?t:'?')+'/'+y})}
 for(const t of TR){if(t.y>2080)continue;const N=S.numbers(b,w,t);if(!N){ev.push({k:[t.side,t.y],end:t.g[t.g.length-1][1]-t.g[0][0]>300});continue}const v=N.map(m=>number(b,w,h,m)),x=v.map(q=>q.v);if(x.slice(0,3).some(q=>q==null))continue;const q=x[3]!=null&&x[1]>=x[2]&&x[3]*2%1===0&&x[3]<=4*x[2],ok=q&&(x[4]==null||x[4]>4||!x[2]||Math.abs(x[3]/x[2]-x[4])<.0102);ev.push({k:[t.side,t.y],tot:{ca:x[0],ce:x[1],cp:x[2],gp:x[3],gpa:x[4],ok}})}
 ev.sort((a,c)=>a.k[0]-c.k[0]||a.k[1]-c.k[1]);let li=-1;ev.forEach((e,i)=>{if(e.row||e.tot)li=i});const end=ev.some((e,i)=>i>li&&e.end);return{id:studentId(b,w,h),ev:ev.filter(e=>!('end'in e)),end}}
// PDF ที่มีข้อความจริง
// ชื่อจากหน้าเว็บทะเบียน (ต่อท้ายรหัส) ตัวที่ PDF ทำหาย (\0) เติมจากชื่อในลิงก์ท้ายหน้าถ้ามี
function textName(items,id){const i=items.findIndex(t=>t.str.includes(id));if(i<0)return null;const y=items[i].transform[5];let s=items[i].str.split(id)[1]||'';for(let k=i+1;k<items.length&&(items[k].str===''||Math.abs(items[k].transform[5]-y)<4);k++)s+=items[k].str;
 s=s.replace(/^\s*ชื่?[อ\0]*\s*:?/,'').replace(/ํา/g,'ำ').replace(/ +/g,' ').trim();if(!/^[\u0e00-\u0e7fA-Za-z.\-\0 ]{4,80}$/.test(s))return null;
 const m=items.map(t=>t.str).join('').match(/studentname=([%0-9A-Za-z+.\-]+)/),u=m?m[1].replace(/%?$|%.$/,'').replace(/\+/g,' ').replace(/%([0-9A-F]{2})/gi,(_,h)=>{const c=parseInt(h,16);return String.fromCharCode(c>160?c-160+0xe00:c)}):'';
 let o='',j=0,use=!!u,miss=false;for(const c of s){if(c==='\0'){if(use&&/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/.test(u[j]||''))o+=u[j++];else miss=true;continue}if(use&&j<u.length){if(u[j]===c)j++;else use=false}o+=c}
 return{text:o,miss}}
function textPage(items,W){const L=[];for(const t of items){const s=t.str;if(!s.trim())continue;L.push({s,x:t.transform[4],y:t.transform[5]})}const all=L.map(l=>l.s).join(' '),id=(all.match(/(?:^|\D)([67]\d{12})(?!\d)/)||[])[1];const codes=L.filter(l=>/^\s*(\d{6}|EEE\d{3})(\s|$)/.test(l.s)).map(l=>l.x),mid=codes.some(x=>x>W*.45)?Math.min(...codes.filter(x=>x>W*.45))-4:W+1,ev=[];
 for(const side of[0,1]){const q=L.filter(l=>(l.x>=mid?1:0)===side).sort((a,b)=>b.y-a.y),ls=[];for(const l of q){const z=ls[ls.length-1];if(z&&Math.abs(z.y-l.y)<4)z.i.push(l);else ls.push({y:l.y,i:[l]})}
  for(const z of ls){const s=z.i.sort((a,b)=>a.x-b.x).map(l=>l.s).join(' ').replace(/\s+/g,' ').trim();let m=s.match(/^(\d{2} ?\d{4}|EEE\d{3}) (.*?) ?(\d{1,2}) ([A-D]\+? ?!|A|B\+?|C\+?|CE|D\+?|F[ae*]?|S|U|SU|W|I|P|PX|NP|Aud\.?)?$/);if(m){ev.push({row:{code:m[1].replace(' ',''),name:m[2],credit:+m[3],grade:/^C ?!$/.test(m[4]||'')?'CE':/!$/.test(m[4]||'')?'':m[4]==='F*'?'F':m[4]||'',p:m[4]?1:0}});continue}
   m=s.match(/^ภาค.*?(\d) ?\/ ?(25\d\d)$/)||s.match(/^ภาค\D*(\d)\D+(25\d\d)$/);if(m){ev.push({head:m[1]+'/'+m[2]});continue}
   if(/ชา ?CE$/.test(s)){ev.push({head:'เทียบโอน'});continue}
   // หน้าเว็บทะเบียน: C.Register C.Earn CA GP GPA ของภาค ตามด้วยยอดสะสม
   m=s.match(/^(\d+) (\d+) (\d+) ([\d.]+) (\d\.\d\d) (\d+) (\d+) (\d+) ([\d.]+) (\d\.\d\d)$/);if(m){for(const k of[1,6])ev.push({tot:{ca:+m[k],ce:+m[k+1],cp:+m[k+2],gp:+m[k+3],gpa:+m[k+4],ok:true}});continue}
   m=s.match(/CA ?([\d.]+) ?CE ?([\d.]+) ?CP ?([\d.]+) ?GP ?([\d.]+) ?GPA ?([\d.]+)/);if(m)ev.push({tot:{ca:+m[1],ce:+m[2],cp:+m[3],gp:+m[4],gpa:+m[5],ok:true}})}}
 return{id:id?{id,p:1}:null,name:id?textName(items,id):null,ev,end:/ดระเบ|contactstaff|-{3}[^-]{6,20}-{3}/.test(all.replace(/\s/g,''))}}
// รวมหลายหน้าเป็นรายคน
function students(pages){const o=[];pages.forEach((p,i)=>{const id=p.id?p.id.id:'',l=o[o.length-1];let s=id?o.find(q=>q.id===id):l;if(!s&&!(p.ev.length))return;if(!s){s={id,idp:p.id?p.id.p:0,ev:[],pages:[]};o.push(s)}if(p.name&&!s.name){s.name=p.name.text;s.nameMiss=p.name.miss}if(p.nameImg&&!s.nameImg)s.nameImg=p.nameImg;s.ev.push(...p.ev);s.pages.push(i+1);s.end=p.end});
 return o.filter(s=>s.ev.some(e=>e.row)).map(s=>{const sems=finish(s.ev),z=sems[sems.length-1],lc=[...sems].reverse().find(q=>q.cum)?.cum,cum=lc&&lc.ce<=lc.ca&&lc.ce>=lc.cp?lc:null;return{id:s.id,name:s.name||'',nameMiss:!!s.nameMiss,nameImg:s.nameImg||null,idp:s.idp,pages:s.pages,sems,truncated:!s.end&&(!z.tot||!cum||cum.ce<137),noEnd:!s.end,cum}})}
R.Reader={load,page,textPage,students}})(typeof window!=='undefined'?window:module.exports);
