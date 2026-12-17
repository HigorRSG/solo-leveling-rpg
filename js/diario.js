/* Diário do caçador: memória de longo prazo resumida pela IA */
/* ---------- diário do caçador (memória de longo prazo) ---------- */
const DIA_JAN=14,DIA_MIN=26;let diaOn=false;
async function atualizarDiario(force){if(diaOn||!sample||!G||!G.pc)return;const b=G.dBuf||[];if(b.length<(force?DIA_JAN+2:DIA_MIN))return;diaOn=true;const velhos=b.slice(0,b.length-DIA_JAN);const p=P();
try{const r=await ask(`Você mantém o DIÁRIO DO CAÇADOR, a memória de longo prazo de uma campanha de RPG Solo Leveling. Personagem: ${p.nome} (${p.sexo||''}), ${p.classe}, Rank ${RN(p.rank)}, dia ${G.dia}.
DIÁRIO ATUAL (pode estar vazio):
${G.diario||'(vazio)'}
TRECHOS ANTIGOS DA HISTÓRIA QUE SAÍRAM DA MEMÓRIA RECENTE (J = jogador, M = mestre):
${velhos.join('\n')}
FATOS ANTIGOS: ${G.fatos.slice(0,-25).join(' | ')||'nenhum'}
NPCS ANTIGOS: ${G.npcs.slice(0,-12).map(n=>n.nome+': '+n.desc).join(' | ')||'nenhum'}
Reescreva o diário incorporando os trechos novos, em ordem cronológica, em tópicos curtos no passado: acontecimentos marcantes, promessas, dívidas, inimigos, aliados e NPCs (nome + quem é + relação), segredos, objetivos em aberto e lugares importantes. Junte e encurte o que for menos importante; nunca invente. Máximo de 260 palavras.
Responda SOMENTE JSON: {"diario":""}`);
const d=String(r.diario||'').trim();if(d){G.diario=d.slice(0,2600);G.dBuf=(G.dBuf||[]).slice(velhos.length);G.diarioDia=G.dia;save()}}catch(e){}diaOn=false}

