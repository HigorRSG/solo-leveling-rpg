/* Mestre de IA: prompt, chamada ao Claude e aplicação dos efeitos */
/* ---------- Claude ---------- */
async function ask(prompt){if(!sample)throw new Error('sem IA');let r;try{r=await sample(prompt,{modelTier:'default'})}catch(e){if(e&&e.code==='rate_limited'&&e.reason==='usage_limit'){cota=1;try{renderAll()}catch(x){}}throw e}cota=0;const t=r.text||'';const a=t.indexOf('{'),b=t.lastIndexOf('}');return JSON.parse(t.slice(a,b+1))}

/* As regras completas (dados/regras.txt) são enviadas ao Mestre em toda jogada. */
let REGRAS='',regrasP=null;
function carregarRegras(){return regrasP||(regrasP=fetch('dados/regras.txt',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.text()}).then(t=>(REGRAS=t.trim())).catch(()=>{regrasP=null;return''}))}

function estado(){const p=P();return JSON.stringify({personagem:{nome:p.nome,sexo:p.sexo||'',idade:p.idade||'',classes:p.classes,classe:p.classe,nivel:p.nv,rankSistema:RN(p.rank),rankOficial:RN(p.rankOf),atributos:p.attr,pv:p.pv+'/'+pvMax(),mp:p.mp+'/'+mpMax(),vigor:vgOk()?p.vg+'/'+vgMax():'sem Vigor (só magia)',armas:p.armas.filter(Boolean).map(w=>w.nome),ativas:p.ativas.map(a=>a.nome),passivas:p.passivas.map(a=>a.nome),pontosLivres:p.livres,aprimoramentosPendentes:p.aprim||0,equipamento:{maoPrincipal:p.armas[0]?p.armas[0].nome:'mãos livres',maoSecundaria:p.armas[1]?p.armas[1].nome:'nada',peitoral:(p.peito&&p.peito.nome)||'',acessorios:Object.entries(p.slots||{}).filter(x=>x[1]&&x[1].nome).map(x=>x[0]+': '+x[1].nome),guardados:(G.equipInv||[]).map(q=>q.nome+' ('+q.slot+')')},extraiSombras:p.extr,classeUnica:p.classes.length===1,poderOculto:p.oculto?{nome:p.oculto.nome,tipo:p.oculto.tipo,estagioAtual:ocEst(),liberacao:p.oculto.liberacao}:'ainda não despertou'},sombras:G.sombras.map(s=>s.nome+' ('+s.rank+')'),dinheiro:money(G.dinheiro),ouroDoSistema:G.ouro||0,local:G.local,mapa:mapaTxt(),cena:(G.cena||[]).map(c=>c.nome+' ('+c.lado+(c.papel?', '+c.papel:'')+(c.rank?', Rank '+RN(c.rank):'')+')'),dia:G.dia,origem:G.pais+' / '+G.cidade,familia:G.familia.map(f=>f.nome+' ('+f.parentesco+', '+(f.saude||'saudável')+')'),condicaoFinanceira:G.condicao,saude:G.saude,associacao:G.assoc,freelancer:{guilda:G.guilda||'nenhuma (freelancer)',reputacao:G.rep||0,trabalhoAtivo:G.trabalho?G.trabalho.titulo+' — '+G.trabalho.fonte+', líder '+G.trabalho.lider+', portão Rank '+G.trabalho.rank+', papel '+PAPEIS[G.trabalho.papel].n+', grupo '+(G.trabalho.fechado?'FECHADO ('+slotsTxt(G.trabalho)+')':'em formação')+', pagamento '+money(G.trabalho.pag):'nenhum'},carga:carga()+'/'+cargaMax()+(sobre()?' SOBRECARREGADO':''),guildas:G.guildas.slice(0,10).map(g=>g.pos+'. '+g.nome+' – '+g.lider),inventario:G.inv.map(i=>i.nome+' x'+i.qtd),missoes:G.missoes.filter(m=>m.status==='ativa').map(m=>m.nome),fatos:G.fatos.slice(-25)})}

