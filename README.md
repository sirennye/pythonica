# Simulador da Frequência

Plataforma de revisão gamificada para a Frequência de **Introdução à Programação (Python)** da licenciatura LIACD.
As perguntas são geradas proceduralmente a cada sessão, e o progresso, as conquistas e um mascote em pixel art
evoluem à medida que se estuda.

## Funcionalidades

- **Simulado oficial:** 20 perguntas de todos os temas, com cronómetro e nota de 0 a 20. O progresso é guardado a
  cada resposta, por isso podes sair e retomar mais tarde onde paraste (o tempo fora não conta).
- **Relatório de progresso:** cada simulado concluído é uma fase. O relatório cumulativo guarda o histórico das fases
  com as respostas erradas, a resposta certa e a explicação, liga cada erro aos temas e conceitos, identifica erros
  recorrentes, mostra a evolução (dificuldades superadas e pontos de atenção) e recomenda por onde começar a rever.
- **Treino misturado:** modo infinito com explicação passo a passo e bónus de combo.
- **Rever erros:** as perguntas falhadas ficam guardadas até serem acertadas.
- **Treino por tema:** 12 categorias da matéria, de operadores e strings a funções e Turtle.
- **Tipos de pergunta:** escolha múltipla, ordenar código (Parsons) e escrita à mão com autoavaliação.
- **Gamificação:** XP, 6 níveis, conquistas com troféus de bronze, prata e ouro, sequências e dias seguidos.
- **Mascote personalizável:** personagem, chapéu, aura e cor, desenhados em pixel art.
- **Efeitos de jogo:** partículas e fogo de artifício em pixel art, XP a flutuar e cartões de celebração ao subir
  de nível ou ganhar um troféu.
- **Tema claro e escuro**, cada um com o seu cenário pixel (dia com sol e nuvens, noite com estrelas, lua e cidade),
  sons chiptune sintetizados e progresso guardado localmente no navegador.

## Tecnologia

HTML, CSS e JavaScript (ES5), sem frameworks nem passo de build. A pixel art é desenhada em código: cada sprite é
uma grelha de `<rect>` SVG com `shape-rendering="crispEdges"`, apresentada sempre em escala inteira. Os sons são
gerados em tempo real com a Web Audio API.

## Estrutura

```
index.html            Ponto de entrada (marcação e ligação aos ficheiros abaixo)
css/
  base.css            Tokens de tema, reset, cabeçalho e tipografia
  components.css      Componentes da interface e regras responsivas
  pixel.css           Detalhes em pixel art: sprites inline, sombras duras, animações em degraus
  background.css      Cenário de fundo em pixel art, em camadas, para o tema claro e o escuro
  fx.css              Efeitos: partículas, textos flutuantes, flash, tremor e cartões de celebração
js/
  sfx.js              Sintetizador de som chiptune
  pixel-assets.js     Motor de pixel art: avatares, insígnias de nível, troféus e ícones
  questions.js        Gerador procedimental de perguntas
  report.js           Análise do relatório cumulativo: conceitos, erros recorrentes, evolução e prioridades
  fx.js               Motor de partículas e celebrações em pixel art
  app.js              Estado, gamificação, ecrãs e eventos
```

Os scripts são carregados por ordem e partilham cinco globais (`SFX`, `PIXEL_ASSETS`, `GEN`, `REPORT`, `FX`) e a função `launchConfetti`. Assim, o projeto
funciona aberto diretamente do disco, sem servidor.

## Como correr

Abre o `index.html` no navegador, ou serve a pasta localmente:

```bash
python3 -m http.server 8000
# depois abre http://localhost:8000
```
