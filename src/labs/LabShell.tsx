import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Logo } from "../components/Logo";

export function LabShell({
  title,
  subtitle,
  controls,
  stage,
  editor,
}: {
  title: string;
  subtitle?: ReactNode;
  controls?: ReactNode;
  stage: ReactNode;
  editor: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f4f3ee] lg:h-screen">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-black/6 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
        <Link to="/" className="no-underline" aria-label="AI Wingschool home">
          <Logo height={36} />
        </Link>
        <div className="flex min-w-0 flex-1 items-baseline gap-3">
          <Link
            to="/labs"
            className="section-kicker no-underline hover:text-black"
            style={{ letterSpacing: "0.18em" }}
          >
            Labs /
          </Link>
          <h1 className="truncate text-[1.15rem] tracking-[-0.02em] text-[#0a0a0a]" style={{ fontFamily: "var(--font-display)" }}>
            {title}
          </h1>
        </div>
        {controls && <div className="flex flex-wrap items-center gap-2">{controls}</div>}
      </header>
      {subtitle && (
        <div className="border-b border-black/5 bg-white/60 px-4 py-3 text-[0.95rem] leading-relaxed text-[#3a3a3a] sm:px-6">
          {subtitle}
        </div>
      )}
      <main className="grid min-h-0 flex-1 grid-cols-1 gap-3 p-3 lg:grid-cols-[minmax(340px,0.9fr)_1.4fr]">
        <section className="flex min-h-0 flex-col gap-3 overflow-auto rounded-[1.1rem] border border-black/6 bg-white p-4">
          {stage}
        </section>
        <section className="relative h-[520px] min-h-0 overflow-hidden rounded-[1.1rem] border border-black/6 bg-white lg:h-auto">
          {editor}
        </section>
      </main>
    </div>
  );
}

export function LabButton({
  children,
  onClick,
  variant = "primary",
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={variant === "primary" ? "ui-button" : "ui-button-secondary"}
      style={{ padding: "0.6rem 1.1rem", opacity: disabled ? 0.5 : 1 }}
    >
      {children}
    </button>
  );
}

export function Feedback({ tone, children }: { tone: "info" | "success" | "error"; children: ReactNode }) {
  const styles = {
    info: { background: "#eef1fb", color: "#16226f", border: "#d6ddf6" },
    success: { background: "#e8f4ef", color: "#1d5a4c", border: "#c9e5da" },
    error: { background: "#fbecec", color: "#8a2525", border: "#f1d0d0" },
  }[tone];
  return (
    <div
      role="status"
      className="rounded-[0.9rem] border px-4 py-3 text-[0.95rem] leading-relaxed"
      style={{ background: styles.background, color: styles.color, borderColor: styles.border }}
    >
      {children}
    </div>
  );
}
