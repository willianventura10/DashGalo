import { useEffect, useState } from 'react';
import { fHaQuanto } from '../formato';
import type { ArquivoNoticias } from '../tipos';

// Lido da branch "noticias", atualizada pelo workflow a cada 3 horas sem republicar o site.
const URL_NOTICIAS = 'https://raw.githubusercontent.com/willianventura10/DashGalo/noticias/noticias.json';
const VALIDADE_MS = 48 * 3_600_000;
const VEICULOS = ['ge', 'Itatiaia', 'FalaGalo']; // ordem de exibição
const INICIAIS = 2; // por veículo

/** Últimas manchetes. Some por inteiro se a coleta falhar ou estiver parada há mais de 48 horas. */
export function Noticias() {
  const [dados, setDados] = useState<ArquivoNoticias | null>(null);
  const [todas, setTodas] = useState(false);
  useEffect(() => {
    fetch(URL_NOTICIAS)
      .then((r) => (r.ok ? r.json() : null))
      .then(setDados)
      .catch(() => setDados(null));
  }, []);
  if (!dados?.noticias?.length || Date.now() - Date.parse(dados.coletadoEm) > VALIDADE_MS) return null;
  const grupos = VEICULOS.map((veiculo) => ({ veiculo, itens: dados.noticias.filter((n) => n.veiculo === veiculo) })).filter((g) => g.itens.length);
  const restantes = todas ? 0 : grupos.reduce((s, g) => s + Math.max(0, g.itens.length - INICIAIS), 0);
  return (
    <section className="cartao" aria-label="Últimas notícias">
      <div className="cartao-topo">
        <h3>Últimas notícias</h3>
        <p className="mudo peq">Atualizado {fHaQuanto(dados.coletadoEm)}</p>
      </div>
      <div className="noticias">
        {grupos.map((g) => (
          <div key={g.veiculo}>
            <h4>{g.veiculo}</h4>
            <ul>
              {(todas ? g.itens : g.itens.slice(0, INICIAIS)).map((n) => (
                <li key={n.url}>
                  <a href={n.url} target="_blank" rel="noopener noreferrer">{n.titulo}</a>
                  <time className="mudo peq" dateTime={n.data}>{fHaQuanto(n.data)}</time>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {restantes > 0 && (
        <button className="botao-texto peq" style={{ marginTop: 8 }} onClick={() => setTodas(true)}>
          Mostrar mais {restantes}
        </button>
      )}
    </section>
  );
}
