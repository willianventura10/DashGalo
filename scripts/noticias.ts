// Coleta as últimas manchetes do Atlético e grava noticias.json (publicado na branch "noticias").
import { writeFile } from 'node:fs/promises';
import { ehDoGalo, lerItatiaia, lerRss, selecionar } from '../src/parser/noticias';
import type { ArquivoNoticias, Noticia } from '../src/tipos';

const FONTES: { nome: string; url: string; ler: (corpo: string) => Noticia[] }[] = [
  { nome: 'FalaGalo', url: 'https://falagalo.com.br/feed/', ler: (x) => lerRss(x, 'FalaGalo', 'falagalo.com.br') },
  { nome: 'ge', url: 'https://ge.globo.com/rss/ge/futebol/times/atletico-mg/', ler: (x) => lerRss(x, 'ge', 'ge.globo.com').filter(ehDoGalo) },
  { nome: 'Itatiaia', url: 'https://www.itatiaia.com.br/esportes/futebol/futebol-nacional/futebol-mineiro/atletico/', ler: lerItatiaia },
];

const todas: Noticia[] = [];
for (const f of FONTES) {
  // Uma fonte fora do ar não derruba as outras.
  try {
    const r = await fetch(f.url, {
      headers: { 'User-Agent': 'DashGalo (github.com/willianventura10/DashGalo)' },
      signal: AbortSignal.timeout(20_000),
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const lidas = f.ler(await r.text());
    if (!lidas.length) throw new Error('nenhuma manchete reconhecida (o formato mudou?)');
    console.log(`${f.nome}: ${lidas.length}`);
    todas.push(...lidas);
  } catch (e) {
    console.log(`::warning::${f.nome}: ${e instanceof Error ? e.message : e}`);
  }
}
const agora = new Date();
const noticias = selecionar(todas, agora);
if (!noticias.length) throw new Error('Nenhuma notícia coletada; mantém o arquivo anterior.');
const saida: ArquivoNoticias = { coletadoEm: agora.toISOString(), noticias };
await writeFile('noticias.json', JSON.stringify(saida, null, 1));
for (const n of noticias) console.log(`${n.data} | ${n.veiculo} | ${n.titulo}`);
