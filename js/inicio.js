/* Inicialização da página */

/* combate: botão fim e alvos fora do turno tratados no listener */
if(window.claude&&claude.hot&&claude.hot.snapshot)claude.hot.snapshot(()=>({G:G?(G.cmb=cSer(),G):G,slot}));
carregarRegras();
const start=h=>{if(h&&h.G){G=h.G;slot=h.slot||1}boot();if(G&&G.pc)abrirJogo()};
if(window.claude&&claude.hot&&claude.hot.ready)claude.hot.ready(start);else start((window.claude&&claude.hot&&claude.hot.data)||{});
