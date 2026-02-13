import { useMemo, useRef, useState } from 'react';

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function splitLine(line) {
  // aceita CSV com , ou ; (bem comum no Brasil)
  // e ignora colunas extras
  return line.split(/[,;]/).map(s => s.trim());
}

export default function App() {
  const [cards, setCards] = useState([]);
  const [idx, setIdx] = useState(0);
  const [showBack, setShowBack] = useState(false);

  const fileInputRef = useRef(null);

  const current = useMemo(() => {
    if (!cards.length) return null;
    return cards[clamp(idx, 0, cards.length - 1)];
  }, [cards, idx]);

  async function onImportCSV(file) {
    const text = await file.text();

    const lines = text
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(l => l.length);

    if (!lines.length) {
      alert('Arquivo vazio.');
      return;
    }

    // Detecta e ignora cabeçalho se ele parecer texto tipo "kanji;hiragana;português"
    const first = splitLine(lines[0]).map(s => s.toLowerCase());
    const looksLikeHeader =
      first.includes('kanji') ||
      first.includes('hiragana') ||
      first.includes('portugu') ||
      first.includes('português') ||
      first.includes('pt') ||
      first.includes('japon') ||
      first.includes('jp');

    const dataLines = looksLikeHeader ? lines.slice(1) : lines;

    const list = dataLines.map((line) => {
      const cols = splitLine(line);

      // Seu formato: 3 colunas
      // 0 = kanji
      // 1 = hiragana
      // 2 = português
      const front = (cols[0] ?? '').trim();
      const reading = (cols[1] ?? '').trim();
      const back = (cols[2] ?? '').trim();

      return { front, reading, back };
    }).filter(c => c.front && c.back);

    if (!list.length) {
      alert('Não achei dados. Confirme se o arquivo tem 3 colunas: kanji;hiragana;português (ou com vírgula).');
      return;
    }

    setCards(list);
    setIdx(0);
    setShowBack(false);
  }

  return (
    <div style={{ maxWidth: 760, margin: '40px auto', padding: 16, fontFamily: 'system-ui' }}>
      <h1 style={{ margin: 0 }}>Flashcards</h1>
      <p style={{ marginTop: 8, opacity: 0.8 }}>
        Importa CSV com 3 colunas: <b>Kanji</b> / <b>Hiragana</b> / <b>Português</b> (separado por <b>;</b> ou <b>,</b>).
      </p>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginTop: 12 }}>
        <label style={{
          border: '1px solid #ccc',
          padding: '10px 12px',
          borderRadius: 10,
          cursor: 'pointer',
          userSelect: 'none'
        }}>
          Escolher CSV
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={e => {
              const f = e.target.files?.[0];
              if (f) onImportCSV(f);
              e.target.value = '';
            }}
            style={{ display: 'none' }}
          />
        </label>

        <span style={{ opacity: 0.75 }}>
          {cards.length ? `${idx + 1} / ${cards.length}` : 'Nenhum card carregado'}
        </span>
      </div>

      <hr style={{ margin: '16px 0' }} />

      {!current && (
        <div style={{ opacity: 0.85 }}>
          <p>1) Exporte sua planilha em CSV.</p>
          <p>2) Se tiver cabeçalho, tudo bem (ex.: Kanji;Hiragana;Português).</p>
          <p>3) Importe aqui.</p>
        </div>
      )}

      {current && (
        <>
          <div
            role="button"
            tabIndex={0}
            onClick={() => setShowBack(v => !v)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setShowBack(v => !v);
              }
            }}
            style={{
              border: '1px solid #ccc',
              borderRadius: 14,
              padding: 28,
              textAlign: 'center',
              cursor: 'pointer',
              userSelect: 'none',
              minHeight: 260,
              display: 'grid',
              placeItems: 'center'
            }}
            aria-label={showBack ? 'Verso. Clique para voltar.' : 'Frente. Clique para virar.'}
          >
            {!showBack ? (
              <div>
                <div style={{ fontSize: 48, fontWeight: 700 }}>
                  {current.front}
                </div>
                {current.reading && (
                  <div style={{ marginTop: 10, fontSize: 18, opacity: 0.8 }}>
                    {current.reading}
                  </div>
                )}
                <div style={{ marginTop: 14, fontSize: 14, opacity: 0.7 }}>
                  (clique para virar)
                </div>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: 28, fontWeight: 700 }}>
                  {current.back}
                </div>
                <div style={{ marginTop: 14, fontSize: 14, opacity: 0.7 }}>
                  (clique para voltar)
                </div>
              </div>
            )}
          </div>

          <div style={{ marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              onClick={() => { setShowBack(false); setIdx(i => clamp(i - 1, 0, cards.length - 1)); }}
              style={{ padding: '10px 12px', borderRadius: 10, cursor: 'pointer' }}
              disabled={idx === 0}
            >
              ← Anterior
            </button>

            <button
              onClick={() => { setShowBack(false); setIdx(i => clamp(i + 1, 0, cards.length - 1)); }}
              style={{ padding: '10px 12px', borderRadius: 10, cursor: 'pointer' }}
              disabled={idx === cards.length - 1}
            >
              Próximo →
            </button>

            <button
              onClick={() => setShowBack(v => !v)}
              style={{ padding: '10px 12px', borderRadius: 10, cursor: 'pointer' }}
            >
              Virar
            </button>
          </div>
        </>
      )}
    </div>
  );
}
