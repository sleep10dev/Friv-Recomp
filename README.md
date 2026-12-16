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
- Controles na tela (setas, espaço, Z/X, Ctrl, A/S/D) para jogos que exigem teclado no celular.
- Interface responsiva.
- Suporte a funcionamento offline.
- Compatibilidade com navegador, Windows, Linux e Android.

## 💻 Plataformas

- **Web:** acesso pelo navegador.
- **Windows:** aplicativo baseado em Electron.
- **Linux:** suporte em desenvolvimento.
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

## ▶️ Como rodar localmente

O player busca os jogos em `web/games/`, então o app precisa ser servido pela pasta `web/`:

- **Windows:** execute `Iniciar Friv Classic.bat` e abra `http://friv.com.localhost:4180/`.
- **Linux/macOS:** execute `./iniciar-friv-classic.sh`.
- **Manual:** `npm start` (ou `PORT=4180 node tools/serve.mjs`) e acesse `http://127.0.0.1:4180/`.

Não abra `web/index.html` por dois cliques, nem use outro servidor cuja raiz não seja `web/`: nesses casos o Ruffle avisa que o SWF não existe, porque a URL dos jogos (`games/<id>/<id>.swf`) deixa de resolver.

Use sempre o endereço `friv.com.localhost`, não `127.0.0.1`: vários SWFs do Friv são amarrados ao domínio e exibem **"The game is sitelocked"** quando a página não está em um host com `friv.com` no nome. O app Android usa `www.friv.com` como origem pelo mesmo motivo.

## ✅ Verificação do catálogo

```bash
npm run verify                                  # confere arquivos, maiúsculas/minúsculas e cabeçalho SWF
npm run verify -- --http http://127.0.0.1:4180  # confere também o HTTP de cada jogo
```

O comando lista qualquer jogo cujo arquivo esteja ausente, vazio, com nome fora do padrão ou inacessível pela URL.

## 📦 Biblioteca de jogos

O código-fonte, o catálogo e as miniaturas estão disponíveis neste repositório. Os arquivos dos jogos (aproximadamente 1,6 GB) são distribuídos separadamente.

- Baixe todos os jogos pela release [**games-1.0**](https://github.com/sleep10dev/Friv-Recomp/releases/tag/games-1.0).
- Ou baixe os arquivos necessários do servidor original usando o sistema de download do projeto.

Os jogos também podem ser baixados automaticamente na primeira vez que são abertos e armazenados em cache para utilização posterior offline.

## ⬇️ Baixar pronto para usar

Cada plataforma possui sua própria release:

- **PC / Windows** — [**pc-1.0**](https://github.com/sleep10dev/Friv-Recomp/releases/tag/pc-1.0)

  `FrivClassicReborn-win-x64.zip` (420 MB). Versão portátil: extraia e execute `Friv Classic Reborn.exe`.

  Para jogar todos os 341 jogos offline, extraia também o pacote `games-1.0` dentro de `resources\web\`.

- **Android** — [**apps-1.0**](https://github.com/sleep10dev/Friv-Recomp/releases/tag/apps-1.0)

  `FrivClassicReborn.apk` (337 MB). Roda do Android 6.0 (API 23) ao Android 16 (API 36), com controle na tela para os jogos de teclado. Inclui 80 jogos offline desde a instalação — inclusive todos os que não existem mais no servidor original; os demais são baixados e armazenados em cache conforme você joga.

- **Linux (x64)** — [**linux-1.0**](https://github.com/sleep10dev/Friv-Recomp/releases/tag/linux-1.0)

  AppImage `FrivClassicReborn-1.0.0-x86_64.AppImage` (184 MB): `chmod +x` e execute.

  Debian/Ubuntu `.deb` `friv-classic-reborn_1.0.0_amd64.deb` (192 MB): `sudo apt install ./friv-classic-reborn_1.0.0_amd64.deb` (cria o atalho no menu de aplicativos).

  Portátil `FrivClassicReborn-1.0.0-linux-x64.tar.gz` (201 MB): extraia e rode `./friv-classic-reborn`.

## 📜 Créditos e agradecimentos

Este projeto possui finalidade de preservação histórica e recriação da experiência original do Friv.

Agradecimentos ao **[Friv Classic](https://www.frivclassic.com/)** pela inspiração e referência para este projeto.

Os jogos, personagens, nomes, descrições e miniaturas pertencem aos seus respectivos autores e detentores de direitos.

Este repositório disponibiliza o código-fonte, o catálogo e as miniaturas. Os arquivos dos jogos são obtidos separadamente.

O Ruffle é distribuído sob as licenças MIT e Apache 2.0.

---

**Friv Classic Reborn — revivendo a nostalgia dos jogos de navegador.**

---

# 🇺🇸 Friv Classic Reborn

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
- Browser, Windows, Linux and Android compatibility.

## 💻 Platforms

- **Web:** play directly in your browser.
- **Windows:** Electron-based desktop application.
- **Linux:** support in development.
- **Android:** APK application.
- **Linux:** AppImage, `.deb` package (Debian/Ubuntu) and portable `.tar.gz`.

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

## 📦 Game Library

The source code, catalog and thumbnails are available in this repository. The game files (approximately 1.6 GB) are distributed separately.

- Download the complete collection from the [**games-1.0**](https://github.com/sleep10dev/Friv-Recomp/releases/tag/games-1.0) release.
- Alternatively, missing files can be downloaded automatically from the original server.

Games can also be downloaded automatically the first time they are opened and cached for later offline use.

## ⬇️ Ready-to-Run Downloads

Each platform has its own release:

- **PC / Windows** — [**pc-1.0**](https://github.com/sleep10dev/Friv-Recomp/releases/tag/pc-1.0)

  `FrivClassicReborn-win-x64.zip` (420 MB). Portable version: extract and run `Friv Classic Reborn.exe`.

  For full offline access to all 341 games, also extract the `games-1.0` package into `resources\web\`.

- **Android** — [**apps-1.0**](https://github.com/sleep10dev/Friv-Recomp/releases/tag/apps-1.0)

  `FrivClassicReborn.apk` (337 MB). Includes 80 games available offline from the start, including every title that no longer exists on the original server; the remaining games are downloaded and cached as you play.

- **Linux (x64)** — [**linux-1.0**](https://github.com/sleep10dev/Friv-Recomp/releases/tag/linux-1.0)

  AppImage `FrivClassicReborn-1.0.0-x86_64.AppImage` (184 MB): `chmod +x` and run it.

  Debian/Ubuntu `.deb` `friv-classic-reborn_1.0.0_amd64.deb` (192 MB): `sudo apt install ./friv-classic-reborn_1.0.0_amd64.deb` (adds an application menu entry).

  Portable `FrivClassicReborn-1.0.0-linux-x64.tar.gz` (201 MB): extract and run `./friv-classic-reborn`.

## 📜 Credits and Acknowledgements

This project is intended for historical preservation and recreation of the original Friv experience.

Special thanks to **[Friv Classic](https://www.frivclassic.com/)** for the inspiration and reference behind this project.

Games, characters, names, descriptions and thumbnails belong to their respective creators and rights holders.

This repository provides the source code, catalog and thumbnails. Game files are obtained separately.

Ruffle is distributed under the MIT and Apache 2.0 licenses.

---

**Friv Classic Reborn — bringing back the nostalgia of browser gaming.**
