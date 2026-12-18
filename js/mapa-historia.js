/* Mapa guiado pela história: cena, deslocamento e movimento no combate */
/* ---------- mapa guiado pela história ---------- */
let andando=false;
const DIRS=(dx,dy)=>{if(!dx&&!dy)return'aqui';const a=Math.atan2(dy,dx)*180/Math.PI;return['leste','sudeste','sul','sudoeste','oeste','noroeste','norte','nordeste'][((Math.round(a/45)%8)+8)%8]};
function portalE(m){m=m||G.mapa;if(!m||m.temp)return null;for(let y=0;y<m.h;y++){const x=m.t[y].indexOf('E');if(x>=0)return[x,y]}return null}
const portalAberto=m=>!!portalE(m)&&!(m.vermelho&&!m.chefeOk);
function salaDe(m,x,y){return(m.salas||[]).find(s=>x>=s.x&&x<s.x+s.w&&y>=s.y&&y<s.y+s.h)||null}
function ondeTxt(m,x,y){const s=salaDe(m,x,y);const d=cheb(x,y,m.px,m.py);return(s?'sala '+s.id:'corredor')+', '+(d<=1?'ao lado do jogador':d+' quadrados a '+DIRS(x-m.px,y-m.py))}
function salaDist(m,r,B){let d=-1;for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++){const v=B.d[y*m.w+x];if(v>=0&&(d<0||v<d))d=v}return d}
function mapaTxt(){const m=G.mapa;if(!m)return'nenhum';m.visit=m.visit||[];const vz=(x,y)=>m.vis[y*m.w+x]==='1';
let s=`${m.nome} (${TEMAS[m.tema].n}${m.seguro?', área segura':', Rank '+RN(m.rank)}). Chefe ${m.chefeOk?'derrotado':'vivo'}${m.vermelho?'; PORTÃO VERMELHO (sem saída até o chefe cair)':''}.`;
const S=m.salas||[],aq=salaDe(m,m.px,m.py),B=mBfs(m,m.px,m.py);
if(S.length)s+=` Jogador: ${aq?'sala '+aq.id:'num corredor'}${m.t[m.py][m.px]==='E'?' (sobre o portal de saída)':''}.`;
if(S.length&&!m.temp)s+=' Salas: '+S.map((r,i)=>{if(r===aq)return null;const c=[r.x+(r.w>>1),r.y+(r.h>>1)];const d=salaDist(m,r,B);const t=[];if(i===0)t.push(m.seguro?'entrada':'portal de saída');if(i===S.length-1&&!m.seguro)t.push(m.chefeOk?'sala do chefe (vazia)':'mana muito forte: provável chefe');return`${r.id} (${DIRS(c[0]-m.px,c[1]-m.py)}, ${d<0?'sem caminho conhecido (passagem fechada)':d+' passos'}, ${m.visit.includes(r.id)?'visitada':'inexplorada'}${t.length?', '+t.join(', '):''})`}).filter(Boolean).join('; ')+'.';
{const pe=portalE(m);if(pe)s+=` ${m.seguro?'Porta de entrada':'Portal de saída'}: ${ondeTxt(m,pe[0],pe[1])}${m.seguro?'':portalAberto(m)?' (aberto: rota de fuga)':' (FECHADO até o chefe cair)'}.`}
const NO={bau:'baú',cristal:'cristal de mana',alavanca:'alavanca',runa:'runa'};const ob=(m.obj||[]).filter(o=>!o.ok&&vz(o.x,o.y));if(ob.length)s+=' Objetos visíveis: '+ob.map(o=>NO[o.tipo]+' ('+ondeTxt(m,o.x,o.y)+')').join('; ')+'.';
const ar=(m.arm||[]).filter(a=>a.vis&&!a.ok);if(ar.length)s+=' Armadilhas conhecidas: '+ar.length+' (o app desvia delas).';
if(!C){const mo=m.ev.filter(e=>e.tipo==='monstros'&&!e.ok&&vz(e.x,e.y));if(mo.length)s+=' Sinais de monstros (olhos vermelhos no escuro): '+mo.map(e=>ondeTxt(m,e.x,e.y)).join('; ')+'.';
const ce=(G.cena||[]).filter(c=>c.x!=null);if(ce.length)s+=' Personagens no mapa: '+ce.map(c=>c.nome+' ['+c.lado+'] '+ondeTxt(m,c.x,c.y)).join('; ')+'.'}
if(C&&C.grid){s+=' COMBATE NO MAPA. Inimigos: '+C.ini.filter(e=>e.pv>0&&e.x!=null).map(e=>e.nome+' '+e.pv+'/'+e.pvMax+' PV, '+ondeTxt(m,e.x,e.y)).join('; ')+'.';const al=C.inv.filter(a=>a.x!=null||a.pv<=0||a.fora);if(al.length)s+=' Aliados: '+al.map(a=>a.nome+(a.fora?' (fugiu ferido pelo portal)':a.pv<=0?' (caído)':' '+a.pv+'/'+a.pvMax+' PV, '+ondeTxt(m,a.x,a.y))).join('; ')+'.'}
return s}
/* elenco da cena */
function cenaSet(arr){const old=(G.cena||[]).slice(),usd=new Set();G.cena=arr.filter(c=>c&&c.nome).slice(0,10).map(c=>{const lado=['aliado','neutro','inimigo'].includes(c.lado)?c.lado:'neutro';const n={nome:String(c.nome).slice(0,40),lado,rank:RK.includes(c.rank)?c.rank:'',papel:String(c.papel||'').slice(0,30),tipo:['elite','chefe'].includes(c.tipo)?c.tipo:['elite','chefe'].includes(c.papel)?c.papel:'',onde:String(c.onde||'').slice(0,20)};
const i=old.findIndex((o,j)=>!usd.has(j)&&o.nome===n.nome);if(i>=0){usd.add(i);const o=old[i];if(o.x!=null&&o.onde===n.onde&&o.lado===n.lado){n.x=o.x;n.y=o.y}}return n});cenaPos()}
function cenaReset(){(G.cena||[]).forEach(c=>{c.x=null;c.y=null})}
function cenaPos(){const m=G.mapa;if(!m||!G.cena||C)return;const oc=new Set([m.py*m.w+m.px]);G.cena.forEach(c=>{if(c.x!=null&&mWalk(m,c.x,c.y)&&!oc.has(c.y*m.w+c.x))oc.add(c.y*m.w+c.x);else c.x=null});
const B=mBfs(m,m.px,m.py);const faixa=(a,b)=>{const r=[];for(let k=0;k<B.d.length;k++)if(B.d[k]>=a&&B.d[k]<=b&&!oc.has(k)&&m.t[(k/m.w)|0][k%m.w]!=='E')r.push(k);return r.sort((x,y)=>B.d[x]-B.d[y])};
G.cena.forEach(c=>{if(c.x!=null)return;let op=[];const pe=/sa[ií]da|portal|fug/i.test(c.onde)&&portalE(m);if(pe){for(let y=pe[1]-1;y<=pe[1]+1;y++)for(let x=pe[0]-1;x<=pe[0]+1;x++){const k=y*m.w+x;if(mWalk(m,x,y)&&!oc.has(k))op.push(k)}}else{const sl=(m.salas||[]).find(s=>s.id.toLowerCase()===c.onde.toLowerCase());
if(sl){for(let y=sl.y;y<sl.y+sl.h;y++)for(let x=sl.x;x<sl.x+sl.w;x++){const k=y*m.w+x;if(mWalk(m,x,y)&&!oc.has(k))op.push(k)}}}
let k;if(op.length)k=op[Math.floor(Math.random()*op.length)];else{op=c.lado==='aliado'?faixa(1,2):c.lado==='inimigo'?faixa(3,6):faixa(1,3);if(!op.length)op=faixa(1,60);if(!op.length)return;k=c.lado==='aliado'?op[0]:op[Math.floor(Math.random()*op.length)]}
c.x=k%m.w;c.y=(k/m.w)|0;oc.add(k);revelar(m,c.x,c.y,1)})}
function cenaSegue(m){const al=(G.cena||[]).filter(c=>c.lado==='aliado'&&c.x!=null&&(!c.onde||/junto|perto|grupo/i.test(c.onde)));if(!al.length)return;const oc=new Set([m.py*m.w+m.px]);(G.cena||[]).forEach(c=>{if(c.x!=null&&!al.includes(c))oc.add(c.y*m.w+c.x)});let i=0;
al.forEach(c=>{while(i<m.trail.length){const [x,y]=m.trail[i++];const k=y*m.w+x;if(!oc.has(k)&&mWalk(m,x,y)){c.x=x;c.y=y;oc.add(k);return}}oc.add(c.y*m.w+c.x)})}
/* deslocamento decidido pela história */
function alvoMover(m,d){const k=String(d||'').toLowerCase().trim();const S=m.salas||[];const B=mBfs(m,m.px,m.py);const vis=(x,y)=>m.vis[y*m.w+x]==='1';
const sala=r=>{const c=[r.x+(r.w>>1),r.y+(r.h>>1)];let b=null,bv=1e9;for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++){if(!mWalk(m,x,y)||B.d[y*m.w+x]<0)continue;const v=cheb(x,y,c[0],c[1]);if(v<bv){bv=v;b=[x,y]}}return b};
const r=S.find(s=>s.id.toLowerCase()===k);if(r)return sala(r)?{p:sala(r),n:'a sala '+r.id}:null;
if(/sa[ií]da|entrada|portal/.test(k)){for(let y=0;y<m.h;y++){const x=m.t[y].indexOf('E');if(x>=0&&B.d[y*m.w+x]>=0)return{p:[x,y],n:'o portal de saída'}}return null}
if(/chefe/.test(k)&&S.length>1){const p=sala(S[S.length-1]);return p?{p,n:'a sala mais profunda'}:null}
const tp=/ba[uú]/.test(k)?'bau':['cristal','alavanca','runa'].find(t=>k.includes(t));
if(tp){let b=null,bd=1e9;(m.obj||[]).forEach(o=>{if(o.tipo!==tp||o.ok||!vis(o.x,o.y))return;const v=B.d[o.y*m.w+o.x];if(v>=0&&v<bd){bd=v;b=o}});return b?{p:[b.x,b.y],o:b,n:'o objeto'}:null}
const npc=(G.cena||[]).find(c=>c.x!=null&&c.nome.toLowerCase()===k);if(npc)return{p:[npc.x,npc.y],adj:1,n:npc.nome};
const nv=S.filter(s=>!(m.visit||[]).includes(s.id)&&salaDist(m,s,B)>0).sort((a,b)=>salaDist(m,a,B)-salaDist(m,b,B));if(nv.length&&!m.temp)return{p:sala(nv[0]),n:'a sala '+nv[0].id};
let b=null,bd=1e9;for(let j=0;j<B.d.length;j++){const v=B.d[j];if(v<3||v>=bd)continue;const x=j%m.w,y=(j/m.w)|0;if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,c])=>x+a>=0&&y+c>=0&&x+a<m.w&&y+c<m.h&&!vis(x+a,y+c))){bd=v;b=[x,y]}}return b?{p:b,n:'o desconhecido'}:null}
function andarAuto(){const m=G.mapa;if(!m||!m.dest||C||busy||G.teste||G.morto)return;const d=m.dest;m.dest=null;const a=alvoMover(m,d);
if(!a||!a.p){sys('[MAPA] Não há caminho conhecido até esse destino.');save();renderAll();return}
const [tx,ty]=a.p;const blk=new Set((m.arm||[]).filter(t=>t.vis&&!t.ok).map(t=>t.y*m.w+t.x));let B=mBfs(m,m.px,m.py,blk);let k=ty*m.w+tx;if(B.d[k]<0)B=mBfs(m,m.px,m.py);if(B.d[k]<0)return;
const path=[];while(k!==m.py*m.w+m.px&&k>=0){path.unshift(k);k=B.p[k]}if(a.o||a.adj)path.pop();
clearTimeout(andarT);andando=true;const fim=()=>{andando=false;save();renderAll()};
const step=()=>{if(G.mapa!==m||m.trava||busy||G.teste||C){fim();return}if(!path.length){andando=false;if(a.o&&!a.o.ok&&cheb(a.o.x,a.o.y,m.px,m.py)<=1){interagir(m,a.o);return}fim();return}
const j=path.shift();passo(m,j%m.w,(j/m.w)|0);if(m.trava||G.teste||busy){fim();return}desenharMapa();andarT=setTimeout(step,120)};step()}
/* combate: posições e movimento */
function ocupT(u){const m=G.mapa,s=new Set();if(!(u&&u._p))s.add(m.py*m.w+m.px);if(C){for(const e of C.ini)if(e!==u&&e.pv>0&&e.x!=null)s.add(e.y*m.w+e.x);for(const a of C.inv)if(a!==u&&a.pv>0&&a.x!=null)s.add(a.y*m.w+a.x)}return s}
function moverPara(u,tx,ty,max,alc,salta){const m=G.mapa;alc=alc||1;const B=mBfs(m,tx,ty);const oc=ocupT(u);let x=u.x,y=u.y,n=0,lf=[x,y,0];
if(B.d[y*m.w+x]<0){if(!salta)return{n:0,adj:false};let b=null,bd=1e9;for(let k=0;k<B.d.length;k++){if(B.d[k]<1||B.d[k]>3||oc.has(k))continue;if(B.d[k]<bd){bd=B.d[k];b=k}}if(b==null)return{n:0,adj:false};u.x=b%m.w;u.y=(b/m.w)|0;return{n:1,adj:cheb(u.x,u.y,tx,ty)<=alc,salto:1}}
while(n<max&&cheb(x,y,tx,ty)>alc){let best=null,bd=B.d[y*m.w+x];for(const [nx,ny] of mNb(m,x,y)){const j=ny*m.w+nx;if(B.d[j]<0||(nx===tx&&ny===ty))continue;if(B.d[j]<bd||(best&&B.d[j]===bd&&!oc.has(j)&&oc.has(best[1]*m.w+best[0]))){bd=B.d[j];best=[nx,ny]}}if(!best||bd>=B.d[y*m.w+x])break;x=best[0];y=best[1];n++;if(!oc.has(y*m.w+x))lf=[x,y,n]}
u.x=lf[0];u.y=lf[1];return{n:lf[2],adj:cheb(u.x,u.y,tx,ty)<=alc}}
/* Velocidade (quadrados por turno) de inimigos e aliados; o jogador usa movMax() = 4 + bônus de AGI. */
function vel(u){let v=4+Math.floor(Math.max(0,ri(u.rank))/2);const n=((u.papel||'')+' '+u.nome).toLowerCase();
if(u.tipo==='elite'||u.tipo==='chefe')v++;if(/lobo|c[aã]o|fera|hiena|aranha|inseto|vespa|assassin|batedor|ladr|arque|atirad|atacante/.test(n))v++;if(/tanque|escudo|golem|zumbi|acorrent|lento|gigante|ogro/.test(n))v--;return Math.max(2,Math.min(8,v))}
function posInv(){const m=G.mapa;if(!C||!C.grid||!m)return;const need=C.inv.filter(s=>s.pv>0&&!s.fora&&(s.x==null||!mWalk(m,s.x,s.y)));if(!need.length)return;need.forEach(s=>{s.x=null});const oc=ocupT(null);const B=mBfs(m,m.px,m.py);const op=[];for(let k=0;k<B.d.length;k++)if(B.d[k]>=1&&!oc.has(k))op.push(k);op.sort((a,b)=>B.d[a]-B.d[b]);need.forEach(s=>{const k=op.shift();if(k==null)return;s.x=k%m.w;s.y=(k/m.w)|0;revelar(m,s.x,s.y,1)})}
const nSomb=()=>C?C.inv.filter(s=>!s.aliado).length:0;
const nomeAl=s=>(s.aliado||s.tmp?'':'Sombra ')+s.nome;
/* Recursos dos NPCs (item 13): conjuradores usam MP; combatentes usam Vigor. Técnica = golpe com o dobro de dados. */
const npcCaster=u=>/cura|curand|sacerd|cl[eé]rig|suporte|healer|mago|feiti|bruxa|xam|necro|lich/i.test((u.papel||'')+' '+u.nome);
function npcMana(u,full){if(!u)return u;const mu=(R[u.rank]||R.E).mult,tm=u.tipo==='chefe'?2.5:u.tipo==='elite'?1.5:1;u.rec=npcCaster(u)?'mp':'vg';u.enMax=Math.round((u.rec==='mp'?20:12)*mu*tm);if(full||u.en==null)u.en=u.enMax;return u}
function npcRegen(u){if(u.enMax==null)npcMana(u,1);const mu=(R[u.rank]||R.E).mult;u.en=Math.min(u.enMax,u.en+(u.rec==='mp'?Math.max(1,Math.round(2*mu)):1))}
const recN=u=>u.rec==='mp'?'MP':'Vigor';
function npcTec(u){if(u.enMax==null)npcMana(u,1);const c=Math.round(10*(R[u.rank]||R.E).mult);if(u.en>=c&&Math.random()<.35){u.en-=c;return`TÉCNICA (−${c} ${recN(u)}): `}return''}
function aliadoAge(s){if(s.pv<=0||s.fora||!vivos().length)return;const m=G.mapa,grid=C.grid&&m&&s.x!=null;const nm=nomeAl(s);
if(s.aliado&&/cura|curand|sacerd|cl[eé]rig|suporte|healer/i.test(s.papel||'')){const p=P();const fr=[{n:'você',pv:p.pv,mx:pvMax(),f:v=>(p.pv=Math.min(pvMax(),p.pv+v))}].concat(C.inv.filter(a=>a.pv>0).map(a=>({n:a.nome,pv:a.pv,mx:a.pvMax,f:v=>(a.pv=Math.min(a.pvMax,a.pv+v))})));fr.sort((a,b)=>a.pv/a.mx-b.pv/b.mx);const t=fr[0];
if(s.enMax==null)npcMana(s,1);const cc=Math.round(6*(R[s.rank]||R.E).mult);if(t.pv/t.mx<.5&&s.en>=cc){s.en-=cc;const dd=rollD(...s.d);const bb=Math.round(s.b/2);const v=Math.max(1,dd.s+bb);const nv=t.f(v);log('r',`${nm} ${t.n===s.nome?'se cura':'cura '+t.n} (−${cc} ${recN(s)}): ${dd.t} +${bb} = +${v} PV (${nv}/${t.mx}).`);return}}
if(s.aliado&&s.pv<=s.pvMax*.2&&grid&&portalAberto(m)){const pe=portalE(m);if(cheb(s.x,s.y,pe[0],pe[1])>1){const mv=moverPara(s,pe[0],pe[1],vel(s),1,true);log('r',`${nm} está muito ferido e recua ${mv.n} quadrado(s) em direção ao portal de saída.`)}if(cheb(s.x,s.y,pe[0],pe[1])<=1){s.fora=1;s.x=null;s.y=null;log('r',`${nm} atravessa o portal de saída e deixa o combate.`)}return}
const longe=/arque|atirad|besta|mago|feiti|bruxa|xam|sacerd|curand|suporte|lan[cç]ador|arco/i.test((s.papel||'')+' '+s.nome);const alc=longe?8:1;
let e=alvo();if(grid){const dist=a=>cheb(a.x,a.y,s.x,s.y);if(!e||e.x==null||dist(e)>alc+4)e=vivos().filter(v=>v.x!=null).sort((a,b)=>dist(a)-dist(b))[0]||e;if(!e)return;
if(dist(e)>alc){const mv=moverPara(s,e.x,e.y,vel(s),alc,true);if(!mv.adj){if(mv.n)log('r',`${nm} avança ${mv.n} quadrado(s) em direção a ${e.nome}.`);return}}}
if(!e)return;const tec=npcTec(s);const r=d20();const tot=r.v+s.atk+(s.pat||0);const hit=r.v!==1&&(r.v===20||tot>=e.def);
if(hit){const dd=rollD(s.d[0]*(tec?2:1),s.d[1]);const fin=Math.max(1,dd.s+s.b-e.rd);e.pv=Math.max(0,e.pv-fin);log('r',`${tec}${nm}${longe?' (à distância)':''} vs ${e.nome}: ${r.t} +${s.atk+(s.pat||0)} = ${tot} → acerta, ${fin} de dano. ${e.nome}: ${e.pv}/${e.pvMax}`);
if(e.pv<=0){e.killer=s.aliado?'a':s.tmp?'p':'s';s.kills=(s.kills||0)+1;if(!s.tmp&&!s.aliado&&s.kills%10===0&&s.pat<5){s.pat++;s.patente=PAT[s.pat];s.pvMax=Math.round(s.pvMax*1.1);sys('[SISTEMA] '+s.nome+' subiu para '+s.patente)}}}
else log('r',`${tec}${nm} vs ${e.nome}: ${r.t} → erra`)}
function atkAliado(e,s,carga){const tec=npcTec(e);const r=d20(carga?-1:0);const tot=r.v+e.atk;const nm=nomeAl(s);
if(r.v!==1&&(r.v===20||tot>=s.def)){const dd=rollD(e.d[0]*(tec?2:1),e.d[1]);const fin=Math.max(1,dd.s+e.b-s.rd);s.pv=Math.max(0,s.pv-fin);log('r',`${tec}${e.nome} ${carga?'avança e ':''}ataca ${nm}: ${r.t} +${e.atk} = ${tot} → ${fin} de dano (${s.pv}/${s.pvMax})${s.pv<=0?(s.aliado?'. '+s.nome+' cai!':s.tmp?'. A invocação se desfaz.':'. A sombra se desfaz (volta após descanso curto).'):''}`)}
else log('r',`${tec}${e.nome} ${carga?'avança e ':''}ataca ${nm}: ${r.t} → erra`)}
function passosAte(e){const m=G.mapa;if(!m||!e||e.x==null)return-1;if(cheb(m.px,m.py,e.x,e.y)<=1)return 0;const B=mBfs(m,m.px,m.py,ocupT({_p:1}));let r=-1;for(let k=0;k<B.d.length;k++){const v=B.d[k];if(v>0&&(r<0||v<r)&&cheb(k%m.w,(k/m.w)|0,e.x,e.y)<=1)r=v}return r}
/* quantos quadrados o jogador precisa andar para ficar ao lado do alvo, se couber no movimento deste turno (0 = não precisa ou não dá) */
function aproxN(){if(!C||!C.grid||!G.mapa||sobre()||!(C.movRest>0))return 0;const n=passosAte(alvo());return n>0&&n<=C.movRest?n:0}
function avancarJog(e){const m=G.mapa;const B=mBfs(m,m.px,m.py,ocupT({_p:1})),Bt=mBfs(m,e.x,e.y);const sc=k=>cheb(k%m.w,(k/m.w)|0,e.x,e.y)<=1?0:Bt.d[k]>=0?Bt.d[k]:999;let best=null,bs=sc(m.py*m.w+m.px),bd=0;
for(let k=0;k<B.d.length;k++){const dd=B.d[k];if(dd<1||dd>C.movRest)continue;const v=sc(k);if(v<bs||(v===bs&&best!=null&&dd<bd)){bs=v;best=k;bd=dd}}
if(best==null)return{n:0,adj:cheb(m.px,m.py,e.x,e.y)<=1};m.px=best%m.w;m.py=(best/m.w)|0;return{n:bd,adj:cheb(m.px,m.py,e.x,e.y)<=1}}
function recuar(){const m=G.mapa;const B=mBfs(m,m.px,m.py,ocupT({_p:1}));const en=vivos().filter(e=>e.x!=null);if(!en.length)return;const md=(x,y)=>Math.min(...en.map(e=>cheb(e.x,e.y,x,y)));let best=null,bs=-1,bd=0;
for(let k=0;k<B.d.length;k++){const dd=B.d[k];if(dd<1||dd>C.movRest)continue;const sc=md(k%m.w,(k/m.w)|0);if(sc>bs||(sc===bs&&dd<bd)){bs=sc;best=k;bd=dd}}
if(best==null||bs<=md(m.px,m.py)){log('r','Movimento: não há para onde recuar.');return}m.px=best%m.w;m.py=(best/m.w)|0;C.movRest-=bd;revelar(m);log('r',`Movimento: você recua ${bd} quadrado(s) e abre distância.`)}

