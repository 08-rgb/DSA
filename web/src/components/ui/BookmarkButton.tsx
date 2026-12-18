import { useEffect, useState } from 'react';

export interface Bookmark {
  route: string;
  title: string;
  kind: string;
  savedAt: string;
  note?: string;
  mastery?: 'learning' | 'solid' | 'teach-it';
}

const KEY = 'dsa-collections-v1';

export function readBookmarks(): Bookmark[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Bookmark[];
  } catch {
    return [];
  }
}

export function writeBookmarks(list: Bookmark[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

/** Add/remove the current page from Personal Collections (localStorage). */
export default function BookmarkButton(props: { route: string; title: string; kind: string }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(readBookmarks().some((b) => b.route === props.route));
  }, [props.route]);

  const toggle = () => {
    const list = readBookmarks();
    const existing = list.findIndex((b) => b.route === props.route);
    if (existing >= 0) {
      list.splice(existing, 1);
      setSaved(false);
    } else {
      list.push({ ...props, savedAt: new Date().toISOString() });
      setSaved(true);
    }
    writeBookmarks(list);
    document.dispatchEvent(new CustomEvent('dsa:collections-changed'));
  };

  return (
    <button type="button" className="chip" aria-pressed={saved} onClick={toggle}>
      {saved ? '★ Saved' : '☆ Save'}
    </button>
  );
}
