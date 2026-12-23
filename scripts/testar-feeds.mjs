// Temporário: verifica quais fontes de notícias têm feed aberto e o que ele traz.
const UA = 'DashGalo (github.com/willianventura10/DashGalo)';
const FEEDS = [
  'https://falagalo.com.br/feed/',
  'https://ge.globo.com/rss/ge/futebol/times/atletico-mg/',
  'https://ge.globo.com/rss/ge/futebol/times/atletico-mg/feed.xml',
  'https://ge.globo.com/rss/ge/mg/futebol/times/atletico-mg/',
  'https://ge.globo.com/rss/ge/',
  'https://pox.globo.com/rss/ge/futebol/times/atletico-mg/',
  'https://www.itatiaia.com.br/rss',
  'https://www.itatiaia.com.br/feed',
  'https://www.itatiaia.com.br/futebol/atletico/rss',
  'https://www.itatiaia.com.br/futebol/atletico/feed',
  'https://www.itatiaia.com.br/esportes/futebol/futebol-nacional/futebol-mineiro/atletico/feed/',
  'https://noataque.com.br/feed/',
  'https://noataque.com.br/futebol/atletico-mg/feed/',
  'https://atletico.com.br/feed/',
];
const PAGINAS = [
  'https://falagalo.com.br/',
  'https://ge.globo.com/futebol/times/atletico-mg/',
  'https://www.itatiaia.com.br/futebol/atletico/',
  'https://noataque.com.br/futebol/atletico-mg/',
  'https://atletico.com.br/',
];
const ROBOTS = ['https://falagalo.com.br', 'https://ge.globo.com', 'https://www.itatiaia.com.br', 'https://noataque.com.br', 'https://atletico.com.br'];

async function pegar(url) {
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) });
    return { status: r.status, tipo: r.headers.get('content-type') ?? '', final: r.url, corpo: await r.text() };
  } catch (e) {
    return { status: 0, tipo: String(e.cause?.code ?? e.name), final: url, corpo: '' };
  }
}
const campo = (x, t) => (x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`))?.[1] ?? '').replace(/<!\[CDATA\[|\]\]>/g, '').trim();

console.log('== FEEDS');
for (const u of FEEDS) {
  const r = await pegar(u);
  const itens = r.corpo.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/g) ?? [];
  console.log(`\n${r.status} ${r.tipo} itens=${itens.length} ${u}${r.final !== u ? ` -> ${r.final}` : ''}`);
  for (const i of itens.slice(0, 5)) {
    const cats = [...i.matchAll(/<category[^>]*>([\s\S]*?)<\/category>/g)].map((m) => m[1].replace(/<!\[CDATA\[|\]\]>/g, '')).slice(0, 4);
    console.log(`  ${campo(i, 'pubDate') || campo(i, 'updated')} | ${campo(i, 'title').slice(0, 90)} | ${campo(i, 'link').slice(0, 110)} | ${cats.join(',')}`);
  }
}
console.log('\n== FEEDS E SITEMAPS DECLARADOS');
for (const u of PAGINAS) {
  const r = await pegar(u);
  const links = [...r.corpo.matchAll(/<link[^>]+(?:rss|atom)\+xml[^>]*>/gi)].map((m) => m[0].slice(0, 220));
  console.log(`\n${r.status} ${u} tamanho=${r.corpo.length} json-ld=${(r.corpo.match(/application\/ld\+json/g) ?? []).length}`);
  links.forEach((l) => console.log('  ', l));
}
console.log('\n== ROBOTS');
for (const u of ROBOTS) {
  const r = await pegar(`${u}/robots.txt`);
  console.log(`\n--- ${r.status} ${u}\n${r.corpo.slice(0, 1500)}`);
}
