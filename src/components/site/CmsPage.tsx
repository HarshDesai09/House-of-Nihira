import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";

export interface CmsPageData {
  title: string;
  body: string;
  seoTitle?: string;
  seoDescription?: string;
}

/** Render plain-text content: blank line = new paragraph, leading # / ## = heading. */
export function renderBody(body: string): ReactNode {
  const blocks = body.replace(/\r\n/g, "\n").split(/\n{2,}/);
  return blocks.map((block, i) => {
    const trimmed = block.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith("## ")) {
      return (
        <h2 key={i} className="font-display text-2xl mt-10 mb-3">
          {trimmed.slice(3)}
        </h2>
      );
    }
    if (trimmed.startsWith("# ")) {
      return (
        <h2 key={i} className="font-display text-3xl mt-10 mb-3">
          {trimmed.slice(2)}
        </h2>
      );
    }
    return (
      <p key={i} className="mt-5 text-muted-foreground leading-relaxed whitespace-pre-line">
        {trimmed}
      </p>
    );
  });
}

export function CmsPage({ page }: { page: CmsPageData }) {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />
      <article className="pt-28 lg:pt-32 pb-24">
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <p className="eyebrow">House of Nihira</p>
          <h1 className="mt-4 font-display text-4xl lg:text-5xl leading-[1.05]">{page.title}</h1>
          <div className="mt-8">{renderBody(page.body)}</div>
        </div>
      </article>
      <Footer />
    </main>
  );
}
