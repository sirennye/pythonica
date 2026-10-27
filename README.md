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
- **Mundos:** cada tema (T1 a T4) é um mundo com cenário pixel, e o Mix é o Mundo Bónus. Os submundos são as
  categorias do tema (ou os conceitos, quando o tema tem uma só categoria) e cada um ganha até 3 estrelas.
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
  pixel-assets.js     Motor de pixel art: avatares, insígnias de nível, troféus, ícones e cenários dos mundos
  misconceptions.js   Catálogo de conceções erradas, conceitos com pré-requisitos e cartões de feedback
  pymini.js           Mini-interpretador do subconjunto de Python do exame, com simulação de conceções erradas
  questions.js        Motor de perguntas com semente: categorias, templates, construção, validação e correção
  adapt.js            Modelo de aprendizagem: Elo por conceito, níveis, revisão espaçada e rotação de formatos
  tpl/
    expr.js           Operadores, precedência e print; tipos, conversões e input
    flow.js           if/elif/else, while, break e continue; range, for e acumuladores
    seq.js            Strings (índices, fatias, métodos) e tuplos
    func.js           Funções: parâmetros, escopo, retorno e valores por omissão
    teoria.js         Conceitos teóricos (T1) e math, random e turtle (T4)
    mix.js            Encontra o erro, escrever à mão e ordenar código (banco de exercícios partilhado)
  report.js           Análise do relatório cumulativo: conceitos, erros recorrentes, evolução e prioridades
  fx.js               Motor de partículas e celebrações em pixel art
  app.js              Estado, gamificação, ecrãs e eventos
```

Os scripts são carregados por ordem e partilham oito globais (`SFX`, `PIXEL_ASSETS`, `MISC`, `PYMINI`, `GEN`, `ADAPT`,
`REPORT`, `FX`) e a função `launchConfetti`. Os pacotes em `js/tpl/` registam os seus templates com `GEN.register`. Assim, o projeto
funciona aberto diretamente do disco, sem servidor.

## Como correr

Abre o `index.html` no navegador, ou serve a pasta localmente:

```bash
python3 -m http.server 8000
# depois abre http://localhost:8000
```

## Publicação

O site está em [pythonica.vercel.app](https://pythonica.vercel.app). O projeto Vercel está ligado a este repositório:
cada push para `main` publica em produção, e os pushes para outros ramos criam uma pré-visualização. O
`.vercelignore` deixa de fora o PDF do curso e as notas que não fazem parte do site.
