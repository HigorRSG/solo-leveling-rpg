/* Poder Oculto: geração, estágios, Liberação e Especialização */
/* ---------- poder oculto ---------- */
const OC_T={dano:'Golpe oculto',cura:'Restauração',buff:'Forma despertada',controle:'Domínio',invocacao:'Invocação',sombras:'Exército das sombras'};
const OC_RK=['E','D','C','B','A','S','N'];
const monarca=cl=>Array.isArray(cl)&&cl.includes('Assassino')&&cl.includes('Mago');
const ESP=()=>{const p=P();return p.classes.length===1?(ri(p.rank)<=2?1:ri(p.rank)<=4?2:3):0};
function ocMonarca(){return{nome:'Herança do Monarca das Sombras',essencia:'Uma homenagem ao Jogador original: a vontade do Monarca das Sombras dorme em você. Os mortos que você derrota podem se levantar e servir ao seu exército.',tipo:'sombras',atributo:'INT',fixo:1,liberacao:{nome:'Levantem-se',efeito:'Invocação em Massa: chama de uma vez todas as sombras disponíveis, até o limite em campo.'},
estagios:{E:{nome:'Despertar da Sombra',efeito:'Extrai sombras de inimigos derrotados (3 tentativas por alvo).'},D:{nome:'Soldados Silenciosos',efeito:'As sombras obedecem comandos táticos: vanguarda, batedor, suporte e atirador.'},C:{nome:'Troca de Sombras',efeito:'+1 sombra em campo. Você sente onde cada sombra está e pode trocar de lugar com ela (narrativo).'},B:{nome:'Legião Crescente',efeito:'+1 sombra em campo. Sombras de elite começam como Cavaleiros.'},A:{nome:'Guarda Real',efeito:'+2 sombras em campo. Comandantes inspiram o exército.'},S:{nome:'Autoridade do Soberano',efeito:'+2 sombras em campo. Inimigos sentem a pressão do exército.'},N:{nome:'Monarca das Sombras',efeito:'+3 sombras em campo. O título só se completa por um evento único de história.'}}}}
function ocEst(){const o=P().oculto;if(!o||!o.estagios)return null;return o.estagios[P().rank]||null}
function ocUsos(){const p=P();return 1+(p.classes.length===1?1:0)+(ri(p.rank)>=3?1:0)}
function ocDados(){const p=P(),st=ri(p.rank),rd=R[p.rank].dado;return[rd[0]*(2+Math.floor(st/2)),rd[1]]}
function ocCusto(){const o=P().oculto;return Math.round((o&&o.tipo==='sombras'?30:10)*R[P().rank].mult)}
function ocBv(){const st=ri(P().rank);return st<=2?2:st<=4?3:4}
const ocBon=()=>C&&C.ocB?C.ocBv||2:0;
function ocAttr(){const o=P().oculto;return o&&AT.includes(o.atributo)?o.atributo:top2()[0]}
function ocInvN(){const st=ri(P().rank);return 1+(st>=2?1:0)+(st>=4?1:0)}
function ocMec(o){if(!o)return'';const k=ocAttr(),dd=ocDados();const u=ocUsos()+'× por combate · Ação Principal · '+ocCusto()+' MP';
if(o.tipo==='sombras')return`Extração de sombras após vencer um combate. Limite em campo: ${shadowLimit()} · exército guardado: ${shadowLimit()*3}. Liberação: invoca todas as sombras disponíveis até o limite. ${u}.`;
if(o.tipo==='dano')return`Ataque com ${k} (d20 ${sg(bonus(at(k))+M()+ESP())}) contra um alvo, de qualquer distância: ${fmtD(...dd)} ${sg(dmgB(at(k)))} de dano. ${u}.`;
if(o.tipo==='cura')return`Recupera ${fmtD(...dd)} ${sg(dmgB(at(k)))} PV e remove o Medo. ${u}.`;
if(o.tipo==='buff')return`Por 3 rodadas: +${ocBv()} nos ataques e +${ocBv()} na ESQ. ${u}.`;
if(o.tipo==='controle')return`Todos os inimigos fazem um teste contra CD ${10+bonus(at(k))+M()+ESP()}; quem falha fica Atordoado. ${u}.`;
if(o.tipo==='invocacao')return`Convoca ${ocInvN()} ${esc(o.invocacao||'aliado(s)')} de Rank ${RN(P().rank)} que lutam até o fim do combate. ${u}.`;return u}
function ocPrepara(){const p=P();if(!p.oculto&&monarca(p.classes))p.oculto=ocMonarca();if(!p.oculto&&!(G.pend||[]).includes('oculto'))G.pend=(G.pend||[]).concat('oculto');p.extr=!!(p.oculto&&p.oculto.tipo==='sombras')}
function promptOculto(){const p=P(),t=top2(),un=p.classes.length===1;return`RPG Solo Leveling. O Sistema concede a ${p.nome} (${p.sexo||''}) um PODER OCULTO único, que só ele tem. ${un?'Classe ÚNICA':'Classe dupla'}: ${p.classes.join(' + ')} (classe atual ${p.classe}). Armas: ${armasTxt()}. Maiores atributos: ${t[0]} e ${t[1]}.
Seja criativo e original, no tom de Solo Leveling, e combine o poder com as classes, as armas e os atributos${un?' (classe única: um poder mais focado e profundo nessa vertente)':' (classe dupla: o poder une as duas vertentes)'}. PROIBIDO: sombras, necromancia, extração de almas, exército de mortos ou o título Monarca (isso é reservado à combinação Assassino + Mago).
Escolha o "tipo" mecânico que melhor combina: "dano" (um golpe devastador num alvo), "cura" (restauração), "buff" (forma despertada: +ataque e +ESQ), "controle" (atordoa todos os inimigos) ou "invocacao" (convoca aliados temporários de outra natureza: espíritos, feras, golens, armas vivas, elementais...).
Crie 7 estágios de evolução, um por Rank do Sistema (E, D, C, B, A, S, N), cada um com nome e 1 frase de efeito narrativo que cresce em escala. Os números ficam a cargo do app.
Responda SOMENTE JSON: {"nome":"","essencia":"2 frases: origem e natureza do poder","tipo":"dano|cura|buff|controle|invocacao","atributo":"FOR|AGI|VIT|INT|PER","invocacao":"nome do ser invocado (só no tipo invocacao)","liberacao":{"nome":"","efeito":"1 frase"},"estagios":{"E":{"nome":"","efeito":""},"D":{"nome":"","efeito":""},"C":{"nome":"","efeito":""},"B":{"nome":"","efeito":""},"A":{"nome":"","efeito":""},"S":{"nome":"","efeito":""},"N":{"nome":"","efeito":""}}}`}
function ocNorm(r){if(!r||!r.nome)throw 0;const tp=['dano','cura','buff','controle','invocacao'].includes(r.tipo)?r.tipo:'dano';const es={};OC_RK.forEach(k=>{const x=(r.estagios||{})[k]||{};es[k]={nome:String(x.nome||''),efeito:String(x.efeito||'')}});return{nome:String(r.nome),essencia:String(r.essencia||''),tipo:tp,atributo:AT.includes(r.atributo)?r.atributo:top2()[0],invocacao:String(r.invocacao||''),liberacao:{nome:String((r.liberacao||{}).nome||'Liberação'),efeito:String((r.liberacao||{}).efeito||'')},estagios:es}}
function acaoOculto(){const p=P(),o=p.oculto;if(!o)return;const why=ocBloq();if(why){log('r',why);renderAll();return}const cost=ocCusto();p.mp-=cost;C.ocU=(C.ocU||0)+1;const nm=(o.liberacao&&o.liberacao.nome)||o.nome;const head=`PODER OCULTO — ${nm} (−${cost} MP)`;const k=ocAttr();
if(o.tipo==='sombras'){let n=0;for(const sb of G.sombras){if(nSomb()>=shadowLimit())break;if(sb.pv>0&&!C.inv.includes(sb)){C.inv.push(sb);n++}}log('r',`${head}: ${n} sombra(s) se levantam do chão.`)}
else if(o.tipo==='dano'){const e=alvo();if(e){const bon=bonus(at(k))+M()+ESP()+(C.buff?2:0)+ocBon();const a=atkRoll(bon,e,modo(e));const h=`${head} vs ${e.nome}: ${a.r.t} ${sg(bon)} = ${a.tot} vs ESQ ${e.def} → ${a.crit&&a.hit?'CRÍTICO':a.hit?'ACERTO':'ERRO'}`;if(a.hit)aplicaDano(e,rollD(...ocDados()),dmgB(at(k)),a.crit,h);else log('r',h)}}
else if(o.tipo==='cura'){const r=rollD(...ocDados());const v=r.s+dmgB(at(k));p.pv=Math.min(pvMax(),p.pv+v);C.medo=0;log('r',`${head}: ${r.t} ${sg(dmgB(at(k)))} = +${v} PV. Medo removido.`)}
else if(o.tipo==='buff'){C.ocB=3;C.ocBv=ocBv();log('r',`${head}: +${C.ocBv} nos ataques e na ESQ por 3 rodadas.`)}
else if(o.tipo==='controle'){const cd=10+bonus(at(k))+M()+ESP();const t=[];vivos().forEach(e=>{const r=d(20)+Math.floor(e.atk/2);if(r<cd){e.cond.atord=1;t.push(e.nome+' '+r+' → ATORDOADO')}else t.push(e.nome+' '+r+' → resiste')});log('r',`${head}: CD ${cd}. ${t.join(' · ')}`)}
else if(o.tipo==='invocacao'){const n=ocInvN();for(let i=0;i<n;i++){const sb=mkShadow((o.invocacao||'Invocação')+(n>1?' '+(i+1):''),p.rank,'comum');sb.tmp=1;sb.patente='Invocação';C.inv.push(sb)}log('r',`${head}: ${n} ${o.invocacao||'aliado(s)'} surgem para lutar ao seu lado.`)}
fimTurno()}
function ocBloq(){const p=P(),o=p.oculto;if(!o)return'Poder Oculto ainda não despertou';if((C.ocU||0)>=ocUsos())return'Já usado '+ocUsos()+'× neste combate';if(p.mp<ocCusto())return'MP insuficiente';if(o.tipo==='sombras'&&!G.sombras.some(sb=>sb.pv>0&&!C.inv.includes(sb)))return G.sombras.length?'Todas as sombras já estão em campo ou caídas':'Seu exército ainda está vazio: vença um combate e use Extrair sombra';if(o.tipo==='sombras'&&nSomb()>=shadowLimit())return'Limite em campo atingido';if(o.tipo==='dano'&&!alvo())return'Sem alvo';return''}

function log(t,x){const en={t,x:String(x)};G.log.push(en);if(t==='p'||marcaAnc){ancora=en;marcaAnc=false}if(t==='m'||t==='p'){G.dBuf=G.dBuf||[];G.dBuf.push((t==='m'?'M: ':'J: ')+String(x).slice(0,600));if(G.dBuf.length>80)G.dBuf.splice(0,G.dBuf.length-80)}if(G.log.length>120)G.log.splice(0,G.log.length-120)}
function sys(x){log('s',x)}
let ancora=null,marcaAnc=false,ancVisto=null;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#pane button');if(b&&!b.closest('#log')&&!b.dataset.fs&&!b.id.startsWith('bMapa'))marcaAnc=true},true);
