import type { Metadata, Viewport } from "next";
import "@fontsource/caveat/500.css";
import "@fontsource/caveat/700.css";
import "@fontsource-variable/nunito/wght.css";
import "@fontsource/zcool-kuaile/400.css";
import "lxgw-wenkai-screen-web/lxgwwenkaigbscreen/result.css";
import "./globals.css";
import "./album.css";
import "./world.css";
import "./photo-effects.css";
import "./polish.css";
import "./calendar.css";
import "./keepsakes.css";
import "./house-entry.css";

export const metadata: Metadata = {
  title: "我们的折纸小屋 · Unfold",
  description: "把有你的日子，一页一页收藏。本地保存的手绘立体情侣相册。",
};

export const viewport: Viewport = {
  themeColor: "#ecebe7",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
