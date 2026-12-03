# 💎 Cristais do Vale – Jogo 3D em WebGL puro

Jogo 3D em primeira pessoa feito **somente com WebGL2 (GLSL ES 3.00)** e JavaScript, sem three.js ou qualquer biblioteca gráfica.
Colete os 10 cristais antes que o tempo (150 s) acabe, desviando dos espinhos vermelhos que patrulham o vale. Você tem 3 vidas.

## Controles
| Ação | Tecla |
|---|---|
| Mover | W A S D ou setas ↑ ↓ |
| Girar a câmera | Mouse (ou setas ← →) |
| Correr | Shift |
| Pausar | Esc |

## Como executar
O jogo carrega os modelos `.obj` com `fetch` e usa módulos ES, então precisa ser servido por HTTP (não funciona com duplo clique).

1. Clone o repositório: `git clone <URL-DO-REPOSITORIO>`
2. Entre na pasta e inicie um servidor local: `python3 -m http.server`
   (alternativas: `npx serve`, extensão Live Server do VS Code)
3. Abra `http://localhost:8000` em um navegador com WebGL2 (Chrome, Edge ou Firefox).
4. Clique na tela para capturar o mouse e jogar.

Também funciona hospedado no GitHub Pages (Settings → Pages → branch `main`, pasta `/root`).

## Estrutura do projeto
```
index.html          página, canvas e HUD
css/style.css       estilo do HUD, mira e telas de menu
models/
  crystal.obj       modelo do cristal
  spike.obj         modelo do espinho
js/
  main.js           ponto de entrada e laço principal
  config.js         constantes ajustáveis (vidas, tempo, velocidades, pilares)
  mat4.js           álgebra linear: matrizes 4x4 (translação, rotação, escala, perspectiva)
  obj-loader.js     leitor de OBJ próprio
  shaders.js        vertex e fragment shader (iluminação de Phong)
  webgl.js          contexto, programa, malhas, texturas e desenho
  assets.js         cubo, plano, texturas procedurais, materiais, carga dos OBJ
  state.js          estado do jogo (jogador, cristais, inimigos, vidas, tempo)
  input.js          teclado, mouse e pointer lock
  update.js         lógica: movimento, colisão, coleta, inimigos, vitória/derrota
  render.js         câmera, luz em movimento e desenho da cena
  ui.js             HUD e telas de menu
```

## Requisitos do trabalho atendidos
| Requisito | Onde |
|---|---|
| Câmera + projeção perspectiva | `render.js` (`getViewMatrix`), `mat4.js` (`perspective`) |
| Iluminação de Phong com luz em movimento | `shaders.js` (fragment shader), `render.js` (`getLightPosition`) |
| Objetos animados por transformações | `render.js` (`drawScene`): cristais giram/flutuam, espinhos giram/patrulham |
| Textura | `assets.js`: grama (chão) e tijolos (pilares), geradas em arrays de pixels |
| Cor sólida | `assets.js`: materiais `crystal` e `spike` |
| Leitor de OBJ próprio | `obj-loader.js` (`v`, `vt`, `vn`, `f`; triangula polígonos; calcula normais se faltarem) |
| Objetos carregados de OBJ | `models/crystal.obj` e `models/spike.obj` |
| Entrada por teclado e mouse | `input.js`, `update.js` |

## Links
- Slides: [Link](https://github.com/Yan-Freitas/Cristais-do-Vale)
- Vídeo de demonstração: [Link](https://drive.google.com/file/d/1X4J0P9pJsSyBkNWFsDYf5OC3sva913Lg/view?usp=sharing)

## Equipe
Yan de Freitas Candido
