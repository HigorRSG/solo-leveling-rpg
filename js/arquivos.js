/* Importação e exportação de arquivos (memoria.txt) */
/* ---------- arquivos ---------- */
{const dz=$('#dropMem');if(dz){['dragenter','dragover'].forEach(k=>dz.addEventListener(k,e=>{e.preventDefault();dz.classList.add('ov')}));['dragleave','drop'].forEach(k=>dz.addEventListener(k,e=>{e.preventDefault();dz.classList.remove('ov')}));dz.addEventListener('drop',e=>{const fs=e.dataTransfer&&e.dataTransfer.files;if(fs&&fs.length)$('#fMem').onchange({target:{files:fs}})})}}
$('#fMem').onchange=async e=>{const f=e.target.files[0];if(!f)return;const t=await f.text();const st=$('#memSt');let n=0;for(let i=1;i<=3;i++){if(!(await rd('slot'+i))){n=i;break}}if(!n){st.textContent='Apague um slot primeiro';return}
const m=t.indexOf('=== DADOS DO APP');if(m>=0||t.trim().startsWith('{')){try{const js=m>=0?t.slice(t.indexOf('{',m),t.lastIndexOf('}')+1):t;G=JSON.parse(js);slot=n;save();st.textContent='Carregado no slot '+n;abrirJogo();return}catch(x){}}
if(!sample){st.textContent='Para converter uma memória do chat, abra o app pelo Claude';return}
st.textContent='Convertendo a memória com o Mestre…';
try{const r=await ask(`Converta este Arquivo de Memória de um RPG de Solo Leveling em JSON. Responda SOMENTE o JSON:
{"nome":"","sexo":"Masculino|Feminino","idade":25,"classes":["",""],"classeAtual":"","nivel":1,"xp":0,"rank":"E","rankOficial":"E","atributos":{"FOR":10,"AGI":10,"VIT":10,"INT":10,"PER":10},"livres":0,"pv":0,"mp":0,"pais":"","cidade":"","moeda":"R$","fatorWon":0.004,"dinheiro":0,"ouro":0,"local":"","familia":[{"nome":"","parentesco":"","idade":0,"ocupacao":"","saude":"","relacao":""}],"condicao":"","saude":"","associacao":{"nome":"","presidente":"","rank":""},"guildas":[{"pos":1,"nome":"","lider":"","rankLider":"","especialidade":"","atitude":""}],"ativas":[{"nome":"","tipo":"Leve|Média|Alta|Suprema|Rápida","kind":"dano|cura|buff|controle","atributo":"INT","recurso":"mana|vigor","efeito":""}],"passivas":[{"nome":"","efeito":""}],"arvore":{"ED":"","C":"","B":"","A":"","S":"","N":""},"extracao":false,"sombras":[{"nome":"","rank":"E","tipo":"comum"}],"inventario":[{"nome":"","qtd":1}],"armas":[{"nome":"","tipo":"leve|media|pesada|distancia|foco|escudo","atributo":"AGI","grau":"E"}],"armadura":"pano|leve|media|pesada","missoes":[{"nome":"","desc":"","status":"ativa"}],"npcs":[{"nome":"","desc":""}],"fatos":[""],"cena":""}
Rank usa E,D,C,B,A,S ou N (Nacional). Use valores do arquivo; o que faltar, deixe o padrão.
ARQUIVO:
${t.slice(0,30000)}`);
G=fromMemoria(r);slot=n;save();st.textContent='Carregado no slot '+n;abrirJogo();mestre('[RETOMADA] Retome a campanha exatamente de onde o Arquivo de Memória parou: '+(r.cena||''))}catch(x){st.textContent='Não foi possível converter. Tente de novo.'}};

function fromMemoria(r){const g=base();const p=g.pc={nome:r.nome||'Caçador',sexo:['Masculino','Feminino'].includes(r.sexo)?r.sexo:'',idade:+r.idade||'',classes:(r.classes||['Assassino','Mago']).slice(0,2),classe:r.classeAtual||'',nv:r.nivel||1,xp:r.xp||0,rank:RK.includes(r.rank)?r.rank:'E',rankOf:RK.includes(r.rankOficial)?r.rankOficial:'E',attr:{},livres:r.livres||0,ativas:[],passivas:r.passivas||[],arvore:r.arvore||{},extr:!!r.extracao,armas:[],peito:{grau:'E',peso:['pano','leve','media','pesada'].includes(r.armadura)?r.armadura:'leve'},conjunto:true,slots:{},aprim:0};
AT.forEach(k=>p.attr[k]=+(r.atributos||{})[k]||10);
const cb=p.classes.map(c=>CL[c]||[14,8]);p.pvb=Math.ceil((cb[0][0]+(cb[1]||cb[0])[0])/2);p.mpb=Math.ceil((cb[0][1]+(cb[1]||cb[0])[1])/2);
G=g;p.pv=Math.min(r.pv||pvMax(),pvMax());p.mp=Math.min(r.mp||mpMax(),mpMax());
p.ativas=(r.ativas||[]).filter(a=>a&&a.nome).map(a=>({...a,tipo:AB[a.tipo]?a.tipo:'Leve',recurso:recIA(a.recurso)}));
(r.armas||[]).slice(0,2).forEach(a=>{const gr=RK.includes(a.grau)?a.grau:'E';p.armas.push({nome:a.nome,tipo:a.tipo,attrs:[a.atributo||'FOR'],dado:['foco','escudo'].includes(a.tipo)?null:R[gr].dado.slice(),grau:gr,qualidade:'Comum',desc:'',defb:a.tipo==='escudo'?1:0})});
while(p.armas.length<2)p.armas.push(null);
Object.assign(g,{pais:r.pais||'',cidade:r.cidade||'',moeda:r.moeda||'R$',fator:+r.fatorWon||0.004,dinheiro:+r.dinheiro||0,ouro:+r.ouro||0,local:r.local||r.cidade||'',familia:r.familia||[],condicao:r.condicao||'',saude:r.saude||'',assoc:r.associacao||{},guildas:r.guildas||[],missoes:r.missoes||[],npcs:r.npcs||[],fatos:(r.fatos||[]).filter(Boolean)});
g.inv=(r.inventario||[]).filter(i=>i&&i.nome);g.sombras=(r.sombras||[]).filter(s=>s&&s.nome).map(s=>mkShadow(s.nome,RK.includes(s.rank)?s.rank:'E',s.tipo||'comum'));
gerarPortoes();return g}

function base(){return{v:1,log:[],opcoes:[],inv:[],sombras:[],missoes:[],npcs:[],fatos:[],guildas:[],familia:[],dia:1,diaria:0,curtos:0,ouro:0,loja:null,portoes:[],equipInv:[],moeda:'R$',fator:0.004,dinheiro:0}}

