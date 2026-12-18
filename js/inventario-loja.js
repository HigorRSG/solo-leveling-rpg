/* Carga, inventário e loja do Sistema */
/* ---------- carga ---------- */
const PCR={E:1,D:1.5,C:2,B:3,A:4,S:5,N:6};
function pesoItem(i){const n=i.nome;const m=n.match(/^Cristal de mana \((\w)\)/);if(m)return PCR[m[1]]||1;if(/^Licença/.test(n))return 0;if(/^Kit do Caçador/.test(n))return 3;if(i.rec||/^Poção/.test(n))return .5;if(/Caixa/.test(n))return 1;return i.peso!=null?i.peso:.5}
function pesoEquip(q){if(q.slot==='arma')return q.tipoArma==='pesada'?6:q.tipoArma==='foco'?2:3;if(q.slot==='peitoral')return{pano:2,leve:4,media:8,pesada:12}[q.peso]||6;if(['colar','anel','anel1','anel2'].includes(q.slot))return .2;return 1.5}
const carga=()=>Math.round((G.inv.reduce((s,i)=>s+pesoItem(i)*i.qtd,0)+(G.equipInv||[]).reduce((s,q)=>s+pesoEquip(q),0))*10)/10;
const cargaMax=()=>20+at('FOR')*2+5*ri(P().rank);
const sobre=()=>G&&G.pc&&carga()>cargaMax();
function cabe(w){return carga()+w<=cargaMax()*1.5}
function limparGrupo(){const n=G.inv.filter(i=>i.grupo).reduce((s,i)=>s+i.qtd,0);G.inv=G.inv.filter(i=>!i.grupo);return n}
function dropCristal(e){const t=G.trabalho;const nome='Cristal de mana ('+e.rank+')';
if(t&&t.fechado){if(t.slots.coletor[0]>0&&t.papel!=='coletor'){log('r','O coletor do grupo recolhe o cristal de '+e.nome+'.');return}const q=t.papel==='coletor'?3:1;const gn=nome+' — do grupo';const w=PCR[e.rank]*q;if(!cabe(w)){sys('[ALERTA] Carga no limite: o cristal de '+e.nome+' ficou para trás.');return}const x=G.inv.find(i=>i.nome===gn);if(x)x.qtd+=q;else G.inv.push({nome:gn,qtd:q,grupo:1});log('r',`Você guarda ${q} cristal(is) do grupo (+${w} de carga).`);return}
if(!cabe(PCR[e.rank])){sys('[ALERTA] Carga no limite: o cristal de '+e.nome+' ficou para trás.');return}addItem(nome,1)}

