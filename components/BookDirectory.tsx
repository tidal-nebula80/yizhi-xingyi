"use client";

import { useState } from "react";
import { ALBUM_ROOMS, hasRoseSeal, type Memory } from "@/lib/album";
import { editions, type DatePage } from "@/lib/dateEditions";
import type { SlipText } from "@/lib/world";
import { AlbumDialog, LocalImage } from "./Album";

type Props = {
  pages: DatePage[];
  memories: Memory[];
  slips?: Record<string, SlipText>;
  current: number;
  turn: (index: number) => void;
  close: () => void;
};

const normalize = (value: string) => value.normalize("NFKC").toLowerCase();

export default function BookDirectory({ pages, memories, slips, current, turn, close }: Props) {
  const [query, setQuery] = useState("");
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  const entries = [
    ...ALBUM_ROOMS.map(room => {
      const records = memories.filter(memory => memory.room === room.id && !memory.deletedAt);
      return {
        id: room.id, name: room.name, title: room.theme,
        notes: records.map(m => hasRoseSeal(m) ? "玫瑰封印 · 待拆" : [m.title, m.story].filter(Boolean).join(" · ")),
        photo: records.find(m => !hasRoseSeal(m) && m.photos.length)?.photos[0],
      };
    }),
    ...pages.map(page => ({
      id: page.id, name: editions[page.kind].name, title: editions[page.kind].theme,
      notes: page.note ? [page.note] : [], photo: page.photos?.[0],
    })),
  ];
  const rows = entries.flatMap((entry, index) => {
    const slip = slips?.[entry.id];
    const name = slip?.name || entry.name;
    const search = normalize([name, entry.name, entry.title, slip?.title, slip?.subtitle, ...entry.notes].join(" "));
    if (!terms.every(term => search.includes(term))) return [];
    const note = entry.notes.find(line => terms.some(term => normalize(line).includes(term))) || entry.notes[0];
    return [{ ...entry, name, index, summary: note || slip?.title || entry.title }];
  });

  return <AlbumDialog title="回忆目录" eyebrow="" wide={false} onClose={close}>
    <div className="book-directory">
      <input type="search" aria-label="搜索书页" placeholder="搜场景名、纸签或留言" value={query} onChange={event => setQuery(event.target.value)} />
      <small role="status">{terms.length ? `找到 ${rows.length} 页` : `共 ${entries.length} 页`}</small>
      <ol>{rows.map(row => <li key={row.id}>
        <button type="button" data-sound="manual" aria-current={row.index === current ? "page" : undefined} onClick={() => turn(row.index)}>
          <span className="directory-number">{String(row.index + 1).padStart(2, "0")}</span>
          <span className="directory-copy"><strong>{row.name}</strong><span>{row.summary}</span></span>
          {row.photo && <LocalImage photo={row.photo} alt="" className="directory-photo" />}
        </button>
      </li>)}</ol>
      {!rows.length && <p>没有找到匹配的书页。</p>}
    </div>
  </AlbumDialog>;
}
