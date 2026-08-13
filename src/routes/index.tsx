import { createFileRoute } from "@tanstack/react-router";
import { ClientOnly } from "@tanstack/react-router";
import { Suspense, lazy, useEffect, useState } from "react";
import { CORTES, WEEKS, type Corte, type Week } from "@/data/temario";

const AsciiLamp = lazy(() => import("@/components/AsciiLamp"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dibujo Técnico Digital — Temario del semestre" },
      {
        name: "description",
        content:
          "Temario de Dibujo Técnico Digital: 16 semanas, 3 cortes, del boceto a mano al modelo 3D impreso de una lámpara.",
      },
      { property: "og:title", content: "Dibujo Técnico Digital — Temario" },
      {
        property: "og:description",
        content:
          "16 semanas, 3 cortes: diseño 3D, modelado en Fusion, render y manual digital de producto.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const ACCENT: Record<Corte["accent"], string> = {
  c1: "var(--c1)",
  c2: "var(--c2)",
  c3: "var(--c3)",
};

type LinkItem = { label: string; url: string };

function storageKey(n: number) {
  return `dtd_links_week_${n}`;
}

function useLinks(n: number) {
  const [links, setLinks] = useState<LinkItem[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey(n));
      if (raw) setLinks(JSON.parse(raw));
    } catch {
      /* noop */
    }
  }, [n]);

  const persist = (next: LinkItem[]) => {
    setLinks(next);
    try {
      localStorage.setItem(storageKey(n), JSON.stringify(next));
    } catch {
      /* noop */
    }
  };

  return { links, persist };
}

function AsciiRule({ char = "·" }: { char?: string }) {
  return <div className="ascii-rule">{char.repeat(400)}</div>;
}