async function mestre(acao,silent,cmb){
if(busy)return;if(!sample){busy=true;await getSample();busy=false}if(!sample){sys('[SISTEMA] '+IA_MSG);renderAll();return}
busy=true;if(!silent){log('p',acao);if(G.mapa)G.mapa.trava=0}G.opcoes=[];renderAll();
if(!REGRAS)await carregarRegras();if(!REGRAS){sys('[SISTEMA] Não consegui carregar as regras do jogo. Verifique a conexão e toque em Tentar de novo.');G.retry=acao;busy=false;save();renderAll();return}
const hist=G.log.slice(-14).map(l=>({m:'MESTRE',p:'JOGADOR',s:'SISTEMA',r:'DADOS'}[l.t]+': '+l.x.slice(0,700))).join('\n');
const prompt=`Você é o Mestre profissional de um RPG de mesa solo, narrando em português do Brasil.
REGRAS DO JOGO — Solo Leveling RPG v2.1 (esta é a estrutura do jogo: siga-a para mundo, lore, tom, história, sistema e progressão; números, dados e combate são calculados pelo app):
${REGRAS}

COMO RESPONDER
- Narração em 2ª pessoa, imersiva, com concordância de gênero conforme o sexo do personagem, 110 a 200 palavras. Falas de NPC com travessão e voz própria.
- Você NUNCA rola dados nem calcula dano, PV, MP ou XP: o app faz isso.
- Se a ação exigir um teste fora de combate, use efeitos.teste {"atributo":"FOR|AGI|VIT|INT|PER","cd":10|15|20|25|30,"motivo":""} e deixe opcoes vazio. (+5 na CD por Rank que o obstáculo estiver acima do jogador.)
- Para começar um combate, use efeitos.combate [{"nome":"","rank":"E|D|C|B|A|S|N","tipo":"comum|elite|chefe"}] coerente com o portão/local, com UMA entrada por inimigo narrado (máx. 8; 3 goblins = 3 entradas) e os mesmos nomes da cena; narre a aparição e deixe opcoes vazio. Os aliados presentes na cena lutam junto: o app os põe no mapa, move todos (inimigos e aliados) e rola os ataques deles.
- Fora desses casos, dê exatamente 4 opcoes, cada uma em 1 frase com fala, expressão, postura e ação.
- efeitos opcionais: "local", "dinheiro" (inteiro, + ou − na moeda local), "ouro" (Ouro do Sistema, só recompensa de missão do Sistema), "xp" (só missão concluída), "pv"/"mp"/"vigor" (inteiro, + ou −, para eventos narrativos; vigor = fôlego físico das classes de combate), "itens" [{"nome","qtd"}], "remover" [{"nome","qtd"}], "equip" [{"slot":"arma|peitoral|cabeca|maos|pes|colar|anel","nome","grau":"E..S","qualidade":"Comum|Incomum|Raro|Épico|Lendário","efeito","tipoArma":"leve|pesada|distancia|foco","atributo":"FOR|AGI|INT|PER","peso":"pano|leve|media|pesada"}] (raro, grau até o Rank do Sistema), "missoes" [{"nome","desc","status":"ativa|concluida|falhou"}], "npcs" [{"nome","desc":"quem é","relacao":"com o jogador","situacao":"onde está ou o que houve por último"}] sempre que um NPC aparecer pela primeira vez ou mudar (relação, ferimento, morte, paradeiro), "ganchos" [{"texto":"","status":"aberto|resolvido"}] quando surgir ou se resolver uma promessa, dívida, convite, ameaça ou mistério (para resolver, repita o texto do códice), "equipar" [{"nome":"nome exato de um item em equipamento.guardados","mao":"principal|secundaria (só armas)"}] quando o jogador colocar/vestir/empunhar um item guardado (o app equipa de verdade; o item antigo volta para guardados).
- O ESTADO ATUAL vem do app e é a verdade sobre ficha, atributos, pontos livres, equipamento e inventário. Se o histórico disser outra coisa, vale o estado. Mudanças feitas pelo jogador nos menus aparecem no histórico como [STATUS] ou [EQUIPAMENTO].
- "sistema": janelas curtas opcionais, ex. "[ALERTA] ...".
- "trabalho": "concluido" | "falhou" | "abandonado", SOMENTE quando o trabalho freelancer ativo terminar (o app paga e ajusta a reputação). Durante um trabalho com grupo FECHADO, narre o grupo (tanque, suporte, atacantes, coletor), o líder e o portão da vaga; com grupo em formação, o trabalho ainda não começou.
- "guilda": nome da guilda, só se o jogador entrar oficialmente em uma.
- "mapa": {"nome":"","tema":"masmorra|caverna|floresta|ruinas|gelo|vulcao|cidade|interior","tamanho":"pequeno|medio|grande","pontos":["monstros|armadilha|tesouro|misterio|cacador"]} SOMENTE no momento em que o jogador ENTRAR num portão/masmorra, numa área perigosa a ser explorada ou num lugar fechado importante para a cena (sede de guilda, casa, prédio, base, hospital); use o tema "interior" para lugares civis e fechados. O app desenha um mapa em grade com salas (S1, S2...); quem move o jogador nele é você, com efeitos.mover.
- "sairMapa": true SOMENTE quando o jogador sair dessa área.
- "sairMapa" num Portão Vermelho só funciona depois que o chefe cair.
- MAPA ATIVO (veja "mapa" no estado): o jogador NÃO anda sozinho no mapa, é a história que o move. Quando a escolha dele levar a outro lugar, use efeitos.mover com UM destino: o id de uma sala ("S3"), "explorar" (sala inexplorada mais próxima), "saida", "chefe", um objeto visível ("bau", "cristal", "alavanca", "runa") ou o nome exato de um personagem da cena. Narre só o começo do deslocamento: o app anda pelo mapa e, se algo acontecer no caminho (armadilha, monstros, evento), avisa como [EVENTO NO MAPA]; ao chegar num objeto, o app faz a interação.
- As 4 opções devem bater com o mapa: use as salas, direções (norte, sul, leste, oeste), objetos visíveis e personagens listados em "mapa". Nunca ofereça caminhos, portas ou objetos que não existem nele. Na narração descreva os lugares pela aparência e direção; os ids (S1, S2...) servem só para efeitos.mover.
- "cena": lista COMPLETA de quem está na cena local além do jogador (substitui a anterior; [] se ele estiver sozinho): [{"nome","lado":"aliado|neutro|inimigo","rank":"E|D|C|B|A|S|N","papel":"tanque|atacante|arqueiro|mago|curandeiro|suporte|coletor|civil|monstro|elite|chefe","onde":"junto|perto|S3|saida"}]. Uma entrada POR criatura ou pessoa (3 goblins = "Goblin 1", "Goblin 2", "Goblin 3"). Mande "cena" sempre que alguém aparecer, sair, morrer ou mudar de lugar; "onde":"junto" faz o aliado seguir o jogador, "S3" o põe naquela sala e "saida" o leva para o portal de saída (para quem está fugindo ou indo embora; quando ele sair, tire-o da cena). Todo portão tem o portal de saída na sala S1: a posição dele vem em "mapa". Todo personagem que a narração disser que está presente precisa estar na cena: o mapa mostra todos e o combate usa os aliados dela. Narre também o que os outros personagens fazem.
- "memoria": 1 frase com o fato novo mais importante para lembrar depois (ou "").
- "descanso": "curto" | "longo" quando a história fizer o jogador descansar de verdade (longo = dormir e passar a noite: o app avança o dia, restaura PV/MP e atualiza portões e mural). Não use para pausas rápidas.
- EXTRAÇÃO DE SOMBRA pela história (só quem tem a Herança do Monarca das Sombras): primeiro peça efeitos.teste de INT; quando a história confirmar o sucesso, envie efeitos.sombra {"nome":"nome exato do inimigo","rank":"E|D|C|B|A|S|N","tipo":"comum|elite|chefe","papel":"vanguarda|batedor|suporte|atirador"}. Sem esse efeito a sombra NÃO entra na ficha. Nunca escreva "[NOVA SOMBRA]" sem enviar o efeito.
- SINCRONIA COM O APP: tudo o que muda números ou listas precisa vir em efeitos, senão o painel não muda: dinheiro gasto ou recebido, itens ganhos, usados ou perdidos, dano ou cura fora de combate, missões, NPCs, equipar, descanso e cena. Nunca narre uma mudança dessas sem o efeito correspondente.
- Ao iniciar combate, narre só a aparição e o instante antes do choque: não narre golpes, dano, mortes nem fugas, nem de aliados. O painel de combate resolve tudo e, no fim, você recebe o resultado para narrar.
- Sempre que o jogador estiver com grupo, guarda-costas ou NPCs por perto, mantenha "cena" atualizada, mesmo sem mapa.

ESTADO ATUAL
${estado()}

MEMÓRIA DE LONGO PRAZO (crônica, códice e diário: é a verdade sobre o passado; respeite a continuidade)
${memoriaLonga()}

HISTÓRICO RECENTE
${hist}

AÇÃO DO JOGADOR: ${acao}
${cmb&&C?'\nMODO COMBATE: o jogador está lutando contra '+C.ini.filter(e=>e.pv>0).map(e=>e.nome).join(', ')+(C.inv.some(s=>s.pv>0)?' ao lado de '+C.inv.filter(s=>s.pv>0).map(s=>s.nome).join(', '):'')+' (posições em "mapa" no estado). O que ele disse ou fez NÃO gasta ação e não muda números. Narre em 1 a 3 frases a reação dos inimigos, dos aliados e do ambiente. Não use efeitos, não inicie combate e deixe opcoes vazio.\n':''}
Responda SOMENTE com JSON válido:
{"narracao":"","sistema":[],"opcoes":["","","",""],"efeitos":{},"memoria":""}`;
try{const r=await ask(prompt);aplicar(r,cmb);if(!cmb)setTimeout(()=>atualizarDiario(),1500)}catch(e){const ec=e&&e.code;if(cota)sys('[AVISO DO SISTEMA] Jogadas esgotadas por agora. A sua cota de uso do Claude acabou. O progresso está salvo.');else if(ec==='rate_limited')sys('[SISTEMA] Muitas jogadas em sequência. Espere alguns segundos e toque em Tentar de novo.');else if(ec==='session_expired')sys('[SISTEMA] Sua sessão no Claude expirou. Entre de novo na sua conta e toque em Tentar de novo.');else sys(ec==='not_granted'?'[SISTEMA] Permissão para o Mestre recusada. Toque em Tentar de novo para pedir outra vez.':'[SISTEMA] O Mestre não respondeu. Toque em Tentar de novo.');G.retry=acao}
busy=false;save();renderAll();if(G.mapa&&G.mapa.dest&&!C)setTimeout(andarAuto,350)}

