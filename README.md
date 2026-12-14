# Friv Classic Reborn

Reconstrução do menu clássico do Friv como plataforma moderna, multiplataforma e offline:
**341 jogos** originais (314 Flash + 27 HTML5) rodando sem plugin — no navegador, no desktop (Electron)
e no Android (APK).

> Este repositório traz o **código, o catálogo e as miniaturas**. Os arquivos dos jogos (1,6 GB)
> não são versionados: baixe-os com `npm run fetch-games`, e o app funciona 100% offline a partir daí.
> Sem esse passo o app também funciona — cada jogo é baixado e guardado em cache na primeira vez que abre.

## Começando

```bash
npm install          # dependências (só o Electron)
npm run fetch-games  # baixa os 341 jogos para web/games (1,6 GB, opcional)
npm start            # servidor local
```

Abra **http://friv.com.localhost:4180**.

> Use exatamente esse endereço, e não `127.0.0.1`: vários jogos HTML5 verificam o domínio e só
> rodam em domínios `friv.com`. `friv.com.localhost` resolve para a própria máquina em qualquer
> navegador moderno, então os jogos passam na verificação sem depender da internet.

## O que tem aqui

| Pasta | Conteúdo |
| --- | --- |
| `web/` | App completo (HTML/CSS/JS puro): catálogo, miniaturas, Ruffle, service worker |
| `web/games/` | Biblioteca de jogos (não versionada — `npm run fetch-games`) |
| `desktop/` | Casca Electron (`main.cjs`) que serve `web/` e abre a janela |
| `android/` | Projeto Android nativo (WebView + interceptação de rede com cache) |
| `tools/` | Servidor local, downloader, builds, smoke test |
| `dist/` | Artefatos gerados (APK e app de desktop) |
| `_original-site/` | Backup dos arquivos originais baixados do site, intactos |

## Plataformas

### Navegador (PWA)
`npm start` e abra o endereço acima. O app é instalável (manifest + service worker): o
Chrome/Edge oferece "Instalar app", ele abre em janela própria e continua funcionando offline
depois da primeira visita — o service worker guarda o app shell, não os jogos.

### Desktop (Electron)
```bash
npm run desktop        # desenvolvimento
npm run build:desktop  # monta dist/desktop/Friv Classic Reborn/
```
A pasta gerada é portátil: copie para onde quiser. O executável tem ícone e metadados próprios.

### Android (APK)
```bash
npm run build:android  # gera dist/FrivClassicReborn.apk
```
O APK traz **16 jogos embutidos** (lista em `android/starter-pack.txt`) para funcionar offline de
fábrica; os outros 325 são baixados do servidor original e guardados em cache na primeira abertura.
Instale permitindo "fontes desconhecidas".

## Arquitetura

- **Player Flash:** [Ruffle](https://ruffle.rs) 0.8 (WebAssembly) embutido em `web/vendor/ruffle`,
  com autoplay ligado e sem overlay de "click to play".
- **Player HTML5:** iframe local com os arquivos originais do jogo.
- **Servidor local** (`tools/serve.mjs`): estático com MIME correto para `.swf`/`.wasm`, fallback
  automático para `friv.com` quando falta um arquivo e cache em `web/.cache`.
- **Android:** `MainActivity` intercepta todas as requisições de `http://www.friv.com/...`
  (`shouldInterceptRequest`): serve primeiro os assets do APK, depois o cache em `getCacheDir()`,
  depois baixa do site original. Sem CORS e sem porta aberta.
- **Desktop:** o processo principal do Electron sobe o mesmo servidor e carrega
  `http://friv.com.localhost:4191`, com cache em `%APPDATA%/Friv Classic Reborn/remote-cache`.

## Recursos do app

- Grade estilo menu clássico, com miniaturas (WebP, 5 MB no total) e play no hover.
- Busca instantânea por nome/descrição e filtros por categoria (inclui "Diversos").
- Favoritos e "continuar jogando" salvos em `localStorage`.
- Tela cheia (`F`), voltar (`Esc`), jogo aleatório, navegação por teclado, layout responsivo.
- PWA instalável e offline.

## Estado de verificação

- 341/341 jogos carregados com sucesso em teste automatizado (Ruffle para Flash, iframe para HTML5).
- 339 miniaturas originais; as 2 restantes usam placeholder com gradiente e inicial.
- PWA: service worker ativo e grade completa renderizando com a rede desligada.
- Desktop: executável abre com 341 cartões, ícone e metadados próprios.
- Android: APK assinado e auditado (assets, dex, assinatura); execução em aparelho não testada
  nesta máquina por falta de virtualização para emulador.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm start` | Servidor local em `http://friv.com.localhost:4180` |
| `npm run fetch-games` | Baixa os jogos que faltam para `web/games` |
| `npm run desktop` | Abre o app no Electron |
| `npm run build:desktop` | Monta a pasta portátil do desktop |
| `npm run build:android` | Sincroniza assets e gera o APK assinado |
| `npm run smoke` | Smoke test do Electron (341 cartões + Ruffle) |

Requisitos: Node 20+, JDK 21+, Android SDK (build-tools 34/35, platform 34/35) para o APK.

## Catálogo

`web/data/games.js` descreve cada jogo: `id` (slug), `title`, `desc`, `kind` (`flash`/`html`),
`file` (caminho relativo) e `cats`. Foi recuperado do `frivMenuPhoenix.swf` original — o menu Flash
que o site referenciava mas não distribuía. De 348 entradas, 341 tinham arquivos jogáveis; 7 não
existem mais no servidor original.

## Créditos e escopo

Projeto de **preservação histórica**. Os jogos, nomes, descrições e miniaturas pertencem aos seus
respectivos autores/portais; este repositório mantém apenas código de execução e metadados, e baixa
os arquivos dos jogos do servidor público original quando solicitado. Ruffle é MIT/Apache-2.0.