/* ---------- loja ---------- */
const PB={E:100,D:300,C:1000,B:3000,A:10000,S:30000,N:100000},PQ={Comum:1,Incomum:2,Raro:4,'Épico':10};
const preco=i=>Math.round(PB[i.grau]*(PQ[i.qualidade]||1)*(i.categoria==='consumivel'?.5:1));
const CATS=['consumivel','arma','peitoral','cabeca','maos','pes','colar','anel'];
async function gerarLoja(){const p=P();if(!sample){sys('[SISTEMA] A Loja precisa da IA. Abra o app pelo Claude.');renderAll();return}G.lojaBusy=1;renderAll();const t=top2();
try{const r=await ask(`RPG Solo Leveling. Você é a Loja do Sistema. Crie AGORA o estoque de hoje: 6 itens ORIGINAIS (nada da obra), ligados à aventura recente e ao jogador.
Jogador: ${p.nome}, classe ${p.classe} (${p.classes.join(' + ')}), Rank do Sistema ${RN(p.rank)}, nível ${p.nv}, armas ${armasTxt()}, maiores atributos ${t[0]} e ${t[1]}.
Aventura recente: local ${G.local}; fatos: ${G.fatos.slice(-8).join(' | ')||'início da jornada'}; inimigos e cenas: ${G.log.filter(l=>l.t==='m').slice(-3).map(l=>l.x.slice(0,300)).join(' / ')}.
Regras: grau no máximo ${RN(p.rank)==='Nacional'?'S':p.rank} (1 item pode ser 1 grau acima); qualidade Comum, Incomum ou Raro${ri(p.rank)>=2?' (no máximo 1 Épico)':''}; pelo menos 2 consumíveis (recupera "pv" ou "mp", ou efeito narrativo com recupera "") e pelo menos 2 equipamentos que combinem com a classe, as armas e os dois maiores atributos. ARMAS só de tipos que as classes do jogador usam (${P().classes.map(c=>c+': '+(CLW[c]||[]).join('/')).join('; ')}). Efeitos pequenos e concretos, com número.
Responda SOMENTE JSON: {"itens":[{"nome":"","categoria":"consumivel|arma|peitoral|cabeca|maos|pes|colar|anel","grau":"E","qualidade":"Comum|Incomum|Raro|Épico","efeito":"1 frase","recupera":"pv|mp|","tipoArma":"leve|pesada|distancia|foco","atributo":"FOR|AGI|INT (armas à distância = AGI)","peso":"pano|leve|media|pesada"}]}`);
const lim=Math.min(ri(p.rank)+1,5);G.loja={dia:G.dia,itens:(r.itens||[]).filter(i=>i&&i.nome&&CATS.includes(i.categoria)).slice(0,8).map(i=>({...i,grau:RK.includes(i.grau)&&ri(i.grau)<=lim?i.grau:p.rank==='N'?'S':p.rank,qualidade:PQ[i.qualidade]?i.qualidade:'Comum'}))};sys('[LOJA DO SISTEMA] Estoque do dia '+G.dia+' disponível.')}catch(e){sys('[SISTEMA] A Loja não respondeu. Tente de novo.')}
G.lojaBusy=0;save();renderAll()}
function comprar(i){const it=G.loja.itens[i];const v=preco(it);if((G.ouro||0)<v)return;const w=it.categoria==='consumivel'?.5:pesoEquip({slot:it.categoria,tipoArma:it.tipoArma,peso:it.peso});if(!cabe(w)){sys('[LOJA DO SISTEMA] Carga no limite: libere espaço antes de comprar.');renderAll();return}G.ouro-=v;G.loja.itens.splice(i,1);
if(it.categoria==='consumivel'){const g=it.grau;const x=G.inv.find(y=>y.nome===it.nome);if(x)x.qtd++;else G.inv.push({nome:it.nome,qtd:1,efeito:it.efeito,rec:['pv','mp'].includes(it.recupera)?it.recupera:'',pct:'ED'.includes(g)?.2:'CB'.includes(g)?.3:.4,uso:!['pv','mp'].includes(it.recupera)})}
else G.equipInv.push({slot:it.categoria,nome:it.nome,grau:it.grau,qualidade:it.qualidade,efeito:it.efeito,tipoArma:it.tipoArma,atributo:it.atributo,peso:it.peso});
sys('[LOJA DO SISTEMA] Comprado: '+it.nome+' por '+v+' de ouro.');save();renderAll()}
function pLoja(el){const p=P();const L=G.loja;const ok=L&&L.dia===G.dia;
el.innerHTML=`<div class="win"><div class="row sp"><h2 style="font-size:20px">[LOJA DO SISTEMA]</h2><span class="tag">${(G.ouro||0).toLocaleString('pt-BR')} ouro</span></div><p class="mu">Os itens são criados pelo Sistema a cada dia, de acordo com a sua aventura. O Ouro vem de monstros derrotados e de missões do Sistema.</p>
${G.lojaBusy?'<div class="ls">O Sistema está montando o estoque…</div>':!ok?`<button id="bLoja" class="p" style="width:100%">${L?'Abrir o estoque de hoje':'Abrir a Loja'}</button>`:''}
${ok?L.itens.map((it,i)=>{const v=preco(it);const acima=ri(it.grau)>ri(p.rank);return`<div class="card" style="margin-bottom:8px"><button class="hb" data-li="${i}"><b>${esc(it.nome)}</b><span class="tag">${v.toLocaleString('pt-BR')} ouro</span></button>${balOpen==='l'+i?`<div class="bal"><div class="t">${esc(it.nome)}</div><div>${esc(it.efeito)}</div><div class="mu" style="margin-top:6px">${esc(it.categoria)} · Grau ${esc(it.grau)} · ${esc(it.qualidade)}${it.categoria==='arma'?' · '+esc(it.tipoArma||'')+' '+esc(it.atributo||''):''}${it.categoria==='peitoral'?' · '+esc(it.peso||''):''}${acima?' · acima do seu Rank: −2 e efeitos bloqueados':''}</div></div>`:''}<button data-buy="${i}" style="width:100%;margin-top:8px" ${(G.ouro||0)<v?'disabled':''}>Comprar</button></div>`}).join('')||'<p class="mu">Estoque esgotado. Volta amanhã.</p>':''}
${G.equipInv.length?`<h3 style="margin:14px 0 8px">Vender equipamento guardado (30%)</h3>${G.equipInv.map((q,i)=>`<div class="slotx" style="grid-template-columns:minmax(0,1fr) auto"><span>${esc(q.nome)} <span class="mu">${esc(q.grau||'E')}</span></span><button data-sell="${i}">${Math.round(preco({grau:RK.includes(q.grau)?q.grau:'E',qualidade:q.qualidade,categoria:'x'})*.3)} ouro</button></div>`).join('')}`:''}</div>`;
const b=$('#bLoja');if(b)b.onclick=gerarLoja;
el.querySelectorAll('[data-li]').forEach(x=>x.onclick=()=>{balOpen=balOpen==='l'+x.dataset.li?null:'l'+x.dataset.li;renderAll()});
el.querySelectorAll('[data-buy]').forEach(x=>x.onclick=()=>comprar(+x.dataset.buy));
el.querySelectorAll('[data-sell]').forEach(x=>x.onclick=()=>{const q=G.equipInv.splice(+x.dataset.sell,1)[0];const v=Math.round(preco({grau:RK.includes(q.grau)?q.grau:'E',qualidade:q.qualidade,categoria:'x'})*.3);G.ouro=(G.ouro||0)+v;sys('[LOJA DO SISTEMA] Vendido: '+q.nome+' por '+v+' de ouro.');save();renderAll()})}

