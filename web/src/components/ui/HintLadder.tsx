import { useState } from 'react';

/**
 * Progressive hint ladder — reveals exactly one solution-approach tier per
 * click, never the full solution (interaction contract: Hint Request).
 */
export default function HintLadder({
  approaches,
  problemId,
}: {
  approaches: string[];
  problemId: string;
}) {
  const [revealed, setRevealed] = useState(0);
  const [confirming, setConfirming] = useState(false);

  if (!approaches?.length) {
    return <p className="meta" style={{ color: 'var(--ink-secondary)' }}>No ladder recorded for this problem.</p>;
  }

  const next = approaches[revealed];

  return (
    <div>
      <ol style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {approaches.map((a, i) => (
          <li key={a} style={{ margin: '0.45rem 0' }}>
            {i < revealed ? (
              <div
                className="callout ok"
                style={{ margin: 0, padding: '0.5rem 0.8rem' }}
                aria-label={`Hint tier ${i + 1} revealed`}
              >
                <strong style={{ fontSize: '0.8rem' }}>TIER {i + 1}</strong>
                <span className="meta" style={{ marginLeft: '0.6rem' }}>{a}</span>
              </div>
            ) : i === revealed ? (
              <div className="callout" style={{ margin: 0, padding: '0.5rem 0.8rem', opacity: 0.9 }}>
                <span className="meta">Tier {i + 1} locked — next reveal: <strong>{a.split('(')[0]!.trim()}</strong></span>
              </div>
            ) : (
              <div
                style={{
                  margin: '0.45rem 0', padding: '0.5rem 0.8rem',
                  border: '1px dashed var(--border-subtle)', borderRadius: 'var(--radius-card)',
                  color: 'var(--ink-secondary)', fontSize: '0.88rem', filter: 'blur(4px)', userSelect: 'none',
                }}
                aria-hidden="true"
              >
                {a}
              </div>
            )}
          </li>
        ))}
      </ol>

      <div className="btn-row" style={{ marginTop: '0.8rem' }}>
        {revealed < approaches.length && !confirming && (
          <button type="button" className="btn" onClick={() => setRevealed((r) => r + 1)}>
            💡 Reveal hint tier {revealed + 1}
          </button>
        )}
        {revealed < approaches.length - 0 && revealed > 0 && approaches.length > 2 && !confirming && (
          <button type="button" className="btn" onClick={() => setConfirming(true)}>
            Unlock full ladder…
          </button>
        )}
        {confirming && (
          <>
            <span className="meta" role="alert">Independent challenge: reveal ALL remaining tiers?</span>
            <button type="button" className="btn primary" onClick={() => { setRevealed(approaches.length); setConfirming(false); }}>
              Yes, show everything
            </button>
            <button type="button" className="btn" onClick={() => setConfirming(false)}>Keep working</button>
          </>
        )}
        {revealed >= approaches.length && (
          <a className="btn primary" href={`/problems/${problemId}/solutions`}>
            Compare all approaches →
          </a>
        )}
      </div>
    </div>
  );
}
