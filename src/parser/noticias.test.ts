import { describe, expect, it } from 'vitest';
import type { Noticia } from '../tipos';
import { ehDoGalo, lerItatiaia, lerRss, mesmaNoticia, selecionar } from './noticias';

const n = (titulo: string, veiculo: string, data: string): Noticia => ({ titulo, veiculo, data, url: `https://x/${titulo}` });
const agora = new Date('2026-12-23T13:00:00Z');

describe('leitura das fontes', () => {
  it('RSS: decodifica entidades e CDATA, converte a data e descarta item inválido', () => {
    const xml = `<rss><channel><title>FalaGalo</title>
      <item><title>Perfil da &#8216;Era Santoro&#8217;</title><link>https://falagalo.com.br/a/</link><pubDate>Tue, 22 Dec 2026 15:20:43 +0000</pubDate></item>
      <item><title><![CDATA[Galo & Massa]]></title><link>https://falagalo.com.br/b/</link><pubDate>Tue, 22 Dec 2026 12:00:00 -0300</pubDate></item>
      <item><title>Link estranho</title><link>javascript:alert(1)</link><pubDate>Tue, 22 Dec 2026 12:00:00 +0000</pubDate></item>
      <item><title>Sem data</title><link>https://falagalo.com.br/c/</link></item></channel></rss>`;
    expect(lerRss(xml, 'FalaGalo', 'falagalo.com.br')).toEqual([
      { titulo: 'Perfil da ‘Era Santoro’', url: 'https://falagalo.com.br/a/', veiculo: 'FalaGalo', data: '2026-12-22T15:20:43.000Z' },
      { titulo: 'Galo & Massa', url: 'https://falagalo.com.br/b/', veiculo: 'FalaGalo', data: '2026-12-22T15:00:00.000Z' },
    ]);
  });

  it('Itatiaia: título, link e hora de Brasília de cada item da lista', () => {
    const item = (slug: string, titulo: string, hora: string) =>
      `<div role="listitem"><figure><a href="https://www.itatiaia.com.br/atletico/" class="x"><span>Atlético</span></a>` +
      `<a href="https://www.itatiaia.com.br/atletico/${slug}/" class="post-link"><h3 class="text-lg">${titulo}</h3></a><span>Resumo</span>` +
      `<time dateTime="${hora}" class="t">Há 20 horas</time></figure></div>`;
    const html = `<h2>Últimas Notícias</h2><div role="list">${item('a', 'Primeira &#x27;semana cheia&#x27;', '2026-12-22 13:09:35')}${item('b', 'Outra', '2026-12-21 23:30:00')}</div>`;
    expect(lerItatiaia(html)).toEqual([
      { titulo: "Primeira 'semana cheia'", url: 'https://www.itatiaia.com.br/atletico/a/', veiculo: 'Itatiaia', data: '2026-12-22T16:09:35.000Z' },
      { titulo: 'Outra', url: 'https://www.itatiaia.com.br/atletico/b/', veiculo: 'Itatiaia', data: '2026-12-22T02:30:00.000Z' },
    ]);
  });
});

describe('seleção', () => {
  it('ge: fica a seção do Atlético ou título que cita o clube; sai ex-jogador e notícia geral', () => {
    const ge = (titulo: string, caminho: string) => ({ ...n(titulo, 'ge', '2026-12-24T00:00:00Z'), url: `https://ge.globo.com/${caminho}/noticia/x.ghtml` });
    expect(ehDoGalo(ge('Jovens goleiros comentam relação com Everson', 'futebol/times/atletico-mg'))).toBe(true);
    expect(ehDoGalo(ge('Cadu Santoro deixa o Bahia e será diretor executivo do Atlético-MG', 'mg/futebol'))).toBe(true);
    expect(ehDoGalo(ge('Ex-Inter, São Paulo e Vasco, Valdívia assina com novo clube da Coreia do Sul', 'mt/futebol'))).toBe(false);
    expect(ehDoGalo(ge('Flamengo, Athletico-PR e Palmeiras formaram mais atletas da Série A', 'gato-mestre'))).toBe(false);
  });

  it('reconhece a mesma notícia em veículos diferentes, sem juntar assuntos distintos', () => {
    expect(mesmaNoticia('Junior Santos negocia com o Juventude; veja detalhes', 'Atlético-MG negocia empréstimo de Júnior Santos ao Juventude')).toBe(true);
    expect(mesmaNoticia('Novo executivo do Atlético tem data para chegar a Belo Horizonte', 'Atlético: relembre negociações de próximo executivo com o Grupo City')).toBe(false);
  });

  it('ordena por data, limita por veículo e descarta antigas e repetidas', () => {
    const lista = [
      n('Assunto velho', 'FalaGalo', '2026-12-10T00:00:00Z'),
      n('Galo define zagueiro titular', 'ge', '2026-12-23T01:00:00Z'),
      n('Treino aberto reúne torcida', 'ge', '2026-12-23T02:00:00Z'),
      n('Base disputa Copinha', 'ge', '2026-12-23T03:00:00Z'),
      n('Quarta do mesmo portal', 'ge', '2026-12-23T00:30:00Z'),
      n('Ingressos começam a ser vendidos', 'Itatiaia', '2026-12-22T00:00:00Z'),
      n('Torcida: treino aberto reúne multidão', 'Itatiaia', '2026-12-22T23:00:00Z'),
    ];
    expect(selecionar(lista, agora).map((x) => x.titulo)).toEqual([
      'Base disputa Copinha',
      'Treino aberto reúne torcida',
      'Galo define zagueiro titular',
      'Ingressos começam a ser vendidos',
    ]);
  });
});
