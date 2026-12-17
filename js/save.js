/* Persistência: saves na conta (db) com reserva no aparelho */
/* ---------- persistência ---------- */
const LS='slrpg_';
function lsGet(k){try{return localStorage.getItem(LS+k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(LS+k,v)}catch(e){}}
async function rd(k){if(db&&uid){try{const s=await db.doc('data/users/'+uid+'/'+k).get();return s.exists?s.data():null}catch(e){}}const v=lsGet(k);return v?JSON.parse(v):null}
async function wr(k,v){if(db&&uid){try{await db.doc('data/users/'+uid+'/'+k).set(v);return true}catch(e){}}lsSet(k,JSON.stringify(v));return false}
async function del(k){if(db&&uid){try{await db.doc('data/users/'+uid+'/'+k).delete()}catch(e){}}try{localStorage.removeItem(LS+k)}catch(e){}}
function save(){if(!G)return;clearTimeout(saveT);$('#saveSt').textContent='Salvando…';saveT=setTimeout(async()=>{const ok=await wr('slot'+slot,{json:(G.cmb=cSer(),JSON.stringify(G)),info:P()?P().nome+' · Nv.'+P().nv+' · Rank '+RN(P().rank):'Em criação',t:Date.now()});$('#saveSt').textContent=ok?'Salvo na conta':'Salvo neste aparelho'},600)}

const IA_MSG='O Mestre de IA não está disponível nesta tela. Para jogar com narração, entre na sua conta do Claude e abra o link do jogo em claude.ai (no navegador do celular ou do PC) ou no app do Claude atualizado. Na primeira jogada, toque em Permitir quando o Claude pedir. Depois feche e abra o link de novo.';
let samP=null;
function iaSt(off){const e=$('#aiSt');if(!e)return;if(sample){e.className='ai ok';e.textContent='● Mestre de IA conectado';const hp=$('#aiHelp');if(hp)hp.style.display='none'}else if(off){e.className='ai off';e.textContent='● Mestre de IA indisponível nesta tela';const hp=$('#aiHelp');if(hp){hp.style.display='';hp.textContent=IA_MSG}}else{e.className='ai';e.textContent='● Conectando ao Mestre de IA…'}}
async function getSample(){if(sample)return sample;if(samP)await Promise.race([samP,new Promise(r=>setTimeout(r,20000))]);return sample}
async function boot(){
renderSlots();iaSt();
const use=window.claude&&window.claude.use;if(!use)iaSt(1);
if(use){
samP=claude.use('sample').then(s=>{sample=s;iaSt();return s}).catch(()=>null).then(s=>{if(!s)iaSt(1);return s});
claude.use('downloads').then(s=>{dl=s}).catch(()=>{});
const timer=setTimeout(()=>{$('#dbInfo').textContent='Saves neste aparelho';renderSlots()},10000);
try{const [dbx,us]=await Promise.all([claude.use('db'),claude.use('user')]);if(dbx&&us){db=dbx;uid=await us.id()}}catch(e){}
clearTimeout(timer);
}
$('#dbInfo').textContent=db&&uid?'Saves na sua conta':'Saves neste aparelho';
renderSlots();
}
async function renderSlots(){const box=$('#slots');let h='';for(let i=1;i<=3;i++){let s=null;try{s=await rd('slot'+i)}catch(e){}h+=`<div class="slot${s?' on':''}"><div class="nb">0${i}</div><div><div class="t">${s?esc(String(s.info||'').split(' · ')[0]):'Slot vazio'}</div><div class="mu">${s?esc(String(s.info||'').split(' · ').slice(1).join(' · '))+(String(s.info||'').includes(' · ')?' · ':'')+'salvo em '+new Date(s.t).toLocaleDateString('pt-BR'):'Um novo caçador pode despertar aqui.'}</div></div><div class="bt">${s?`<button data-c="${i}" class="p">Continuar</button><button data-x="${i}" aria-label="Apagar slot ${i}">Apagar</button>`:`<button data-n="${i}" class="p">Nova aventura</button>`}</div></div>`}box.innerHTML=h;
box.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>carregar(+b.dataset.c));
box.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>novo(+b.dataset.n));
box.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{if(b.dataset.ok){del('slot'+b.dataset.x).then(renderSlots)}else{b.dataset.ok=1;b.textContent='Confirmar?'}})}
async function carregar(n){const s=await rd('slot'+n);if(!s)return;try{G=JSON.parse(s.json)}catch(e){return}slot=n;if(!G.pc){novo(n,G);return}abrirJogo()}

