import { useEffect, useRef, useState } from "react";

/** Fades a block in as it scrolls into view.
 *
 *  The words are visible in the page itself. They are only tucked away once
 *  the script is running and the block is still below the screen, so a slow
 *  or blocked script costs the movement and never the content. */
export function Reveal({
  children,
  delay = 0,
  className,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // The observer reports once straight away, then again on every change.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setWaiting(false);
          observer.disconnect();
        } else if (entry.boundingClientRect.top >= window.innerHeight) {
          setWaiting(true);
        }
      },
      { rootMargin: "0px 0px -60px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        ...style,
        opacity: waiting ? 0 : 1,
        transform: waiting ? "translateY(26px)" : "none",
        transition: waiting
          ? "none"
          : `opacity 0.9s ease ${delay}ms, transform 0.9s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}
