import { useEffect, useState } from 'react';
import { fHaQuanto } from '../formato';
import type { ArquivoNoticias } from '../tipos';

// Lido da branch "noticias", atualizada pelo workflow a cada 3 horas sem republicar o site.
const URL_NOTICIAS = 'https://raw.githubusercontent.com/willianventura10/DashGalo/noticias/noticias.json';
const VALIDADE_MS = 48 * 3_600_000;
const INICIAIS = 5;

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
  const visiveis = todas ? dados.noticias : dados.noticias.slice(0, INICIAIS);
  const restantes = dados.noticias.length - visiveis.length;
  return (
    <section className="cartao" aria-label="Últimas notícias">
      <div className="cartao-topo">
        <h3>Últimas notícias</h3>
        <p className="mudo peq">Atualizado {fHaQuanto(dados.coletadoEm)}</p>
      </div>
      <ul className="noticias">
        {visiveis.map((n) => (
          <li key={n.url}>
            <a href={n.url} target="_blank" rel="noopener noreferrer">{n.titulo}</a>
            <span className="mudo peq">
              {n.veiculo}, <time dateTime={n.data}>{fHaQuanto(n.data)}</time>
            </span>
          </li>
        ))}
      </ul>
      {restantes > 0 && (
        <button className="botao-texto peq" style={{ marginTop: 8 }} onClick={() => setTodas(true)}>
          Mostrar mais {restantes}
        </button>
      )}
    </section>
  );
}
