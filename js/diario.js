/* Memória de longo prazo do Mestre, em camadas:
   1. Histórico recente: as 14 últimas mensagens completas (mestre.js).
   2. Diário do caçador: resumo do arco atual (até 260 palavras), reescrito pela IA.
   3. Crônica: um capítulo curto para cada trecho que sai do diário (linha do tempo da campanha).
   4. Códice: registros fixos que nunca são resumidos — NPCs (quem é, relação, situação),
      ganchos em aberto (promessas, dívidas, ameaças, mistérios) e fatos permanentes. */
const DIA_JAN=14,DIA_MIN=26,LIM={npcs:40,ganchos:15,fixos:20,cronica:30};let diaOn=false;
const normN=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
/* Junta NPCs novos ou atualizados no códice (pelo nome); guarda o dia em que apareceu por último. */
function npcMerge(lst){G.npcs=G.npcs||[];(Array.isArray(lst)?lst:[]).forEach(n=>{if(!n||!n.nome)return;const k=normN(n.nome);let x=G.npcs.find(y=>normN(y.nome)===k);
if(!x){x={nome:String(n.nome).slice(0,60),desc:''};G.npcs.push(x)}if(n.desc)x.desc=String(n.desc).slice(0,220);if(n.relacao)x.relacao=String(n.relacao).slice(0,60);if(n.situacao)x.situacao=String(n.situacao).slice(0,120);x.dia=G.dia});
if(G.npcs.length>LIM.npcs){G.npcs.sort((a,b)=>(b.dia||0)-(a.dia||0));G.npcs.length=LIM.npcs}}
/* Ganchos: abre novos, fecha os resolvidos (status "resolvido"). */
function ganchoMerge(lst){G.ganchos=G.ganchos||[];(Array.isArray(lst)?lst:[]).forEach(g=>{const t=String((g&&g.texto)||g||'').trim().slice(0,180);if(!t)return;const k=normN(t);const i=G.ganchos.findIndex(x=>normN(x.texto)===k||normN(x.texto).includes(k)||k.includes(normN(x.texto)));
if(/resolv|fechad|cumprid|conclu/i.test((g&&g.status)||'')){if(i>=0)G.ganchos.splice(i,1);return}if(i<0)G.ganchos.push({texto:t,dia:G.dia})});if(G.ganchos.length>LIM.ganchos)G.ganchos.splice(0,G.ganchos.length-LIM.ganchos)}
function npcTxt(n){return n.nome+': '+(n.desc||'')+(n.relacao?' [relação: '+n.relacao+']':'')+(n.situacao?' [situação: '+n.situacao+']':'')+(n.dia?' (visto no dia '+n.dia+')':'')}
/* Bloco que vai em toda jogada para o Mestre. */
function memoriaLonga(){const L=[];
L.push('CRÔNICA (capítulos anteriores, do mais antigo ao mais recente):\n'+((G.cronica||[]).map((c,i)=>(i+1)+'. '+c).join('\n')||'(ainda sem capítulos)'));
L.push('CÓDICE — NPCs conhecidos (nunca contradiga):\n'+((G.npcs||[]).map(npcTxt).join('\n')||'(nenhum)'));
L.push('CÓDICE — Ganchos em aberto (promessas, dívidas, ameaças, mistérios; retome-os na hora certa):\n'+((G.ganchos||[]).map(g=>'- '+g.texto+' (desde o dia '+g.dia+')').join('\n')||'(nenhum)'));
L.push('CÓDICE — Fatos permanentes:\n'+((G.fixos||[]).map(f=>'- '+f).join('\n')||'(nenhum)'));
L.push('DIÁRIO DO CAÇADOR (arco atual):\n'+(G.diario||'(ainda vazio: a campanha está no começo)'));return L.join('\n\n')}
async function atualizarDiario(force){if(diaOn||!sample||!G||!G.pc)return;const b=G.dBuf||[];if(b.length<(force?DIA_JAN+2:DIA_MIN))return;diaOn=true;const velhos=b.slice(0,b.length-DIA_JAN);const p=P();
try{const r=await ask(`Você é o arquivista da memória de longo prazo de uma campanha de RPG Solo Leveling. Personagem: ${p.nome} (${p.sexo||''}), ${p.classe}, Rank ${RN(p.rank)}, dia ${G.dia}.
DIÁRIO ATUAL (arco atual, pode estar vazio):
${G.diario||'(vazio)'}
CÓDICE ATUAL:
NPCs: ${(G.npcs||[]).map(npcTxt).join(' | ')||'nenhum'}
Ganchos em aberto: ${(G.ganchos||[]).map(g=>g.texto).join(' | ')||'nenhum'}
Fatos permanentes: ${(G.fixos||[]).join(' | ')||'nenhum'}
TRECHOS QUE ESTÃO SAINDO DA MEMÓRIA RECENTE (J = jogador, M = mestre):
${velhos.join('\n')}
FATOS ANOTADOS: ${G.fatos.slice(-25).join(' | ')||'nenhum'}
Tarefas (nunca invente nada que não esteja acima):
1. "capitulo": 1 a 2 frases (no máximo 45 palavras) contando o que aconteceu nos trechos que estão saindo, no passado.
2. "diario": reescreva o diário do arco atual incorporando os trechos, em tópicos curtos no passado (máximo 260 palavras). Junte e encurte o que for menos importante.
3. "npcs": todo NPC que aparece nos trechos, com "desc" (quem é), "relacao" (com o jogador: aliado, rival, chefe, família, desconhecido...) e "situacao" (onde está ou o que aconteceu com ele por último).
4. "ganchos": promessas, dívidas, convites, ameaças, mistérios e objetivos que ficaram em aberto ("status":"aberto") ou que foram resolvidos nos trechos ("status":"resolvido", com o mesmo texto do códice).
5. "fixos": fatos permanentes NOVOS que nunca podem ser esquecidos (mortes, segredos revelados, inimigos jurados, títulos, mudanças no mundo). Só o que for realmente marcante.
Responda SOMENTE JSON: {"capitulo":"","diario":"","npcs":[{"nome":"","desc":"","relacao":"","situacao":""}],"ganchos":[{"texto":"","status":"aberto|resolvido"}],"fixos":[""]}`);
const d=String(r.diario||'').trim();if(d){G.diario=d.slice(0,2600);const c=String(r.capitulo||'').trim();if(c){G.cronica=(G.cronica||[]).concat('Dia '+G.dia+': '+c.slice(0,400));if(G.cronica.length>LIM.cronica)G.cronica.splice(0,G.cronica.length-LIM.cronica)}
npcMerge(r.npcs);ganchoMerge(r.ganchos);(Array.isArray(r.fixos)?r.fixos:[]).forEach(f=>{f=String(f||'').trim().slice(0,200);if(f&&!(G.fixos=G.fixos||[]).some(x=>normN(x)===normN(f)))G.fixos.push(f)});if(G.fixos&&G.fixos.length>LIM.fixos)G.fixos.splice(0,G.fixos.length-LIM.fixos);
G.dBuf=(G.dBuf||[]).slice(velhos.length);G.diarioDia=G.dia;save();if(tab==='mundo')renderAll()}}catch(e){}diaOn=false}