function WeekCard({ week, accent }: { week: Week; accent: string }) {
  const [open, setOpen] = useState(false);
  const { links, persist } = useLinks(week.n);
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^https:\/\/.+/.test(url.trim())) return;
    persist([...links, { label: label.trim() || url.trim(), url: url.trim() }]);
    setLabel("");
    setUrl("");
  };

  return (
    <article
      className="group border border-border bg-card/85 backdrop-blur-[3px] transition-colors hover:border-[var(--accent-c)]"
      style={{ ["--accent-c" as string]: accent, borderLeft: `2px solid ${accent}` }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4 p-5">
        <div className="flex min-w-0 flex-1 gap-4">
          <span
            className="pt-0.5 text-xs font-semibold tabular-nums"
            style={{ color: accent }}
          >
            [{String(week.n).padStart(2, "0")}]
          </span>
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold leading-snug text-foreground">
              {week.tema}
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
              <span className="text-faint">&gt; teoria: </span>
              {week.teoria}
            </p>
          </div>
        </div>
        {week.tag && (
          <span
            className="shrink-0 border px-2 py-1 text-[10px] uppercase tracking-widest"
            style={{ color: accent, borderColor: accent }}
          >
            {week.tag}
          </span>
        )}
      </div>

      <div className="px-5 pb-4">
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-faint transition-colors hover:text-muted-foreground"
        >
          <span style={{ color: accent }}>{open ? "[-]" : "[+]"}</span>
          recursos
          <span style={{ color: accent }}>({links.length})</span>
        </button>

        {open && (
          <div className="mt-3 border-t border-dashed border-border pt-3">
            {links.length === 0 && (
              <p className="mb-3 text-xs text-faint">// sin links guardados</p>
            )}
            <ul className="mb-3 flex flex-col gap-1.5">
              {links.map((l, i) => (
                <li
                  key={i}
                  className="flex items-center gap-2 bg-secondary/70 px-3 py-2 text-[13px]"
                >
                  <span className="text-faint">↳</span>
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 truncate text-foreground hover:underline"
                    style={{ textDecorationColor: accent }}
                  >
                    {l.label}
                  </a>
                  <button
                    aria-label="Eliminar link"
                    onClick={() => persist(links.filter((_, j) => j !== i))}
                    className="px-1 text-faint hover:text-destructive"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
            <form onSubmit={add} className="flex flex-wrap gap-2">
              <input
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="etiqueta"
                className="min-w-[120px] flex-1 border border-border bg-background px-3 py-2 text-[13px] text-foreground placeholder:text-faint focus:border-[var(--accent-c)] focus:outline-none"
              />
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
                className="min-w-[160px] flex-[2] border border-border bg-background px-3 py-2 text-[13px] text-foreground placeholder:text-faint focus:border-[var(--accent-c)] focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 text-[12px] font-semibold uppercase tracking-widest text-background transition-[filter] hover:brightness-110"
                style={{ backgroundColor: accent }}
              >
                add
              </button>
            </form>
          </div>
        )}
      </div>
    </article>
  );
}

function Index() {
  return (
    <div className="relative min-h-screen">
      {/* halo cálido de fondo */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_65%_35%,oklch(0.7_0.17_60/0.14),transparent_60%)]" />
      </div>


      <nav className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-3">
          <span className="text-[12px] uppercase tracking-[0.18em] text-muted-foreground">
            dtd<span className="text-c1">::</span>
            <strong className="font-semibold text-foreground">plano_general</strong>
          </span>
          <div className="flex gap-1 text-[12px]">
            {CORTES.map((c, i) => (
              <a
                key={c.id}
                href={`#${c.id}`}
                className="px-3 py-1.5 uppercase tracking-widest transition-colors hover:bg-secondary"
                style={{ color: ACCENT[c.accent] }}
              >
                /corte_{i + 1}
              </a>
            ))}
          </div>
        </div>
      </nav>

      <header className="relative z-10 flex min-h-screen flex-col items-center justify-center overflow-hidden border-b border-border px-6">
        {/* lámpara ASCII como fondo inmerso */}
        <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
          <div className="scanline relative flex h-full w-full items-center justify-center">
            <ClientOnly fallback={<div className="h-full w-full" />}>
              <Suspense fallback={<div className="h-full w-full" />}>
                <AsciiLamp className="scale-[1.35] text-[10px] leading-[10px] opacity-55 sm:scale-110 sm:text-[13px] sm:leading-[13px] md:scale-100 md:text-[16px] md:leading-[16px] lg:text-[18px] lg:leading-[18px]" />
              </Suspense>
            </ClientOnly>
          </div>
        </div>

        {/* velo para legibilidad del texto */}
        <div className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(circle_at_50%_45%,oklch(0.12_0.02_250/0.55),oklch(0.12_0.02_250/0.82))]" />

        {/* información principal flotando sobre la lámpara */}
        <div className="relative z-10 mx-auto max-w-4xl py-20 text-center sm:py-24 md:py-28">
          <p className="text-[11px] uppercase tracking-[0.32em] text-c1">
            ▚ dibujo técnico digital
          </p>
          <h1 className="mt-4 text-2xl font-semibold leading-[1.05] tracking-tight text-foreground drop-shadow-[0_2px_24px_oklch(0.12_0.02_250/0.9)] sm:mt-8 sm:text-3xl md:text-6xl lg:text-7xl">
            Del boceto a mano
            <br />
            <span className="text-muted-foreground">a la pieza</span> impresa
            <span className="cursor-blink text-c1">_</span>
          </h1>
          <p className="mx-auto mt-4 max-w-[52ch] text-[13px] leading-relaxed text-muted-foreground sm:mt-8 sm:text-[15px]">
            Temario completo del semestre: principios de diseño 3D, modelado en Fusion y
            desarrollo del manual digital de producto — una lámpara, de punta a punta.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[10px] uppercase tracking-widest text-muted-foreground sm:mt-8 sm:gap-3 sm:text-[11px]">
            {["16 semanas", "3 cortes", "fusion · illustrator · photoshop"].map((m) => (
              <span key={m} className="border border-border bg-background/70 px-2.5 py-1.5 backdrop-blur-sm sm:px-3">
                {m}
              </span>
            ))}
          </div>

          <div className="mx-auto mt-8 grid max-w-md grid-cols-2 border border-border bg-background/70 text-[11px] backdrop-blur-sm sm:mt-12 sm:text-[12px]">
            {[
              ["proyecto", "Lámpara — diseño de producto"],
              ["escala", "1 semestre"],
              ["materia", "Dibujo Técnico Digital"],
              ["rev.", "01"],
            ].map(([k, v], i) => (
              <div
                key={k}
                className={`p-2.5 sm:p-3 ${i % 2 === 0 ? "border-r" : ""} ${i < 2 ? "border-b" : ""} border-border`}
              >
                <div className="text-[9px] uppercase tracking-widest text-faint sm:text-[10px]">{k}</div>
                <div className="mt-1 text-foreground">{v}</div>
              </div>
            ))}
          </div>
        </div>

        <AsciiRule char="─" />
      </header>



      <main className="relative z-10 mx-auto max-w-5xl px-6 py-16">
        {CORTES.map((corte) => {
          const accent = ACCENT[corte.accent];
          return (
            <section key={corte.id} id={corte.id} className="scroll-mt-20 pb-16">
              <div className="flex items-baseline gap-3">
                <span
                  className="text-[11px] uppercase tracking-[0.2em]"
                  style={{ color: accent }}
                >
                  {corte.tag}
                </span>
                <span className="ascii-rule flex-1">{"·".repeat(200)}</span>
              </div>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
                {corte.title}
              </h2>
              <p className="mt-2 max-w-[62ch] text-[13.5px] leading-relaxed text-muted-foreground">
                {corte.sub}
              </p>

              <div className="mt-7 flex flex-col gap-3">
                {WEEKS.filter((w) => w.corte === corte.id).map((w) => (
                  <WeekCard key={w.n} week={w} accent={accent} />
                ))}
              </div>
            </section>
          );
        })}
      </main>

      <footer className="relative z-10 border-t border-border bg-background/70">
        <div className="mx-auto max-w-5xl px-6 py-10">
          <AsciiRule char="▚" />
          <p className="mt-4 text-[11px] uppercase leading-relaxed tracking-wider text-faint">
            dibujo técnico digital — temario / los links se guardan en este navegador
            (localstorage), no se suben a ningún servidor.
          </p>
        </div>
      </footer>
    </div>
  );
}
