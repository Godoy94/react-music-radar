# Radar Musical — Descoberta e Prévias Musicais

Aplicação web em **React 19 + TypeScript** para pesquisar músicas, artistas e álbuns, ouvir prévias reais de 30 segundos em HTML5 Audio e montar fila e playlists personalizadas consumindo a [**iTunes Search API**](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/) (API pública e sem necessidade de chave).

![Preview do Radar Musical](docs/screenshot.png)

## Funcionalidades

- **Busca e Destaques Musicais**: pesquise por música, artista ou álbum com carregamento inicial em destaque (`Legião Urbana`) e atalhos rápidos para artistas brasileiros.
- **Player de Prévia Real (30s)**: barra fixa inferior com reprodução via HTML5 `<audio>` usando `previewUrl`, controles de reproduzir/pausar, faixa anterior/próxima, barra de progresso interativa, controle de volume e mudo.
- **Filtro por Gênero**: gera automaticamente filtros a partir dos gêneros retornados pela busca.
- **Fila de Reprodução (`localStorage`)**: adicione faixas à fila, reproduza diretamente, remova itens individuais ou limpe toda a fila.
- **Playlists Personalizadas (`localStorage`)**: crie coleções com nome próprio, adicione ou remova músicas diretamente dos cards, toque uma playlist inteira enviando-a para a fila ou exclua playlists.
- **Experiência Completa**: estados dedicados de carregamento, erro com nova tentativa, estado vazio, layout responsivo e alternância de tema claro/escuro persistida.

## API Pública Consumida

- **iTunes Search API** — `https://itunes.apple.com/search` (sem autenticação / sem chaves de API):
  - `GET https://itunes.apple.com/search?term={termo}&entity=song&limit=24`

## Stack

- **React 19.3.1** + **TypeScript 7** (strict)
- **Vite 8** + **@vitejs/plugin-react**
- **Vitest 5** + **Testing Library** + **jsdom**
- **Oxlint** para análise estática
- **Lucide React** para ícones
- **GitHub Actions** (CI em Node 22)

## Estrutura do Projeto

```text
src/
├── components/
│   ├── AudioPlayerBar.tsx
│   └── TrackCard.tsx
├── hooks/
│   └── useLocalStorage.ts
├── services/
│   ├── itunesApi.ts
│   └── itunesApi.test.ts
├── types/
│   └── music.ts
├── utils/
│   ├── musicHelpers.ts
│   └── musicHelpers.test.ts
├── App.tsx
├── App.test.tsx
├── App.css
├── index.css
└── main.tsx
```

## Como Executar Localmente

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev

# Executar lint
npm run lint

# Executar testes unitários e de componentes
npm test

# Gerar build de produção
npm run build
```
