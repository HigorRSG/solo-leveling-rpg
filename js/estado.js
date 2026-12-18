/* Estado global e cálculos da ficha (bônus, PV, MP, ESQ, RD, dados) */
let G=null,slot=0,db=null,uid=null,sample=null,dl=null,busy=false,tab='jogo',C=null,saveT=null,cota=0;
const bonus=a=>Math.max(-1,Math.floor((a-10)/3));
const dmgB=a=>Math.max(0,bonus(a)*2);
const sg=n=>(n>=0?'+':'')+n;
const ri=r=>RK.indexOf(r);
const P=()=>G.pc;
const at=k=>P().attr[k];
const M=()=>R[P().rank].m;
const soma=()=>AT.reduce((s,k)=>s+at(k),0);
const pvMax=()=>P().pvb+at('VIT')*2+P().nv*3;
const mpMax=()=>P().mpb+at('INT')*2+P().nv*3;
/* Vigor: base da melhor classe física + maior atributo físico das classes ×2 + nível ×3. 0 = personagem só de magia. */
const fisicas=()=>P().classes.filter(c=>VG[c]);
function vgMax(){const f=fisicas();if(!f.length)return 0;const b=Math.max(...f.map(c=>VG[c][0])),a=Math.max(...f.map(c=>at(VG[c][1])));return b+a*2+P().nv*3}
function vgOk(){const p=P();const m=vgMax();if(p.vg==null||p.vg>m)p.vg=m;return m}
/* Habilidade de INT (magia, cura, mana) gasta MP; as demais gastam Vigor, se o personagem tiver uma classe física. */
/* Recurso da habilidade: o Mestre IA decide pela descrição (h.recurso 'mp' ou 'vg'). Magia, mesmo numa arma (lâmina em chamas), gasta MP.
   Habilidades antigas sem o campo: INT ou palavras de magia na descrição = MP; o resto = Vigor. Sem classe física, tudo é MP. */
const MAGIA=/fogo|chama|incendi|gelo|congel|raio|el[eé]tric|trov|rel[aâ]mp|mana|m[aá]gic|arcan|feiti|encant|sombr|trevas|luz sagrad|divin|bên[cç]|orbe|runa|elemental|maldi|necro|ps[ií]quic|tele(cin|port)/i;
const recurso=h=>{if(!h)return'mp';let r=h.recurso==='mp'||h.recurso==='vg'?h.recurso:(h.atributo==='INT'||h.kind==='cura'||MAGIA.test((h.nome||'')+' '+(h.efeito||'')))?'mp':'vg';return r==='vg'&&!fisicas().length?'mp':r};
const recIA=v=>v==='mana'||v==='mp'?'mp':v==='vigor'||v==='vg'?'vg':undefined;
const recNome=h=>recurso(h)==='vg'?'Vigor':'MP';
const recTem=h=>recurso(h)==='vg'?(vgOk(),P().vg):P().mp;
function recGasta(h,c){const p=P();if(recurso(h)==='vg')p.vg=Math.max(0,p.vg-c);else p.mp-=c}
function ganhaVG(v,motivo){const p=P();if(!(v>0)||!vgOk())return'';const a=p.vg;p.vg=Math.min(vgMax(),p.vg+v);return p.vg>a&&motivo?` (+${p.vg-a} Vigor: ${motivo})`:''}
const vgAttr=()=>fisicas().map(c=>VG[c][1]).reduce((a,b)=>at(b)>at(a)?b:a);
const regenVG=()=>Math.max(1,bonus(at(vgAttr())));
/* Armadura só dá RD (18/12). Placa: −1 na ESQ. Grau acima do Rank: −2 na RD. */
const armor=()=>{const a=P().peito;const v=(ARM[a.grau]||ARM.E)[a.peso]||[0,0];let rd=v[1];if(ri(a.grau)>ri(P().rank))rd=Math.max(0,rd-2);return{df:a.peso==='pesada'?-1:0,rd}};
const hasW=f=>P().armas.some(w=>w&&w[f]);
/* ESQ (Esquiva): 10 + Maestria + metade do bônus de AGI. A função continua chamada DEF no código. */
const DEF=()=>10+M()+Math.floor(bonus(at('AGI'))/2)+armor().df+(hasW('defb')?1:0)+(C&&C.esq?2:0)+(C&&C.ocB?C.ocBv||2:0)-(sobre()?2:0);
const RD=()=>Math.max(0,bonus(at('VIT')))+armor().rd;
const INI=()=>bonus(at('AGI'))+(P().peito.peso==='pano'&&P().conjunto?2:0)-(sobre()?2:0);
const critMin=()=>{const p=at('PER');return p>=85?17:p>=51?18:p>=26?19:20};
const money=v=>G.moeda+' '+Math.round(v).toLocaleString('pt-BR');
function podeUsar(w,cls){cls=cls||P().classes;if(!w)return true;const b=W.find(x=>x.id&&x.id===w.id);if(b)return b.cls.some(c=>cls.includes(c));const t=w.tipo||w.tipoArma||'leve';return cls.some(c=>(CLW[c]||[]).includes(t))}
const bestAttr=w=>(w.attrs||[]).reduce((b,k)=>!b||at(k)>at(b)?k:b,null);
const fmtD=(n,f)=>n+'d'+f;

