#!/usr/bin/env node
// Verifica o catálogo (web/data/games.js) contra os arquivos em web/games.
// Uso: node tools/verify-games.mjs [--http http://127.0.0.1:4180]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WEB = path.join(ROOT, 'web');
const httpIdx = process.argv.indexOf('--http');
const baseUrl = httpIdx > -1 ? process.argv[httpIdx + 1].replace(/\/$/, '') + '/' : null;

global.window = {};
(0, eval)(fs.readFileSync(path.join(WEB, 'data', 'games.js'), 'utf8'));
const GAMES = global.window.FRIV_GAMES || [];

const problems = [];
const seen = new Set();

function exactPath(rel) {
  const parts = rel.split('/').filter(p => p && p !== '.');
  let dir = path.join(WEB, 'games');
  for (let i = 0; i < parts.length; i++) {
    const isLast = i === parts.length - 1;
    let entries;
    try { entries = fs.readdirSync(dir); } catch { return { ok: false, reason: 'diretório ausente: ' + dir }; }
    const match = entries.find(e => e === parts[i]) || entries.find(e => e.toLowerCase() === parts[i].toLowerCase());
    if (!match) return { ok: false, reason: 'arquivo ausente: ' + rel };
    if (match !== parts[i]) return { ok: false, reason: 'maiúsculas/minúsculas divergentes: catálogo "' + parts[i] + '", disco "' + match + '"' };
    dir = path.join(dir, match);
  }
  return { ok: true, file: dir };
}

function checkSwf(file) {
  const buf = fs.readFileSync(file);
  if (buf.length < 8) return 'arquivo truncado (' + buf.length + ' bytes)';
  const sig = buf.toString('latin1', 0, 3);
  if (sig !== 'FWS' && sig !== 'CWS' && sig !== 'ZWS') return 'cabeçalho SWF inválido (' + JSON.stringify(buf.toString('latin1', 0, 8)) + ')';
  const declared = buf.readUInt32LE(4);
  if (sig === 'FWS' && declared !== buf.length) return 'FWS com tamanho divergente: ' + buf.length + ' vs declarado ' + declared;
  if (declared < 20) return 'cabeçalho SWF indica tamanho impossível: ' + declared;
  return null;
}

for (const g of GAMES) {
  if (seen.has(g.id)) problems.push(g.id + ': id duplicado no catálogo');
  seen.add(g.id);
  if (!g.file || !/^[a-z0-9._/-]+$/i.test(g.file)) {
    problems.push(g.id + ': caminho inválido no catálogo (' + g.file + ')');
    continue;
  }
  if (/^([a-z]:|\\\\|\/)/i.test(g.file) || g.file.includes('..')) {
    problems.push(g.id + ': caminho absoluto ou fora da pasta de jogos (' + g.file + ')');
    continue;
  }
  const found = exactPath(g.file);
  if (!found.ok) { problems.push(g.id + ': ' + found.reason); continue; }
  const stat = fs.statSync(found.file);
  if (stat.size === 0) { problems.push(g.id + ': arquivo vazio (' + g.file + ')'); continue; }
  if (g.kind === 'flash') {
    if (!/\.swf$/i.test(g.file)) problems.push(g.id + ': tipo flash com extensão diferente de .swf (' + g.file + ')');
    const bad = checkSwf(found.file);
    if (bad) problems.push(g.id + ': ' + bad);
  } else if (g.kind === 'html') {
    if (!/\.html?$/i.test(g.file)) problems.push(g.id + ': tipo html sem arquivo .html (' + g.file + ')');
  } else {
    problems.push(g.id + ': tipo desconhecido "' + g.kind + '"');
  }
}

if (baseUrl) {
  let checked = 0;
  const queue = GAMES.slice();
  const worker = async () => {
    while (queue.length) {
      const g = queue.shift();
      const u = baseUrl + 'games/' + g.file.split('/').map(encodeURIComponent).join('/');
      try {
        const r = await fetch(u, { method: 'HEAD' });
        checked++;
        if (!r.ok) problems.push(g.id + ': HTTP ' + r.status + ' em ' + u);
      } catch (e) {
        problems.push(g.id + ': falha de rede em ' + u + ' (' + e.message + ')');
      }
    }
  };
  await Promise.all(Array.from({ length: 8 }, worker));
  console.log('Verificação HTTP: ' + checked + ' URLs testadas em ' + baseUrl);
}

const flash = GAMES.filter(g => g.kind === 'flash').length;
const html = GAMES.filter(g => g.kind === 'html').length;
console.log('Catálogo: ' + GAMES.length + ' jogos (' + flash + ' Flash, ' + html + ' HTML5)');
console.log('Problemas: ' + problems.length);
problems.forEach(p => console.log(' - ' + p));
process.exit(problems.length ? 1 : 0);
