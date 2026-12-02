"use client";

import { useEffect, useRef, useState } from "react";
import { hasRoseSeal, type Memory } from "@/lib/album";
import { ParticleScroll } from "./leibox/ParticleScroll";
import { BlobImage, HeartSelection } from "./WorldEffects";
import CrumpledLetter from "./CrumpledLetter";
import RoseSeal from "./RoseSeal";

export default function LetterReader({ memory }: { memory: Memory }) {
  const [open, setOpen] = useState(false);
  const sealed = hasRoseSeal(memory);
  const reader = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open) {
      const letter = reader.current?.querySelector<HTMLElement>(".unfolded-letter");
      letter?.focus({ preventScroll: true });
      letter?.scrollIntoView({ block: "start", behavior: "instant" });
    } else if (wasOpen.current) {
      reader.current?.focus({ preventScroll: true });
      reader.current?.scrollIntoView({ block: "center", behavior: "instant" });
    }
    wasOpen.current = open;
  }, [open]);

  return <div ref={reader} tabIndex={-1} aria-label="手写信阅读区" className={`letter-reader ${open ? "letter-is-open" : ""}`}>
    {sealed && !open
      ? <RoseSeal memory={memory} onRead={() => setOpen(true)} />
      : <CrumpledLetter memory={memory} open={open} onToggle={() => setOpen(value => !value)} />}
    {open && <>
      <ParticleScroll className="letter-scroll" point={.85} band={.2} density={.65} spread={.6}>
        <article className="unfolded-letter" tabIndex={0} aria-label={`${memory.title} · 信件正文`}><span className="letter-greeting">亲爱的{memory.recipient || "你"}：</span><HeartSelection><p>{memory.story}</p></HeartSelection>{memory.photos.map((photo, i) => <BlobImage key={photo.id} photo={photo} alt={`信的附件 ${i + 1}`} className="letter-attachment"/>)}<footer><span>一直在你身边的 {memory.author}</span><time>{memory.date.replaceAll("-", ".")}</time><span aria-hidden="true">♡</span></footer></article>
      </ParticleScroll><button className="album-text-button" onClick={() => setOpen(false)}>把信轻轻折好</button>
    </>}
  </div>;
}
