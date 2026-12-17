/* Combate por turnos: iniciativa, ações, inimigos, aliados e fim de luta */
/* ---------- combate ---------- */
function iniciarCombate(lista){const p=P();C={ini:[],rod:1,alvo:0,esq:false,reac:false,used:{r:false,m:false},dist:'longe',pend:null,cat:'p',turnoIni:0,cds:{},buff:0,medo:0,expo:false,inv:[],extr:{},fim:null};
clearTimeout(andarT);andando=false;if(G.mapa)G.mapa.dest=null;G.sombras.forEach(s=>{delete s.x;delete s.y});
C.ini=lista.slice(0,8).map((e,i)=>{const r=RK.includes(e.rank)?e.rank:p.rank;const t=EN[r];const tp=['elite','chefe'].includes(e.tipo)?e.tipo:'comum';const m=tp==='chefe'?5:tp==='elite'?2:1;return{id:i,nome:String(e.nome||'Monstro').slice(0,40),rank:r,tipo:tp,pvMax:t[0]*m,pv:t[0]*m,def:t[1]+(tp==='chefe'?2:0),atk:t[2]+(tp==='chefe'?3:tp==='elite'?2:0),d:[t[3],t[4]],b:t[5],rd:t[6],cond:{}}});
{const cnt={};C.ini.forEach(e=>{e.base=e.nome;cnt[e.nome]=(cnt[e.nome]||0)+1});const k={};C.ini.forEach(e=>{if(cnt[e.base]>1&&!/\d$/.test(e.base)){k[e.base]=(k[e.base]||0)+1;e.nome=e.base+' '+k[e.base]}})}
(G.cena||[]).filter(c=>c.lado==='aliado').slice(0,6).forEach(c=>{const s=mkShadow(c.nome,RK.includes(c.rank)?c.rank:p.rank,'comum');s.tmp=1;s.aliado=1;s.papel=c.papel||'';C.inv.push(s)});
mapaCombate();sys('[ALERTA] Combate iniciado: '+C.ini.map(e=>e.nome+' (Rank '+RN(e.rank)+(e.tipo!=='comum'?', '+e.tipo:'')+')').join(', ')+(C.inv.length?'. Aliados: '+C.inv.map(s=>s.nome+(s.papel?' ('+s.papel+')':'')).join(', '):''));
const pi=d20();const pT=pi.v+INI();let txt=`Iniciativa: você ${pi.t} ${sg(INI())} = ${pT}`;C.ini.forEach(e=>{e.iv=d(20)+ri(e.rank);txt+=` · ${e.nome} ${e.iv}`});log('r',txt);
C.ord=C.ini.map(e=>({k:'e',e,v:e.iv})).concat([{k:'p',v:pT+0.5}]).sort((a,b)=>b.v-a.v);C.pos=0;
const top=Math.max(...C.ini.map(e=>ri(e.rank)));const dif=top-ri(p.rank);if(dif>=2){const cd=10+5*(dif-1);const r=d20();const bb=Math.max(bonus(at('INT')),bonus(at('VIT')));const tot=r.v+bb+M();if(tot>=cd){log('r',`Pressão de Rank: Teste de Vontade ${r.t} ${sg(bb)} +${M()} = ${tot} vs CD ${cd} → resistiu`)}else{C.medo=d(4);log('r',`Pressão de Rank: Teste de Vontade ${r.t} ${sg(bb)} +${M()} = ${tot} vs CD ${cd} → MEDO por ${C.medo} rodada(s): desvantagem nos ataques`)}}
avancar()}
const vivos=()=>C.ini.filter(e=>e.pv>0);
/* O combate em andamento vai junto no save (G.cmb), para não se perder ao recarregar a página. */
function cSer(){if(!C)return null;return{...C,ord:(C.ord||[]).map(o=>({k:o.k,v:o.v,i:o.e?o.e.id:-1})),inv:C.inv.map(s=>{const j=G.sombras.indexOf(s);return j>=0?{sb:j,x:s.x,y:s.y}:s})}}
function cDes(o){if(!o||!Array.isArray(o.ini)||!o.ini.length)return;C={...o,ord:(o.ord||[]).map(a=>({k:a.k,v:a.v,e:a.k==='e'?o.ini[a.i]:undefined})).filter(a=>a.k==='p'||a.e),inv:(o.inv||[]).map(s=>s&&s.sb!=null?(G.sombras[s.sb]?Object.assign(G.sombras[s.sb],{x:s.x,y:s.y}):null):s).filter(Boolean)};if(C.grid&&!G.mapa)C.grid=0}
function alvo(){let e=C.ini[C.alvo];if(!e||e.pv<=0){e=vivos()[0];if(e)C.alvo=e.id}return e}
function avancar(){while(C&&!C.fim){if(!vivos().length){vitoria();return}if(P().pv<=0){critico();return}
if(C.pend){renderAll();return}
if(C.pos>=C.ord.length){novaRodada();continue}const a=C.ord[C.pos];if(a.k==='p'){if(!C.turnoIni){C.turnoIni=1;C.used={r:false,m:false};C.movRest=movMax();C.cat=C.grid&&armaAtual().tipo!=='distancia'&&cDist()==='longe'&&C.movRest>0&&!sobre()?'m':'p'}renderAll();return}
if(a.e.pv>0&&inimigoAge(a.e)){renderAll();return}C.pos++}renderAll()}
function novaRodada(){const p=P();C.rod++;C.pos=0;C.reac=false;const rg=Math.max(1,bonus(at('INT')));p.mp=Math.min(mpMax(),p.mp+rg);for(const k in C.cds)if(C.cds[k]>0&&C.cds[k]<99)C.cds[k]--;if(C.buff)C.buff--;if(C.ocB)C.ocB--;if(C.medo)C.medo--;
C.ini.forEach(e=>{if(e.pv>0&&e.cond.sang){const r=rollD(...R[p.rank].dado);e.pv=Math.max(0,e.pv-r.s);e.cond.sang--;log('r',`${e.nome} sangra: ${r.t} = ${r.s}`)}});
log('r',`— Rodada ${C.rod} — (+${rg} MP de regeneração · reação disponível)`)}
function atkRoll(bon,alv,mode){const r=d20(mode);const tot=r.v+bon;const cm=critMin();const crit=r.v>=cm;const hit=r.v!==1&&(crit||tot>=alv.def);return{r,tot,crit,hit,n1:r.v===1}}
function aplicaDano(e,dice,flat,crit,txt){let raw=dice.s+flat;if(crit)raw=Math.floor(raw*1.5);const fin=Math.max(1,raw-e.rd);e.pv=Math.max(0,e.pv-fin);log('r',`${txt}\nDano: ${dice.t} ${sg(flat)}${crit?' ×1,5 (crítico)':''} = ${raw} − ${e.rd} (RD) = ${fin}. ${e.nome}: ${e.pv}/${e.pvMax} PV${e.pv<=0?' · DERROTADO':''}`);if(e.pv<=0)e.killer=e.killer||'p';return fin}
function modo(e){let m=0;if(C.medo)m--;if(e.cond.expo){m++;e.cond.expo=0}return m>0?1:m<0?-1:0}
function armaAtual(){const w=P().armas[0];if(w&&w.dado)return w;return{nome:'Ataque desarmado',tipo:'leve',attrs:['FOR'],dado:[1,4],grau:'E',fora:false}}
const temLanca=()=>{const w=P().armas[0];return !!(w&&(w.id==='lanca'||/lança/i.test(w.nome)))};
function foraAlcance(){const w=armaAtual();if(w.tipo==='distancia'||cDist()!=='longe')return'';if(!C.grid)return'Fora de alcance: use Movimento › Aproximar';const n=passosAte(alvo());if(aproxN())return`Fora de alcance: primeiro use Movimento › Andar até o alvo (${n} quadrado(s)), depois ataque`;return sobre()?'Fora de alcance e sobrecarregado: escolha um alvo ao seu lado':!(C.movRest>0)?'Fora de alcance: o movimento deste turno já foi usado':n<0?'Fora de alcance: o caminho até o alvo está bloqueado; escolha outro alvo':`Fora de alcance: o alvo está a ${n} quadrados e você anda ${C.movRest}. Ande com o Movimento para chegar mais perto ou escolha outro alvo`}
const corpo=h=>['dano','controle'].includes(h.kind)&&['FOR','AGI'].includes(h.atributo)&&armaAtual().tipo!=='distancia';
function blkVal(){const w=P().armas[0];return Math.max(1,bonus(at('FOR'))+(w&&w.id==='longa'?1:0)+(hasW('defb')?2:0))}
function golpe(e,reac){const w=armaAtual();const i=wInfo(w);const n=w.par&&!reac?2:1;const pen=(w.tipo==='distancia'&&cDist()==='perto')?-2:0;
for(let k=0;k<n&&e.pv>0;k++){const ab=i.ab+(w.par&&!reac?-2:0)+(C.buff?2:0)+ocBon()+pen;const a=atkRoll(ab,e,modo(e));const head=`${reac?'REAÇÃO — ':''}${w.nome}${n>1?' (golpe '+(k+1)+')':''} vs ${e.nome}: ${a.r.t} ${sg(ab)}${pen?' (−2 à queima-roupa)':''} = ${a.tot} vs DEF ${e.def} → ${a.crit&&a.hit?'CRÍTICO':a.hit?'ACERTO':'ERRO'}`;
if(a.hit){const dd=rollD(...i.dado,w.tipo==='pesada');aplicaDano(e,dd,k===0?i.db:0,a.crit,head);if(a.crit&&w.bleed)e.cond.sang=1;if(a.crit&&w.expose)e.cond.expo=1}else{log('r',head+(a.n1?' (falha crítica: você fica Exposto)':''));if(a.n1)C.expo=true}}}
function acaoAtacar(){if(!alvo())return;const why=foraAlcance();if(why){log('r',why);renderAll();return}golpe(alvo(),false);fimTurno()}
function habBloq(h,i){const p=P();if(h.tipo==='Rápida'&&C.used.r)return'Ação rápida já usada';if(C.cds[i])return C.cds[i]===99?'Já usada neste combate':'Recarga: '+C.cds[i]+' rodada(s)';if(p.mp<abCost(h))return'MP insuficiente';if(corpo(h)&&cDist()==='longe')return aproxN()?'Fora de alcance: use Movimento antes':'Fora de alcance';return''}
function acaoHab(idx){const p=P(),h=p.ativas[idx];const why=habBloq(h,idx);if(why){log('r',h.nome+': '+why+'.');renderAll();return}const cost=abCost(h);
p.mp-=cost;C.cds[idx]=abCd(h);const dd=abDice(h);const k=h.atributo||'INT';const bon=(k==='INT'?magB():bonus(at(k))+M())+ESP()+(C.buff?2:0)+ocBon();
if(h.kind==='cura'){const r=rollD(...dd);const v=r.s+dmgB(at('INT'))+(hasW('cura')?2:0);p.pv=Math.min(pvMax(),p.pv+v);log('r',`${h.nome} (−${cost} MP): ${r.t} +${dmgB(at('INT'))}${hasW('cura')?' +2':''} = +${v} PV`)}
else if(h.kind==='buff'){C.buff=3;log('r',`${h.nome} (−${cost} MP): +2 nos ataques por 3 rodadas`)}
else{const e=alvo();if(e){const a=atkRoll(bon,e,modo(e));const head=`${h.nome} (−${cost} MP) vs ${e.nome}: ${a.r.t} ${sg(bon)} = ${a.tot} vs DEF ${e.def} → ${a.crit&&a.hit?'CRÍTICO':a.hit?'ACERTO':'ERRO'}`;
if(a.hit){aplicaDano(e,rollD(...dd),dmgB(at(k)),a.crit,head);if(h.kind==='controle'&&e.pv>0){const cd=10+bonus(at(k))+M()+ESP();const s=d(20)+Math.floor(e.atk/2);if(s<cd){e.cond.atord=1;log('r',`${e.nome} resiste? ${s} vs CD ${cd} → ATORDOADO`)}else log('r',`${e.nome} resiste: ${s} vs CD ${cd}`)}}else log('r',head)}}
if(h.tipo==='Rápida'){C.used.r=true;drops();save();avancar()}else fimTurno()}
function drops(){C.ini.forEach(e=>{if(e.pv<=0&&!e.xpd){e.xpd=1;dropCristal(e)}})}
function fimTurno(){drops();posInv();C.inv.forEach(s=>aliadoAge(s));drops();C.turnoIni=0;C.pos++;save();avancar()}
function inimigoAge(e){if(e.cond.atord){e.cond.atord=0;log('r',`${e.nome} está atordoado e perde o turno.`);return false}
const alvos=C.inv.filter(s=>s.pv>0);if(!(C.grid&&G.mapa)&&alvos.length&&Math.random()<.4){const s=pick(alvos);const r=d20();const tot=r.v+e.atk;if(r.v!==1&&(r.v===20||tot>=s.def)){const dd=rollD(...e.d);const fin=Math.max(1,dd.s+e.b-s.rd);s.pv=Math.max(0,s.pv-fin);log('r',`${e.nome} ataca a sombra ${s.nome}: ${r.t} +${e.atk} = ${tot} → ${fin} de dano${s.pv<=0?'. A sombra se desfaz (volta após descanso curto).':''}`)}else log('r',`${e.nome} ataca a sombra ${s.nome}: ${r.t} → erra`);return false}
let carga=false;if(C.grid&&G.mapa){const m=G.mapa;posInv();const pos=C.inv.filter(s=>s.pv>0&&s.x!=null);let tg='p',td=cheb(e.x,e.y,m.px,m.py);pos.forEach(s=>{const dd=cheb(e.x,e.y,s.x,s.y)-(/tanque|escudo|defensor|guardi/i.test(s.papel||'')?2:0);if(dd<td){td=dd;tg=s}});
const mv=moverPara(e,tg==='p'?m.px:tg.x,tg==='p'?m.py:tg.y,vel(e),1,true);const adjP=cheb(e.x,e.y,m.px,m.py)<=1,adjA=pos.filter(s=>cheb(e.x,e.y,s.x,s.y)<=1);const quem=tg!=='p'&&adjA.includes(tg)?tg:adjP?'p':adjA[0]||null;
if(!quem){if(mv.n)log('r',`${e.nome} ${mv.salto?'salta por cima dos obstáculos':'avança '+mv.n+' quadrado(s)'} ${tg==='p'?'na sua direção':'na direção de '+tg.nome}.`);return false}
carga=mv.n>0;if(quem!=='p'){atkAliado(e,quem,carga);return false}if(carga)log('r',`${e.nome} avança até você (investida: ataque com desvantagem).`)}else if(C.dist==='longe'){C.dist='perto';carga=true;log('r',`${e.nome} avança até você (investida: ataque com desvantagem).`)}
if(!C.reac){C.pend={id:e.id,carga,alc:carga&&temLanca()};return true}
atkInimigo(e,carga,{});return false}
function atkInimigo(e,carga,mod){const p=P();let m=(C.expo?1:0)-(carga?1:0);C.expo=false;const r=d20(m>0?1:m<0?-1:0);const tot=r.v+e.atk;const df=DEF()+(mod.esq?2:0);const crit=r.v===20;const hit=r.v!==1&&(crit||tot>=df);
let t=`${e.nome} ataca você: ${r.t} ${sg(e.atk)} = ${tot} vs DEF ${df}${mod.esq?' (esquiva +2)':''} → ${crit?'CRÍTICO':hit?'ACERTO':'ERRO'}`;
if(hit){const dd=rollD(...e.d);let raw=dd.s+e.b;if(crit)raw=Math.floor(raw*1.5);const rd=RD()+(mod.blk||0);const fin=Math.max(1,raw-rd);p.pv=Math.max(0,p.pv-fin);t+=`\nDano: ${dd.t} +${e.b}${crit?' ×1,5':''} = ${raw} − ${rd} (RD${mod.blk?' com bloqueio +'+mod.blk:''}) = ${fin}. Você: ${p.pv}/${pvMax()} PV`}log('r',t)}
function reagir(k){const pd=C.pend;if(!pd)return;const e=C.ini[pd.id];
if(k==='alc'){C.reac=true;C.pend=null;golpe(e,true);drops();if(e.pv>0)atkInimigo(e,pd.carga,{});else log('r',e.nome+' cai antes de alcançar você.');C.pos++;save();avancar();return}
C.pend=null;if(k!=='nada'){C.reac=true;log('r',k==='esq'?'Reação: Esquiva (+2 DEF).':'Reação: Bloqueio (+'+blkVal()+' RD).')}
atkInimigo(e,pd.carga,{esq:k==='esq',blk:k==='blk'?blkVal():0});C.pos++;save();avancar()}
function vitoria(){const p=P();let xp=0;C.ini.forEach(e=>{let x=XPM[e.rank]*(e.tipo==='chefe'?5:e.tipo==='elite'?2:1);if(ri(e.rank)<=ri(p.rank)-2)x*=.1;if(e.killer==='s'||e.killer==='a')x*=.5;xp+=x});C.ini.forEach(e=>{if(!e.xpd){e.xpd=1;dropCristal(e)}});
let ou=0;C.ini.forEach(e=>{let x=XPM[e.rank]*(e.tipo==='chefe'?5:e.tipo==='elite'?2:1);if(ri(e.rank)<=ri(p.rank)-2)x*=.1;ou+=x});ou=Math.round(ou);if(G.mapa&&G.mapa.lutaChefe){G.mapa.chefeOk=1;G.mapa.lutaChefe=0}G.ouro=(G.ouro||0)+ou;C.fim='v';C.xp=Math.round(xp);sys('[SISTEMA] Vitória. Cristais de mana coletados. +'+ou+' de Ouro do Sistema.');ganharXP(C.xp);save();renderAll()}
function critico(){const p=P();let s=0,f=0,t='ESTADO CRÍTICO — testes de VIT (CD 10):';while(s<3&&f<3){const r=d20();const tot=r.v+bonus(at('VIT'));if(r.v===20){s=3;t+=`\n${r.t} → 20 natural, você desperta!`;break}if(tot>=10)s++;else f++;t+=`\n${r.t} ${sg(bonus(at('VIT')))} = ${tot} → ${tot>=10?'sucesso':'falha'} (${s}/3 · ${f}/3)`}log('r',t);
if(s>=3){p.pv=1;C.fim='c';sys('[SISTEMA] Você sobreviveu com 1 PV.')}else{G.morto=true;C.fim='m';sys('[SISTEMA] Sinais vitais do Jogador: zero.')}save();renderAll()}
function concluir(){const r=C.fim,xp=C.xp||0;const nomes=C.ini.map(e=>e.nome).join(', ');const ex=C.extOk||[];const als=C.inv.filter(s=>s.aliado);als.forEach(s=>{const c=(G.cena||[]).find(c=>c.nome===s.nome);if(c&&s.pv>0&&s.x!=null&&G.mapa&&!G.mapa.temp){c.x=s.x;c.y=s.y}});
const alT=als.length?' Aliados: '+als.map(s=>s.nome+(s.pv<=0?' CAIU (decida na história se está ferido ou morto e atualize efeitos.cena)':' '+s.pv+'/'+s.pvMax+' PV')).join('; ')+'.':'';C=null;if(G.mapa&&G.mapa.temp)G.mapa=null;cenaPos();
if(r==='v')mestre(`[FIM DE COMBATE] Vitória contra ${nomes}. ${xp} XP ganhos.${ex.length?' Sombras extraídas: '+ex.join(', ')+'.':''}${alT} Narre o fim da luta (incluindo o que os aliados fizeram) e a situação seguinte, com efeitos.cena atualizada.`,true);
else if(r==='f')mestre(`[FUGA] Você escapou do combate contra ${nomes}.${alT} Narre a fuga e atualize efeitos.cena.`,true);
else if(r==='c')mestre(`[ESTADO CRÍTICO] Você caiu diante de ${nomes}, mas sobreviveu com 1 PV.${alT} Narre como escapou ou foi salvo e atualize efeitos.cena.`,true);
else{save();renderAll()}}
function extrair(id){const p=P(),e=C.ini[id];C.extr[id]=C.extr[id]||0;if(C.extr[id]>=3)return;const lim=shadowLimit()*3;if(G.sombras.length>=lim){log('r','Exército cheio ('+lim+').');renderAll();return}
const cost=Math.round(10*R[e.rank].mult*(e.tipo==='chefe'?4:e.tipo==='elite'?2:1));if(p.mp<cost){log('r','MP insuficiente para extrair ('+cost+').');renderAll();return}
p.mp-=cost;C.extr[id]++;const r=d20();const bon=bonus(at('INT'))+M();const cd=10+SOUL[e.rank]+(e.tipo==='chefe'?5:e.tipo==='elite'?2:0);const tot=r.v+bon;const ok=r.v===20||(r.v!==1&&tot>=cd);if(r.v===1)p.mp=Math.max(0,p.mp-cost);
log('r',`EXTRAÇÃO (${C.extr[id]}/3) — ${e.nome}: ${r.t} ${sg(bon)} = ${tot} vs CD ${cd} → ${ok?'SUCESSO':'FALHA'}${r.v===1?' (1 natural: o dobro de MP gasto)':''}`);
if(ok){C.extr[id]=9;const s=mkShadow(e.nome,e.rank,e.tipo);G.sombras.push(s);C.extOk=(C.extOk||[]).concat(e.nome);sys('[SISTEMA] Levante-se. '+e.nome+' agora serve a você.')}else if(C.extr[id]>=3)sys('[SISTEMA] A essência de '+e.nome+' se dissipou.');save();renderAll()}
function combatHTML(){const p=P();if(C.fim){let h=`<div class="card" style="margin-top:12px"><div class="t">${C.fim==='v'?'Vitória':C.fim==='c'?'Sobreviveu':C.fim==='f'?'Fuga':'Derrota'}</div>`;if(C.fim==='v'&&p.extr){h+=`<p class="mu">Extrair sombras (3 tentativas cada):</p>`+C.ini.map(e=>C.extr[e.id]>=3?'':`<button data-x="${e.id}" style="width:100%;margin-bottom:6px">Extrair ${esc(e.nome)} · ${Math.round(10*R[e.rank].mult*(e.tipo==='chefe'?4:e.tipo==='elite'?2:1))} MP (${3-(C.extr[e.id]||0)} restantes)</button>`).join('')}h+=`<button id="bFim" class="p" style="width:100%;margin-top:6px">${C.fim==='m'?'Encerrar':'Continuar'}</button></div>`;return h}
const st=[C.medo?'Medo ('+C.medo+')':'',C.buff?'Fortalecido ('+C.buff+')':''].filter(Boolean).join(' · ');
let h=`<div style="margin-top:12px" class="row sp"><span class="t">Rodada ${C.rod}</span><span class="tag">${C.grid?'Alvo: ':'Distância: '}${cDist()==='perto'?'Perto':'Longe'}</span></div>${st?`<div class="mu">${st}</div>`:''}<div class="g2" style="margin-top:8px">${C.ini.map(e=>`<div class="en ${e.pv<=0?'dead':''} ${C.alvo===e.id&&e.pv>0?'on':''}" data-a="${e.id}"><b>${esc(e.nome)}</b><div class="mu">Rank ${RN(e.rank)} · ${e.tipo} · DEF ${e.def}</div><div class="bar" style="margin-top:6px"><i style="width:${100*e.pv/e.pvMax}%;background:var(--red)"></i></div><div class="mu">${e.pv}/${e.pvMax}${e.cond.atord?' · atordoado':''}${e.cond.sang?' · sangrando':''}</div></div>`).join('')}</div><p class="mu" style="margin:6px 0 0">Toque num inimigo para escolhê-lo como alvo.</p>`;
if(C.inv.length)h+=`<div class="mu" style="margin-top:6px">Aliados em campo: ${C.inv.map(s=>esc(s.nome)+' '+s.pv+'/'+s.pvMax).join(' · ')}</div>`;
if(C.pend){const e=C.ini[C.pend.id];h+=`<div class="bal" style="border-color:var(--red);margin-top:14px"><div class="t">Reação — ${esc(e.nome)} ${C.pend.carga?'avança e ':''}vai atacar você</div><div class="mu">Você tem 1 reação por rodada.${C.pend.carga?' A investida dá desvantagem ao ataque dele.':''}</div><div style="display:grid;gap:8px;margin-top:10px">${C.pend.alc?'<button data-act="rx:alc">Golpe de alcance (lança)<br><span class="mu">Você ataca antes dele chegar</span></button>':''}<button data-act="rx:esq">Esquivar<br><span class="mu">+2 DEF contra este ataque</span></button><button data-act="rx:blk">Bloquear<br><span class="mu">+${blkVal()} na RD contra este golpe</span></button><button data-act="rx:nada">Não reagir<br><span class="mu">Guarda a reação para outro ataque</span></button></div></div>`;return h+falaHTML()}
const cats=[['p','Ação principal',false,'Encerra o turno'],['r','Ação rápida',C.used.r,'1 por turno'],['m','Movimento',C.grid?!(C.movRest>0):C.used.m||sobre(),C.grid?(C.movRest||0)+' quadrado(s)':sobre()?'Sobrecarregado':'1 por turno'],['x','Reação',C.reac,'1 por rodada']];
h+=`<div class="g2" style="margin-top:12px">${cats.map(c=>`<button data-act="cat:${c[0]}" class="${C.cat===c[0]?'p':''}" style="text-align:left"><b>${c[1]}</b><br><span class="mu">${c[2]?'Usada':'Disponível'} · ${c[3]}</span></button>`).join('')}</div>`;
const B=(act,t,sub,dis)=>`<button data-act="${act}" ${dis?'disabled':''} style="text-align:left;flex:1"><b>${t}</b>${sub?`<br><span class="mu">${sub}</span>`:''}</button>`;
let L='';
if(C.cat==='p'){const w=armaAtual(),i=wInfo(w),fa=foraAlcance();L+=B('atk','Ataque básico — '+esc(w.nome),fa||`d20 ${sg(i.ab+(C.buff?2:0))} · ${fmtD(...i.dado)} ${sg(i.db)}${w.par?' · 2 golpes com −2':''}`,!!fa);
p.ativas.forEach((a,k)=>{if(a.tipo==='Rápida')return;const why=habBloq(a,k);L+=`<div><div class="row" style="flex-wrap:nowrap">${B('hab:'+k,esc(a.nome),(why?why+' · ':'')+a.tipo+' · '+abCost(a)+' MP',!!why)}<button data-bi="${k}" aria-label="Ver efeito de ${esc(a.nome)}" style="flex:none;width:48px">?</button></div>${C.info===k?balAtiva(a):''}</div>`});
if(p.oculto){const why=ocBloq();L+=B('oc','✦ '+esc((p.oculto.liberacao&&p.oculto.liberacao.nome)||p.oculto.nome),(why?why+' · ':'')+'Poder Oculto · '+((C.ocU||0))+'/'+ocUsos()+' usos · '+ocCusto()+' MP',!!why)}
if(C.grid)L+=B('esp','Aguardar','Encerra o turno sem atacar (os aliados ainda agem)');L+=B('fug','Fugir','Teste de AGI; se falhar, perde o turno')}
if(C.cat==='r'){const u=C.used.r;const w2=p.armas[1];L+=B('troca','Trocar arma',u?'Ação rápida já usada':'Passa a usar: '+esc(w2?w2.nome:'mãos livres'),u);
const pc=G.inv.find(i=>recOf(i)==='pv'),pm=G.inv.find(i=>recOf(i)==='mp');L+=B('cura','Usar '+esc(pc?pc.nome:'poção de cura'),pc?'x'+pc.qtd:'Nenhuma no inventário',u||!pc);L+=B('mana','Usar '+esc(pm?pm.nome:'poção de mana'),pm?'x'+pm.qtd:'Nenhuma no inventário',u||!pm);
if(p.extr){const c=Math.round(5*R[p.rank].mult);const s=G.sombras.find(s=>s.pv>0&&!C.inv.includes(s));L+=B('inv','Invocar sombra',!s?'Nenhuma sombra disponível':nSomb()>=shadowLimit()?'Limite em campo atingido':esc(s.nome)+' · '+c+' MP',u||!s||nSomb()>=shadowLimit()||p.mp<c)}
p.ativas.forEach((a,k)=>{if(a.tipo!=='Rápida')return;const why=habBloq(a,k);L+=`<div><div class="row" style="flex-wrap:nowrap">${B('hab:'+k,esc(a.nome),(why?why+' · ':'')+'Rápida · '+abCost(a)+' MP',!!why)}<button data-bi="${k}" aria-label="Ver efeito de ${esc(a.nome)}" style="flex:none;width:48px">?</button></div>${C.info===k?balAtiva(a):''}</div>`})}
if(C.cat==='m'&&C.grid){const e=alvo(),mm=G.mapa;const ad=e&&e.x!=null&&cheb(e.x,e.y,mm.px,mm.py)<=1;const sem=sobre()||!(C.movRest>0);
const pa=e&&!ad?passosAte(e):-1;L+=`<p class="mu" style="margin:0">Movimento é uma ação separada: ande primeiro e, se o alvo ficar ao alcance, use a Ação principal. Sua velocidade: ${movMax()} quadrados por turno (4 + bônus de AGI).</p>`;
L+=B('avn','Andar até '+(e?esc(e.nome):'o alvo'),sobre()?'Sobrecarregado':ad?'Você já está ao lado dele':!(C.movRest>0)?'Movimento já usado':pa<0?'Caminho bloqueado: escolha outro alvo':pa<=C.movRest?'Chega ao lado dele com '+pa+' quadrado(s)':'Fica a caminho: ele está a '+pa+' quadrados',sem||ad||!e);
L+=B('rec','Recuar','Abre distância dos inimigos (bom para arco e magia)',sem);
L+=`<p class="mu" style="margin:0">Restam ${C.movRest||0} de ${movMax()} quadrados neste turno. Para mudar o alvo, toque num inimigo no mapa ou na lista. Corpo a corpo exige ficar ao lado; à distância, ao lado sofre −2. Inimigos que precisam andar até alguém atacam com desvantagem.</p>`}
else if(C.cat==='m'){const u=C.used.m||sobre();L+=C.dist==='longe'?B('mov','Aproximar',u?'Movimento já usado':'Fica ao alcance de armas corpo a corpo',u):B('mov','Recuar',u?'Movimento já usado':'Inimigos precisam avançar de novo (atacam com desvantagem)',u);L+=`<p class="mu" style="margin:0">Armas à distância atacam de longe; de perto sofrem −2.</p>`}
if(C.cat==='x'){L+=`<div class="card">${C.reac?'Reação já usada nesta rodada.':'Reação disponível.'}<div class="mu" style="margin-top:6px">Quando um inimigo avançar ou atacar, o jogo pausa e você escolhe: Esquivar (+2 DEF), Bloquear (+${blkVal()} RD)${temLanca()?' ou Golpe de alcance com a lança':''}.</div></div>`}
h+=`<div style="display:grid;gap:8px;margin-top:10px">${L}</div>`;
if(p.passivas.length)h+=`<div class="mu" style="margin-top:10px">Passivas: ${p.passivas.map((a,i)=>`<button data-bp="${i}" style="min-height:36px;padding:4px 10px;margin:4px 4px 0 0">${esc(a.nome)}</button>`).join('')}</div>${C.infoP!=null&&p.passivas[C.infoP]?balPassiva(p.passivas[C.infoP]):''}`;
return h+falaHTML()}
function falaHTML(){return`<form id="fFala" class="row" style="margin-top:12px;flex-wrap:nowrap"><input id="iFala" placeholder="Diga ou descreva algo (não gasta ação)" autocomplete="off" ${busy?'disabled':''}><button type="submit" ${busy?'disabled':''}>Falar</button></form>`}
document.addEventListener('click',ev=>{if(!C)return;const t=ev.target.closest('button,[data-a]');if(!t||t.disabled)return;const p=P();
if(t.dataset.a!==undefined&&!C.fim){C.alvo=+t.dataset.a;renderAll();return}
if(t.dataset.bi!==undefined){C.info=C.info===+t.dataset.bi?null:+t.dataset.bi;renderAll();return}
if(t.dataset.bp!==undefined){C.infoP=C.infoP===+t.dataset.bp?null:+t.dataset.bp;renderAll();return}
if(t.id==='bFim'){concluir();return}if(t.dataset.x!==undefined){extrair(+t.dataset.x);return}if(C.fim)return;
const act=t.dataset.act;if(!act)return;const [k,v]=act.split(':');
if(k==='cat'){C.cat=v;renderAll();return}
if(k==='rx'){reagir(v);return}
if(C.pend)return;
if(k==='atk')acaoAtacar();
else if(k==='hab')acaoHab(+v);
else if(k==='oc')acaoOculto();
else if(k==='fug'){const top=Math.max(...vivos().map(e=>ri(e.rank)));const cd=12+3*Math.max(0,top-ri(p.rank));const r=d20();const tot=r.v+bonus(at('AGI'))+M();log('r',`Fuga: ${r.t} ${sg(bonus(at('AGI')))} +${M()} = ${tot} vs CD ${cd} → ${tot>=cd?'ESCAPOU':'FALHOU'}`);if(tot>=cd){C.fim='f';save();renderAll()}else fimTurno()}
else if(k==='troca'){p.armas.reverse();C.used.r=true;log('r','Ação rápida: arma trocada para '+(p.armas[0]?p.armas[0].nome:'mãos livres'));renderAll()}
else if(k==='cura'||k==='mana'){const it=G.inv.find(i=>recOf(i)===(k==='cura'?'pv':'mp'));if(it){usarPocao(it.nome);C.used.r=true;renderAll()}}
else if(k==='inv'){const c=Math.round(5*R[p.rank].mult);const s=G.sombras.find(s=>s.pv>0&&!C.inv.includes(s));if(s&&p.mp>=c){p.mp-=c;C.inv.push(s);C.used.r=true;log('r',`Ação rápida: ${s.nome} surge das sombras (−${c} MP).`);renderAll()}}
else if(k==='avn'){const e=alvo(),mm=G.mapa;if(e&&C.movRest>0){const mv=avancarJog(e);revelar(mm);C.movRest-=mv.n;log('r',mv.n?`Movimento: você anda ${mv.n} quadrado(s) em direção a ${e.nome}${mv.adj?' e fica ao lado dele':''}.`:'Movimento: o caminho até '+e.nome+' está bloqueado por outros combatentes. Escolha outro alvo ou use Aguardar.');if(mv.adj||!(C.movRest>0))C.cat='p';save()}renderAll()}
else if(k==='rec'){recuar();save();renderAll()}
else if(k==='esp'){log('r','Você aguarda, atento ao campo de batalha.');fimTurno()}
else if(k==='mov'){C.used.m=true;C.dist=C.dist==='longe'?'perto':'longe';log('r',C.dist==='perto'?'Movimento: você avança e fica cara a cara com os inimigos.':'Movimento: você recua e abre distância.');renderAll()}});

