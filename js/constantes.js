/* Tabelas fixas do jogo: ranks, inimigos, armas, armaduras, classes */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const d=f=>1+Math.floor(Math.random()*f);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const RK=['E','D','C','B','A','S','N'];
const RN=r=>r==='N'?'Nacional':r;
const R={E:{min:50,cap:18,m:1,mult:1,dado:[1,8]},D:{min:75,cap:25,m:2,mult:1.5,dado:[2,6]},C:{min:110,cap:35,m:3,mult:2,dado:[2,8]},B:{min:155,cap:48,m:4,mult:2.5,dado:[3,8]},A:{min:210,cap:65,m:5,mult:3,dado:[4,10]},S:{min:280,cap:85,m:6,mult:4,dado:[6,10]},N:{min:370,cap:100,m:8,mult:5,dado:[8,10]}};
const XPN={E:100,D:250,C:500,B:1000,A:2000,S:4000,N:8000};
const XPM={E:20,D:50,C:100,B:200,A:400,S:800,N:1600};
const EN={E:[30,11,2,1,8,2,1],D:[45,16,6,2,6,8,6],C:[60,20,10,2,8,14,11],B:[90,25,15,3,8,22,17],A:[150,31,21,4,10,32,24],S:[230,39,29,6,10,46,33],N:[320,48,38,8,10,60,42]};
const SOUL={E:1,D:4,C:7,B:11,A:16,S:23,N:30};
const CRIS={E:5e4,D:2e5,C:1e6,B:5e6,A:2.5e7,S:1e8,N:4e8};
const ARM={E:{pano:[2,0],leve:[1,0],media:[0,1],pesada:[0,2]},D:{pano:[3,0],leve:[2,1],media:[1,2],pesada:[1,4]},C:{pano:[4,1],leve:[3,2],media:[2,4],pesada:[2,6]},B:{pano:[5,1],leve:[4,3],media:[3,6],pesada:[3,8]},A:{pano:[6,2],leve:[5,4],media:[4,8],pesada:[4,10]},S:{pano:[7,3],leve:[6,5],media:[5,10],pesada:[5,12]},N:{pano:[8,4],leve:[7,6],media:[6,12],pesada:[6,14]}};
const CL={Tanque:[20,5],Lutador:[18,5],Arqueiro:[14,8],Assassino:[12,8],Curandeiro:[12,15],Mago:[10,15]};
/* VIGOR (item 13): recurso físico das classes de combate. [Vigor Base, atributo principal]. Mago e Curandeiro usam só Mana. */
const VG={Tanque:[12,'VIT'],Lutador:[12,'FOR'],Arqueiro:[10,'AGI'],Assassino:[10,'AGI']};
const AT=['FOR','AGI','VIT','INT','PER'];
const W=[
{id:'adagas',nome:'Adagas Gêmeas de Aço',tipo:'leve',attrs:['AGI'],dado:[1,8],par:1,cls:['Assassino'],desc:'Duas Adagas: 2 ataques com −2'},
{id:'adaga',nome:'Adaga de Caça',tipo:'leve',attrs:['AGI'],dado:[1,8],cls:['Assassino','Arqueiro'],desc:'Pode ser arremessada'},
{id:'curta',nome:'Espada Curta de Caçador',tipo:'leve',attrs:['AGI','FOR'],dado:[1,8],cls:['Assassino','Lutador'],desc:'Usa o maior entre AGI e FOR'},
{id:'longa',nome:'Espada Longa de Aço',tipo:'media',attrs:['FOR'],dado:[1,8],cls:['Lutador','Tanque'],desc:'+1 na RD ao preparar defesa'},
{id:'lanca',nome:'Lança de Caçador',tipo:'media',attrs:['FOR','AGI'],dado:[1,8],cls:['Lutador','Tanque'],desc:'Alcance 2, usa o maior entre FOR e AGI'},
{id:'manoplas',nome:'Manoplas de Combate',tipo:'leve',attrs:['FOR','AGI'],dado:[1,8],cls:['Lutador'],desc:'Pode agarrar'},
{id:'montante',nome:'Montante de Ferro',tipo:'pesada',attrs:['FOR'],dado:[1,8],cls:['Lutador','Tanque'],desc:'Dado com vantagem'},
{id:'machado',nome:'Machado de Batalha',tipo:'pesada',attrs:['FOR'],dado:[1,8],cls:['Lutador','Tanque'],bleed:1,desc:'Vantagem no dado; crítico causa Sangramento'},
{id:'martelo',nome:'Martelo de Guerra',tipo:'pesada',attrs:['FOR'],dado:[1,8],cls:['Lutador','Tanque'],expose:1,desc:'Vantagem no dado; crítico deixa Exposto'},
{id:'arco',nome:'Arco Curto de Caçador',tipo:'distancia',attrs:['AGI'],dado:[1,8],cls:['Arqueiro'],desc:'Alcance longo'},
{id:'besta',nome:'Besta Leve',tipo:'distancia',attrs:['AGI'],dado:[1,8],cls:['Arqueiro'],atk:1,desc:'+1 no ataque'},
{id:'cajado',nome:'Cajado de Aprendiz',tipo:'foco',attrs:['FOR'],dado:[1,6],cls:['Mago','Curandeiro'],magia:1,desc:'+1 no ataque mágico; golpe 1d6 com FOR'},
{id:'orbe',nome:'Orbe de Mana',tipo:'foco',attrs:[],dado:null,cls:['Mago','Curandeiro'],desconto:1,desc:'−1 MP em habilidades Leves'},
{id:'bastao',nome:'Bastão de Cura',tipo:'foco',attrs:['FOR'],dado:[1,6],cls:['Curandeiro','Mago'],cura:2,desc:'+2 em todas as curas; golpe 1d6 com FOR'},
{id:'escudo',nome:'Escudo de Ferro',tipo:'escudo',attrs:[],dado:null,cls:['Tanque','Lutador'],defb:1,desc:'+1 DEF'}];
const ARMS={pano:{nome:'Pano de Novato',bonus:'+2 na Iniciativa; Mago ou Curandeiro: +1 no ataque mágico'},leve:{nome:'Couro de Novato',bonus:'+1 em ataques à distância e em testes de Percepção'},media:{nome:'Malha de Novato',bonus:'+1 em Testes de Resistência de VIT'},pesada:{nome:'Placa de Novato',bonus:'Não pode ser empurrado nem derrubado'}};
const AB={Leve:{n:1,c:8,cd:0},'Média':{n:2,c:20,cd:1},Alta:{n:3,c:35,cd:3},Suprema:{n:4,c:50,cd:99},'Rápida':{n:1,c:8,cd:0}};
const SLOTS=[['cabeca','Cabeça'],['maos','Mãos'],['pes','Pés'],['colar','Colar'],['anel1','Anel'],['anel2','Anel']];
