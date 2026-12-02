"use client";

import { useEffect, useRef, useState } from "react";
import type { AlbumPhoto } from "@/lib/album";

export interface PhotoImportBatch { id: string; files: File[]; result: Promise<AlbumPhoto[]> }

/** Original dissolve assembly, driven by completion of actual local compression. */
export default function PhotoImportFeedback({ batch, processing }: { batch: PhotoImportBatch; processing: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const target = host.current;
    if (!target) return;
    let disposed = false, destroy: (() => void) | undefined;
    setFailed(false);
    void batch.result.catch(() => { if (!disposed) setFailed(true); });
    const urls = batch.files.map(file => URL.createObjectURL(file));
    const wrapper = document.createElement("div"), root = wrapper.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = ":host{display:block;--dissolve-primary:#946873;--dissolve-foreground:#554c49;--dissolve-surface-2:#e9e0d9;--dissolve-muted:#99817a;font-family:system-ui}.dissolve-upload-cross{display:none!important}.dissolve-upload-row{scrollbar-width:thin;pointer-events:none}";
    const trayHost = document.createElement("div"); root.append(style, trayHost); target.append(wrapper);
    void import("./leibox/upload/UploadTrayEngine.js").then(({ createUploadTray }) => {
      if (disposed) return;
      const tray = createUploadTray(trayHost, { files: batch.files.map((file, i) => ({ id: `${batch.id}-${i}`, name: file.name, size: file.size, uri: urls[i] })), upload: async (_file, progress, signal) => { if (signal.aborted) return; await batch.result; if (!signal.aborted) progress(1); }, size: 68, gap: 5, haptics: false, locale: "zh" });
      destroy = () => tray.destroy();
    }).catch(() => { /* The real result and editor remain usable if the visual cannot load. */ });
    return () => { disposed = true; destroy?.(); wrapper.remove(); urls.forEach(url => URL.revokeObjectURL(url)); };
  }, [batch]);
  return <div className="photo-import-feedback"><div ref={host} aria-hidden="true" inert/><p role="status">{failed ? "这一批未添加，请检查照片后重试。" : processing ? `正在整理 ${batch.files.length} 张照片…` : "这一批照片已处理完毕"}<small>只在这台设备处理，尚未保存到回忆</small></p></div>;
}
