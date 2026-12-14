# 🎮 Friv Classic Reborn

**A nostalgia dos jogos clássicos de navegador está de volta!**

O Friv Classic Reborn é um projeto de preservação e reconstrução do menu clássico do Friv, trazendo de volta a experiência que marcou uma geração de jogadores.

Com uma interface inspirada no portal original, o projeto reúne **341 jogos**, combinando títulos Flash e HTML5 em uma plataforma moderna, multiplataforma e sem necessidade do antigo plugin Flash.

## ✨ Recursos

- Interface inspirada no Friv clássico.
- Catálogo com 341 jogos.
- Suporte a jogos Flash e HTML5.
- Execução de jogos Flash através do Ruffle.
- Busca por nome e descrição.
- Filtros por categoria.
- Sistema de favoritos.
- Histórico de jogos recentes.
- Tela cheia e navegação por teclado.
- Interface responsiva.
- Suporte a funcionamento offline.
- Compatibilidade com navegador, Windows e Android.

## 💻 Plataformas

- **Web:** acesso pelo navegador.
- **Windows:** aplicativo baseado em Electron.
- **Android:** aplicativo em formato APK.

## 🛠️ Tecnologias

- HTML, CSS e JavaScript.
- Ruffle (WebAssembly).
- Electron.
- Android WebView.
- Service Worker.
- Node.js.

## 📊 Sobre o catálogo

| Conteúdo | Quantidade |
|---|---:|
| Total de jogos | 341 |
| Jogos Flash | 314 |
| Jogos HTML5 | 27 |
| Miniaturas originais | 339 |

O catálogo foi reconstruído a partir dos dados do menu Flash original do Friv.

## 📦 Biblioteca de jogos

O código, o catálogo e as miniaturas estão versionados aqui. Os arquivos dos jogos (1,6 GB) não estão:

- Baixe tudo de uma vez na release [**games-1.0**](https://github.com/sleep10dev/Friv-Recomp/releases/tag/games-1.0) e extraia dentro de `web/`, de modo que exista `web/games/<slug>/...`.
- Ou baixe apenas o que falta do servidor original com `npm run fetch-games`.

Sem nenhum dos dois, o app continua funcionando: cada jogo é buscado e guardado em cache na primeira vez que abre.

## 🚀 Como executar

```bash
npm install
npm run fetch-games   # opcional: baixa os 341 jogos (1,6 GB)
npm start             # abre em http://friv.com.localhost:4180
```

Use o endereço `friv.com.localhost` e não `127.0.0.1`: parte dos jogos HTML5 verifica o domínio e só roda em domínios `friv.com`.

Builds: `npm run build:desktop` gera a pasta portátil do desktop e `npm run build:android` gera o APK assinado.

## ⬇️ Baixar pronto para usar

Cada plataforma tem sua própria release:

- **PC / Windows** — [**pc-1.0**](https://github.com/sleep10dev/Friv-Recomp/releases/tag/pc-1.0):
  `FrivClassicReborn-win-x64.zip` (197 MB), portátil. Extraia e rode `Friv Classic Reborn.exe`.
  Para ficar 100% offline, extraia também o zip da release `games-1.0` em `resources\web\`.
- **Android** — [**apps-1.0**](https://github.com/sleep10dev/Friv-Recomp/releases/tag/apps-1.0):
  `FrivClassicReborn.apk` (91 MB), com 16 jogos offline de fábrica; o resto entra em cache ao jogar.

## 📜 Créditos

Este projeto possui finalidade de preservação histórica e recriação da experiência original do Friv.

Os jogos, personagens, nomes, descrições e miniaturas pertencem aos seus respectivos autores e detentores de direitos.

O repositório disponibiliza o código-fonte, o catálogo e as miniaturas. Os arquivos dos jogos são obtidos separadamente.

O Ruffle é distribuído sob as licenças MIT e Apache 2.0.

---

**Friv Classic Reborn — revivendo a nostalgia dos jogos de navegador.**

---

# 🇺🇸 English

**The nostalgia of classic browser games is back!**

Friv Classic Reborn is a preservation and recreation project inspired by the original Friv menu, bringing back the experience that defined a generation of gamers.

Featuring an interface inspired by the original portal, the project brings together **341 games**, combining Flash and HTML5 titles in a modern, cross-platform experience without requiring the old Flash plugin.

## ✨ Features

- Interface inspired by classic Friv.
- Catalog featuring 341 games.
- Support for Flash and HTML5 games.
- Flash game emulation powered by Ruffle.
- Search by name and description.
- Category filters.
- Favorites system.
- Recently played games.
- Fullscreen mode and keyboard navigation.
- Responsive interface.
- Offline support.
- Browser, Windows and Android compatibility.

## 💻 Platforms

- **Web:** play directly in your browser.
- **Windows:** Electron-based desktop application.
- **Android:** APK application.

## 🛠️ Technologies

- HTML, CSS and JavaScript.
- Ruffle (WebAssembly).
- Electron.
- Android WebView.
- Service Worker.
- Node.js.

## 📊 Game Catalog

| Content | Quantity |
|---|---:|
| Total games | 341 |
| Flash games | 314 |
| HTML5 games | 27 |
| Original thumbnails | 339 |

The catalog was reconstructed from data recovered from the original Friv Flash menu.

## 📦 Game library

The code, catalog and thumbnails are versioned here. The game files (1.6 GB) are not:

- Grab everything at once from the [**games-1.0**](https://github.com/sleep10dev/Friv-Recomp/releases/tag/games-1.0) release and extract it inside `web/`, so that `web/games/<slug>/...` exists.
- Or download only what is missing from the original server with `npm run fetch-games`.

Either way the app still works without them: each game is fetched and cached the first time it is opened.

## 🚀 Running it

```bash
npm install
npm run fetch-games   # optional: downloads all 341 games (1.6 GB)
npm start             # opens http://friv.com.localhost:4180
```

Use `friv.com.localhost` rather than `127.0.0.1`: some HTML5 games check the domain and only run on `friv.com` hosts.

Builds: `npm run build:desktop` produces the portable desktop folder and `npm run build:android` produces the signed APK.

## ⬇️ Ready-to-run downloads

Each platform ships its own release:

- **PC / Windows** — [**pc-1.0**](https://github.com/sleep10dev/Friv-Recomp/releases/tag/pc-1.0):
  `FrivClassicReborn-win-x64.zip` (197 MB), portable. Extract and run `Friv Classic Reborn.exe`.
  For full offline play, also extract the `games-1.0` zip into `resources\web\`.
- **Android** — [**apps-1.0**](https://github.com/sleep10dev/Friv-Recomp/releases/tag/apps-1.0):
  `FrivClassicReborn.apk` (91 MB), 16 games offline out of the box, the rest is cached as you play.

## 📜 Credits

This project is intended for historical preservation and recreation of the original Friv experience.

Games, characters, names, descriptions and thumbnails belong to their respective creators and rights holders.

This repository provides the source code, catalog and thumbnails. Game files are obtained separately.

Ruffle is distributed under the MIT and Apache 2.0 licenses.

---

**Friv Classic Reborn — bringing back the nostalgia of browser gaming.**