function aplicar(r,cmb){G.retry=null;if(r.narracao)log('m',r.narracao);(r.sistema||[]).forEach(s=>s&&sys(s));if(cmb){if(r.memoria)G.fatos.push(String(r.memoria));return}const e=r.efeitos||{};const p=P();
if(e.local)G.local=String(e.local);if(['curto','longo'].includes(e.descanso)&&!C)descanso(e.descanso);
if(e.sairMapa&&G.mapa&&!C){if(G.mapa.vermelho&&!G.mapa.chefeOk)sys('[SISTEMA] Portão Vermelho: a saída só se abre depois que o chefe cair.');else sairMapa()}if(e.mapa&&typeof e.mapa==='object'&&!C&&(!G.mapa||G.mapa.temp))criarMapa(e.mapa);
if(Array.isArray(e.cena)&&!C)cenaSet(e.cena);const vaiLutar=Array.isArray(e.combate)&&e.combate.length;if(e.mover&&G.mapa&&!C&&!vaiLutar&&!(e.teste&&AT.includes(e.teste.atributo)))G.mapa.dest=String(e.mover).slice(0,40);
if(+e.ouro){G.ouro=Math.max(0,(G.ouro||0)+Math.round(+e.ouro));sys('[SISTEMA] Ouro do Sistema '+sg(Math.round(+e.ouro)))}
if(Number.isFinite(+e.dinheiro)&&+e.dinheiro){G.dinheiro=Math.max(0,G.dinheiro+(+e.dinheiro));sys('[SISTEMA] Dinheiro '+(e.dinheiro>0?'+':'−')+money(Math.abs(e.dinheiro)))}
if(+e.pv){p.pv=Math.max(0,Math.min(pvMax(),p.pv+(+e.pv)));sys('[SISTEMA] PV '+sg(+e.pv))}
if(+e.mp){p.mp=Math.max(0,Math.min(mpMax(),p.mp+(+e.mp)));sys('[SISTEMA] MP '+sg(+e.mp))}if(e.sombra&&typeof e.sombra==='object'&&e.sombra.nome){const sb=e.sombra,nm=String(sb.nome).slice(0,40);if(!p.extr)sys('[SISTEMA] Só a Herança do Monarca das Sombras pode extrair sombras.');else if(G.sombras.some(s=>s.nome===nm))0;else if(G.sombras.length>=shadowLimit()*3)sys('[SISTEMA] Exército cheio ('+shadowLimit()*3+').');else{const s=mkShadow(nm,RK.includes(sb.rank)?sb.rank:p.rank,['elite','chefe'].includes(sb.tipo)?sb.tipo:'comum');if(sb.papel)s.papel=String(sb.papel).slice(0,20);G.sombras.push(s);sys('[SISTEMA] Levante-se. '+nm+' agora serve a você (veja em Poder Oculto).')}}
if(+e.vigor&&vgOk()){p.vg=Math.max(0,Math.min(vgMax(),p.vg+(+e.vigor)));sys('[SISTEMA] Vigor '+sg(+e.vigor))}
(e.itens||[]).forEach(i=>i&&i.nome&&addItem(String(i.nome),+i.qtd||1));
(e.remover||[]).forEach(i=>i&&i.nome&&remItem(String(i.nome),+i.qtd||1));
(e.equip||[]).forEach(q=>{if(!q||!q.nome)return;const gr=RK.includes(q.grau)?q.grau:'E';G.equipInv.push({...q,grau:gr});sys('[ITEM OBTIDO] '+q.nome+' · Grau '+gr+' · '+(q.qualidade||'Comum'))});
(Array.isArray(e.equipar)?e.equipar:[]).forEach(x=>{const n=String((x&&x.nome)||x||'').toLowerCase().trim();if(!n)return;let i=G.equipInv.findIndex(q=>q.nome.toLowerCase()===n);if(i<0)i=G.equipInv.findIndex(q=>q.nome.toLowerCase().includes(n)||n.includes(q.nome.toLowerCase()));if(i<0)return;equiparQ(i,x&&x.mao==='secundaria'?'1':x&&x.mao==='principal'?'0':'x')});
(e.missoes||[]).forEach(m=>{if(!m||!m.nome)return;const x=G.missoes.find(y=>y.nome===m.nome);if(x)Object.assign(x,m);else G.missoes.push(m);sys('[MISSÃO] '+m.nome+' · '+(m.status||'ativa'))});
npcMerge(e.npcs);ganchoMerge(e.ganchos);
if(r.memoria){G.fatos.push(String(r.memoria));if(G.fatos.length>60)G.fatos.shift()}
G.teste=null;G.opcoes=[];
if(e.teste&&AT.includes(e.teste.atributo)){G.teste={a:e.teste.atributo,cd:+e.teste.cd||15,m:e.teste.motivo||''}}
else if(Array.isArray(e.combate)&&e.combate.length){const lst=e.combate.filter(x=>x&&typeof x==='object');const usd=new Set();(G.cena||[]).filter(c=>c.lado==='inimigo').forEach(c=>{const j=lst.findIndex((x,i)=>!usd.has(i)&&String(x.nome||'').toLowerCase()===c.nome.toLowerCase());if(j>=0)usd.add(j);else{lst.push({nome:c.nome,rank:c.rank||(G.mapa&&G.mapa.rank)||p.rank,tipo:/chefe/i.test(c.papel)?'chefe':/elite/i.test(c.papel)?'elite':'comum'});usd.add(lst.length-1)}});iniciarCombate(lst)}
else G.opcoes=(r.opcoes||[]).filter(Boolean).slice(0,4);
if(e.guilda){G.guilda=String(e.guilda);sys('[SISTEMA] Agora você é membro da guilda '+G.guilda+'.')}
if(G.trabalho&&['concluido','falhou','abandonado'].includes(e.trabalho)){const t=G.trabalho;const ng=limparGrupo();if(ng)sys('[SISTEMA] '+ng+' cristal(is) do grupo entregues ao líder.');if(e.trabalho==='concluido'){G.dinheiro+=t.pag;G.rep=(G.rep||0)+1;sys('[ASSOCIAÇÃO] Trabalho concluído: '+t.titulo+'. Pagamento +'+money(t.pag)+'. Reputação freelancer '+G.rep+'.')}else{G.rep=Math.max(0,(G.rep||0)-1);sys('[ASSOCIAÇÃO] Trabalho '+(e.trabalho==='falhou'?'fracassado':'abandonado')+': '+t.titulo+'. Sem pagamento. Reputação '+G.rep+'.')}G.trabalho=null}
if(+e.xp)ganharXP(+e.xp)}

function addItem(n,q){const x=G.inv.find(i=>i.nome===n);if(x)x.qtd+=q;else G.inv.push({nome:n,qtd:q})}
function remItem(n,q){const x=G.inv.find(i=>i.nome===n);if(!x)return false;x.qtd-=q;if(x.qtd<=0)G.inv.splice(G.inv.indexOf(x),1);return true}

