# Sistema do caçador

RPG solo inspirado em Solo Leveling, jogado com um Mestre de IA (Claude) dentro de um artifact do Claude.
Jogo publicado: https://claude.ai/artifact/GWv7ymiVRTpsV6phajt6PJ

## Estrutura

```
index.html            Marcação da página (telas, cabeçalho) e ordem de carregamento
css/
  base.css            Cores, tipografia, janelas do Sistema, botões e formulários
  layout.css          Cabeçalho, tela inicial, saves e criação de personagem
  jogo.css            Tela de jogo: perfil, menu lateral, mapa, história e combate
dados/
  regras.txt          Regras completas (Solo Leveling RPG v2.1), enviadas ao Mestre em toda jogada
js/                   Carregados nesta ordem (scripts clássicos que compartilham o escopo global)
  constantes.js       Utilidades ($, esc, dados) e tabelas fixas: ranks, inimigos, armas, armaduras, classes
  estado.js           Estado global (G = jogo salvo, C = combate) e cálculos da ficha
  poder-oculto.js     Poder Oculto: geração, estágios, Liberação e Especialização
  diario.js           Diário do caçador (memória de longo prazo resumida pela IA)
  save.js             Saves na conta (db do artifact) com reserva no aparelho
  arquivos.js         Importação e exportação do memoria.txt
  mestre.js           Mestre de IA: carrega as regras, monta o prompt, chama o Claude e aplica os efeitos
  progressao.js       XP, níveis, ranks e geração do mundo
  criacao.js          Criação de personagem
  interface.js        Tela de jogo: perfil, abas, história e painéis
  trabalhos.js        Trabalhos freelancer e grupos
  inventario-loja.js  Carga, inventário e loja do Sistema
  mapa.js             Mapa tático: geração, desenho em SVG, eventos e interações
  mapa-historia.js    Mapa guiado pela história: cena, deslocamento e movimento no combate
  combate.js          Combate por turnos: iniciativa, ações, inimigos, aliados e fim de luta
  menu.js             Menu do jogo (exportar memória, voltar aos saves)
  inicio.js           Inicialização da página (sempre por último)
```

## Regras de manutenção

- `dados/regras.txt` é a mesma coisa que o arquivo do projeto `Solo Leveling RPG v2.1.txt`. Mude os dois juntos.
- O formato do save (objeto `G`) não pode quebrar: saves antigos precisam continuar abrindo.
- Tudo no jogo é SVG; imagens externas não carregam dentro do artifact.
- Para testar localmente: `python3 -m http.server` nesta pasta e abrir `http://localhost:8000` (sem o Claude, o Mestre de IA fica indisponível).
