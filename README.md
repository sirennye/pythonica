# Pythonica

Um jogo em pixel art para aprender **Python**. Atravessas sete mundos, cada um com níveis e um boss no fim, e as
perguntas são geradas a cada jogada e verificadas por um mini-interpretador de Python. O progresso, as conquistas e
um mascote personalizável evoluem à medida que jogas.

## Como se joga

- **Mapa de 7 mundos:** Primeiros Passos, Floresta do Controlo, Vale das Sequências, Torre das Funções, Mercado das
  Coleções, Jardim da Turtle e Biblioteca dos Ficheiros. Ao todo são 49 níveis e 7 bosses.
- **Níveis:** cada nível treina um conceito (ou dois pequenos), com 6 perguntas cada vez mais difíceis e 3 corações.
  As estrelas dependem dos erros (0 erros dão 3★, 1 erro dá 2★, 2 erros dão 1★), e ver a pista custa uma estrela.
  O nível seguinte abre com 1★.
- **Bosses:** abrem quando todos os níveis do mundo têm pelo menos 1★. Cada acerto tira um ponto de vida ao boss e
  cada erro custa um coração. Vencer o boss abre o mundo seguinte. O boss final, o Guardião dos Registos, é uma
  missão em quatro tarefas: um analisador de registos (logs) de uma API.
- **Livro de Feitiços:** uma mini-lição por conceito (a ideia, um exemplo com o resultado e a armadilha mais comum).
  Aparece na primeira vez que entras num nível, e há um link para ela sempre que falhas uma pergunta.
- **Fora do mapa:** Treino livre por tema (sem corações), Treino rápido com tudo misturado, Rever erros (as perguntas
  falhadas ficam guardadas até as acertares) e Progresso (a mestria de cada conceito e os que precisam de mais treino).
- **Tipos de pergunta:** escolha múltipla, escrever o resultado, completar a linha em falta, ordenar código
  (Parsons), encontrar o erro, ler código e escrever funções à mão com autoavaliação.
- **Ficheiros virtuais:** as perguntas de ficheiros mostram o conteúdo do ficheiro, e o mini-interpretador corre o
  código sobre ele (open, modos, read/readline/readlines, write, with, seek/tell e csv).
- **Gamificação:** XP, 6 títulos, estrelas, conquistas com troféus de bronze, prata e ouro, sequências e dias seguidos,
  efeitos em pixel art, sons chiptune e tema claro e escuro.

O progresso fica guardado no navegador. Quem tinha progresso da versão anterior (o simulador da frequência)
mantém o XP, as conquistas e o mascote, e o mapa abre-se de acordo com a mestria que já tinha.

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
  game.css            Mapa dos mundos, níveis, corações, bosses, lições e ficheiros virtuais
js/
  sfx.js              Sintetizador de som chiptune
  pixel-assets.js     Motor de pixel art: avatares, insígnias de nível, troféus e ícones
  art.js              Bosses dos mundos e ícones do jogo (corações, estrelas, ficheiro, livro, pista)
  misconceptions.js   Catálogo de conceções erradas, conceitos com pré-requisitos e cartões de feedback
  pymini.js           Mini-interpretador de um subconjunto de Python, com ficheiros virtuais e simulação de conceções erradas
  questions.js        Motor de perguntas com semente: categorias, templates, construção, validação e correção
  adapt.js            Modelo de aprendizagem: Elo por conceito, níveis, revisão espaçada e rotação de formatos
  tpl/
    expr.js           Operadores, precedência e print; tipos, conversões e input
    flow.js           if/elif/else, while, break e continue; range, for e acumuladores
    seq.js            Strings (índices, fatias, métodos) e tuplos
    colecoes.js       Listas, dicionários e diferenças entre tuplos, listas e dicionários
    func.js           Funções: parâmetros, escopo, retorno e valores por omissão
    teoria.js         Conceitos teóricos, ciclos fixos e variáveis, espaços de nomes e imports
    fich.js           Ficheiros: abrir, ler, escrever, with, seek/tell, ficheiro para dicionário, CSV e matplotlib
    extra.js          Reforço: funções, turtle/math/random, tuplos, teoria, ler código e escrever funções à mão
    missao.js         Missão final: o analisador de registos, em quatro tarefas
  worlds.js           Os 7 mundos: níveis, conceitos de cada nível, bosses e as etapas da missão
  lessons.js          Livro de Feitiços: uma mini-lição por conceito
  fx.js               Motor de partículas e celebrações em pixel art
  app.js              Estado e progresso, mapa, níveis, bosses, lições, treino, conquistas, mascote e eventos
```

Os scripts são carregados por ordem e partilham globais (`SFX`, `PIXEL_ASSETS`, `GAME_ART`, `MISC`, `PYMINI`, `GEN`,
`ADAPT`, `WORLDS`, `LESSONS`, `FX`) e a função `launchConfetti`. Os pacotes em `js/tpl/` registam os seus templates com
`GEN.register`. Assim, o projeto funciona aberto diretamente do disco, sem servidor.

### Acrescentar conteúdo

1. Escreve os templates num pacote em `js/tpl/` (cada um com `cat`, `concept`, `level` e `formats`) e liga o ficheiro
   no `index.html`. As respostas são calculadas pelo `pymini`, por isso basta gerar o código; para ficheiros, passa
   o conteúdo em `files`.
2. Se o conceito for novo, declara-o em `misconceptions.js` (função `C`) e escreve a lição em `lessons.js`.
3. Para o pôr no mapa, acrescenta um nível em `worlds.js` com o par `[categoria, conceito]`.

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
