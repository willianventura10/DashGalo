const r = await fetch('https://ge.globo.com/rss/ge/futebol/times/atletico-mg/', { headers: { 'User-Agent': 'DashGalo (github.com/willianventura10/DashGalo)' } });
const x = await r.text();
const c = (i, t) => (i.match(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`))?.[1] ?? '').replace(/<!\[CDATA\[|\]\]>/g, '').trim();
const itens = x.match(/<item[\s>][\s\S]*?<\/item>/g) ?? [];
const g = { 'secao+titulo': [], 'so secao': [], 'so titulo': [], 'nenhum': [] };
for (const i of itens) {
  const url = c(i, 'link'), t = c(i, 'title');
  const s = url.includes('/times/atletico-mg/'), n = /atl[ée]tico|\bgalo\b/i.test(t);
  g[s && n ? 'secao+titulo' : s ? 'so secao' : n ? 'so titulo' : 'nenhum'].push(`${c(i, 'pubDate').slice(5, 16)} | ${t} | ${new URL(url).pathname.split('/').slice(1, 5).join('/')} | descricao cita: ${/atl[ée]tico-mg|\bgalo\b/i.test(c(i, 'description'))}`);
}
console.log('ITENS', itens.length);
for (const [k, l] of Object.entries(g)) { console.log(`\n## ${k}: ${l.length}`); if (k !== 'secao+titulo') l.forEach((y) => console.log(y)); }
const v = itens.find((i) => /Vald[ií]via/.test(i)); console.log('\nVALDIVIA\n', v?.slice(0, 2500));
