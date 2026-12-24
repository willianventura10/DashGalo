// Manchetes do Atlético: leitura das fontes e seleção das que aparecem no dashboard.
import type { Noticia } from '../tipos';
import { normalizar } from './ficha';

const ENTIDADES: Record<string, string> = {
  amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”',
};

function limpar(s: string): string {
  return s
    .replace(/<!\[CDATA\[|\]\]>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (tudo, n) => ENTIDADES[n] ?? tudo)
    .replace(/\s+/g, ' ')
    .trim();
}

/** Monta a notícia só se título, data e link (https, no domínio do veículo) forem válidos. */
function montar(titulo: string, url: string, data: string, veiculo: string, dominio: string): Noticia[] {
  const t = limpar(titulo);
  const u = limpar(url);
  const d = new Date(data);
  if (!t || !u.startsWith(`https://${dominio}/`) || Number.isNaN(d.getTime())) return [];
  return [{ titulo: t, url: u, veiculo, data: d.toISOString() }];
}

/** Feed RSS 2.0 (FalaGalo e ge). */
export function lerRss(xml: string, veiculo: string, dominio: string): Noticia[] {
  const campo = (item: string, tag: string) => item.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1] ?? '';
  return (xml.match(/<item[\s>][\s\S]*?<\/item>/g) ?? []).flatMap((i) =>
    montar(campo(i, 'title'), campo(i, 'link'), campo(i, 'pubDate').trim(), veiculo, dominio),
  );
}

/**
 * O feed do ge para o Atlético traz também matérias que só citam o clube (ex-jogadores, tabelas, outros times).
 * Fica o que está na seção do Atlético ou cita o clube no título.
 */
export const ehDoGalo = (n: Noticia) => n.url.includes('/times/atletico-mg/') || /\b(atletico-mg|galo)\b/.test(normalizar(n.titulo));

/** A Itatiaia não tem feed: lê a lista "Últimas Notícias" da página do Atlético. O horário vem em hora de Brasília. */
export function lerItatiaia(html: string): Noticia[] {
  return html.split('role="listitem"').slice(1).flatMap((bloco) => {
    const m = bloco.match(/<a href="([^"]+)"[^>]*>\s*<h3[^>]*>([\s\S]*?)<\/h3>/);
    const hora = bloco.match(/<time dateTime="(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2})"/i);
    return m && hora ? montar(m[2], m[1], `${hora[1]}T${hora[2]}-03:00`, 'Itatiaia', 'www.itatiaia.com.br') : [];
  });
}

const COMUNS = new Set(['atletico', 'galo', 'para', 'sobre', 'apos', 'veja', 'com']);
const palavras = (titulo: string) => new Set(normalizar(titulo).split(/[^a-z0-9]+/).filter((p) => p.length > 3 && !COMUNS.has(p)));

/** Mesma notícia em veículos diferentes: 3 ou mais palavras em comum, cobrindo 60% do título mais curto. */
export function mesmaNoticia(a: string, b: string): boolean {
  const pa = palavras(a);
  const pb = palavras(b);
  const comuns = [...pa].filter((p) => pb.has(p)).length;
  return comuns >= 3 && comuns / Math.min(pa.size, pb.size) >= 0.6;
}

const DIA = 86_400_000;

/** Mais recentes primeiro, sem repetição, até 3 por veículo e nada com mais de 7 dias. */
export function selecionar(todas: Noticia[], agora: Date, total = 9, porVeiculo = 3): Noticia[] {
  const saida: Noticia[] = [];
  for (const n of [...todas].sort((a, b) => b.data.localeCompare(a.data))) {
    if (saida.length === total) break;
    const idade = agora.getTime() - new Date(n.data).getTime();
    if (idade > 7 * DIA || idade < -DIA) continue;
    if (saida.filter((s) => s.veiculo === n.veiculo).length >= porVeiculo) continue;
    if (saida.some((s) => s.url === n.url || mesmaNoticia(s.titulo, n.titulo))) continue;
    saida.push(n);
  }
  return saida;
}
