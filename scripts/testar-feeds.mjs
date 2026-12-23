const UA = 'DashGalo (github.com/willianventura10/DashGalo)';
const r = await fetch('https://www.itatiaia.com.br/futebol/atletico/', { headers: { 'User-Agent': UA } });
const h = await r.text();
console.log(r.status, r.url, h.length);
for (const m of h.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) console.log('LD', m[1].slice(0, 2500), '\n');
const next = h.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
console.log('NEXT_DATA', next ? next[1].length : 'nao', 'RSC', (h.match(/self\.__next_f/g) ?? []).length);
const i = h.search(/<article|<h2/);
console.log('ARTICLE', (h.match(/<article/g) ?? []).length, 'H2', (h.match(/<h2/g) ?? []).length, 'TIME', (h.match(/<time[^>]*>/g) ?? []).slice(0, 8));
console.log('TRECHO', h.slice(i, i + 3500));
const as = [...h.matchAll(/<a\b[^>]*href="([^"]*\/atletico\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => [m[1], m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140)]);
console.log('LINKS', as.length); as.slice(0, 40).forEach((a) => console.log(a.join(' | ')));
for (const k of ['datePublished', 'publishedAt', 'published_at', 'post_date', '"date"', 'date_gmt']) {
  const p = h.indexOf(k); console.log('CHAVE', k, p, p > 0 ? h.slice(Math.max(0, p - 700), p + 200) : '');
}
