import { useEffect, useState } from 'react';
import { readBookmarks, writeBookmarks, type Bookmark } from './BookmarkButton';

/**
 * Personal Knowledge Collections — local-first bookmarks, notes and mastery
 * marks in localStorage, with JSON export/import. No server, no accounts.
 */
export default function Collections() {
  const [items, setItems] = useState<Bookmark[]>([]);
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const refresh = () => {
    setItems(readBookmarks());
    setReady(true);
  };

  useEffect(() => {
    refresh();
    document.addEventListener('dsa:collections-changed', refresh);
    return () => document.removeEventListener('dsa:collections-changed', refresh);
  }, []);

  const update = (list: Bookmark[]) => {
    writeBookmarks(list);
    setItems([...list]);
  };

  const setField = (route: string, patch: Partial<Bookmark>) => {
    update(items.map((b) => (b.route === route ? { ...b, ...patch } : b)));
  };

  const remove = (route: string) => update(items.filter((b) => b.route !== route));

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'dsa-universe-collections.json';
    a.click();
    URL.revokeObjectURL(a.href);
    setMsg(`Exported ${items.length} record(s).`);
  };

  const importJson = (file: File) => {
    file.text().then((text) => {
      try {
        const parsed = JSON.parse(text) as Bookmark[];
        if (!Array.isArray(parsed)) throw new Error('not an array');
        const routes = new Set(items.map((b) => b.route));
        const merged = [...items, ...parsed.filter((b) => b && b.route && !routes.has(b.route))];
        update(merged);
        setMsg(`Imported ${merged.length - items.length} new record(s).`);
      } catch {
        setMsg('Import failed: not a valid collections JSON file.');
      }
    });
  };

  return (
    <div>
      <div className="btn-row" style={{ marginBottom: '1rem' }}>
        <button type="button" className="btn" onClick={exportJson} disabled={!items.length}>
          ⬇ Export JSON
        </button>
        <label className="btn" style={{ cursor: 'pointer' }}>
          ⬆ Import JSON
          <input
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])}
            aria-label="Import collections JSON"
          />
        </label>
        {msg && <span role="status" className="badge ok">{msg}</span>}
        <span className="meta" style={{ marginLeft: 'auto', color: 'var(--ink-secondary)' }}>
          {items.length} saved · stored only in this browser
        </span>
      </div>

      {!ready && <p className="meta">Loading collections…</p>}

      {ready && items.length === 0 && (
        <div className="callout">
          <p className="meta" style={{ margin: 0 }}>
            Nothing saved yet — hit <strong>☆ Save</strong> on any topic, algorithm or problem
            page. Bookmarks, notes and mastery marks live in your browser (localStorage) and can
            be exported as JSON at any time.
          </p>
        </div>
      )}

      <div className="card-grid">
        {items.map((b) => (
          <div className="card" key={b.route}>
            <span className="meta">{b.kind} · saved {b.savedAt.slice(0, 10)}</span>
            <h3 style={{ fontSize: '1rem' }}>
              <a href={b.route} style={{ color: 'inherit', textDecoration: 'none' }}>{b.title}</a>
            </h3>
            <div className="filters" style={{ margin: '0.5rem 0' }} role="group" aria-label={`Mastery for ${b.title}`}>
              {(['learning', 'solid', 'teach-it'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  className="chip"
                  aria-pressed={b.mastery === m}
                  onClick={() => setField(b.route, { mastery: b.mastery === m ? undefined : m })}
                >
                  {m === 'learning' ? '📖 learning' : m === 'solid' ? '✅ solid' : '🎓 teach it'}
                </button>
              ))}
            </div>
            <label className="meta" style={{ display: 'block', color: 'var(--ink-secondary)' }}>
              Note
              <textarea
                className="note-area"
                value={b.note ?? ''}
                placeholder="Why did you save this? What clicked?"
                onChange={(e) => setField(b.route, { note: e.target.value })}
                aria-label={`Note for ${b.title}`}
              />
            </label>
            <div className="btn-row" style={{ marginTop: '0.5rem' }}>
              <button type="button" className="chip" onClick={() => remove(b.route)}>Remove</button>
              <a className="chip" href={b.route}>Open →</a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