function rollD(n,f,adv){let a=[],s=0;for(let i=0;i<n;i++){let x=d(f);if(adv){const y=d(f);x=Math.max(x,y)}a.push(x);s+=x}return{a,s,t:fmtD(n,f)+(adv?' (vant.)':'')+' ('+a.join('+')+(a.length>1?'='+s:'')+')'}}
function d20(mode){const a=d(20);if(!mode)return{v:a,t:'d20 ('+a+')'};const b=d(20);const v=mode>0?Math.max(a,b):Math.min(a,b);return{v,t:'d20 '+(mode>0?'vant.':'desv.')+' ('+a+','+b+'→'+v+')'}}

function wInfo(w){if(!w||!w.dado)return null;const k=bestAttr(w)||'FOR';let ab=bonus(at(k))+(w.fora?0:M()+ESP())+(w.atk||0)+(w.tipo==='distancia'?setOf('leve'):0);if(ri(w.grau||'E')>ri(P().rank))ab-=2;return{k,ab,db:dmgB(at(k)),dado:w.dado}}
const setOf=k=>P().peito.peso===k&&P().conjunto?1:0;const panoSet=()=>setOf('pano')&&P().classes.some(c=>c==='Mago'||c==='Curandeiro')?1:0;
function magB(){return bonus(at('INT'))+M()+(hasW('magia')?1:0)+panoSet()}
function abCost(h){const t=AB[h.tipo]||AB.Leve;let c=Math.round(t.c*R[P().rank].mult*Math.pow(.8,h.desc||0));if(h.tipo==='Leve'&&hasW('desconto'))c=Math.max(1,c-1);return c}
function abDice(h){const t=AB[h.tipo]||AB.Leve;const rd=R[P().rank].dado;return[rd[0]*t.n+(h.mais||0)*rd[0],rd[1]]}
function abCd(h){const t=AB[h.tipo]||AB.Leve;return t.cd===99?99:Math.max(0,t.cd-(h.menos||0))}
function top2(){return AT.slice().sort((a,b)=>at(b)-at(a)).slice(0,2)}
function armasTxt(){return P().armas.filter(Boolean).map(w=>w.nome+' ('+(w.attrs||[]).join('/')+')').join(' e ')||'nenhuma'}
function promptPassiva(extra){const p=P(),t=top2();return `RPG Solo Leveling. Crie NA HORA 1 Habilidade Passiva original para ${p.nome}. Classe atual: ${p.classe} (classes ${p.classes.join(' + ')}), Rank ${RN(p.rank)}, nível ${p.nv}. Armas: ${armasTxt()}. Os dois maiores atributos atuais são ${t[0]} (${at(t[0])}) e ${t[1]} (${at(t[1])}).
A passiva DEVE combinar com a classe e com as armas e beneficiar esses dois atributos (ex.: bônus em ataques com a arma que usa um deles, efeito ligado ao outro). Efeito pequeno, concreto e com número, coerente com o Rank. Não repita: ${p.passivas.map(a=>a.nome).join(', ')||'nenhuma'}.${extra||''}
Responda SOMENTE JSON: {"nome":"","efeito":"1 ou 2 frases com o efeito exato","atributos":["${t[0]}","${t[1]}"],"arma":"nome da arma que ela beneficia ou ''"}`}
function shadowLimit(){const p=P();return Math.max(1,bonus(at('INT'))+M())+(p.oculto&&p.oculto.tipo==='sombras'?Math.floor(ri(p.rank)/2):0)}
