# Simulador da Frequência

Plataforma de revisão gamificada para a Frequência de **Introdução à Programação (Python)** da licenciatura LIACD.
As perguntas são geradas proceduralmente a cada sessão, e o progresso, as conquistas e um mascote em pixel art
evoluem à medida que se estuda.

## Funcionalidades

- **Simulado oficial:** 20 perguntas de todos os temas, com cronómetro e nota de 0 a 20.
- **Treino misturado:** modo infinito com explicação passo a passo e bónus de combo.
- **Rever erros:** as perguntas falhadas ficam guardadas até serem acertadas.
- **Treino por tema:** 12 categorias da matéria, de operadores e strings a funções e Turtle.
- **Tipos de pergunta:** escolha múltipla, ordenar código (Parsons) e escrita à mão com autoavaliação.
- **Gamificação:** XP, 6 níveis, conquistas, sequências e dias seguidos.
- **Mascote personalizável:** personagem, chapéu, aura e cor, desenhados em pixel art.
- **Tema claro e escuro**, sons 8-bit sintetizados e progresso guardado localmente no navegador.

## Tecnologia

HTML, CSS e JavaScript (ES5), sem frameworks nem passo de build. A pixel art é desenhada em código: cada sprite é
uma grelha de `<rect>` SVG com `shape-rendering="crispEdges"`, apresentada sempre em escala inteira. Os sons são
gerados em tempo real com a Web Audio API.

## Estrutura

```
index.html            Ponto de entrada (marcação e ligação aos ficheiros abaixo)
css/
  base.css            Tokens de tema, reset, fundo, cabeçalho e tipografia
  components.css      Componentes da interface e regras responsivas
  pixel.css           Detalhes em pixel art: sprites inline, sombras duras, animações em degraus
js/
  sfx.js              Sintetizador de som retro
  pixel-assets.js     Motor de pixel art: avatares, insígnias de nível e ícones
  questions.js        Gerador procedimental de perguntas
  app.js              Estado, gamificação, ecrãs e eventos
```

Os scripts são carregados por ordem e partilham três globais (`SFX`, `PIXEL_ASSETS`, `GEN`). Assim, o projeto
funciona aberto diretamente do disco, sem servidor.

## Como correr

Abre o `index.html` no navegador, ou serve a pasta localmente:

```bash
python3 -m http.server 8000
# depois abre http://localhost:8000
```
