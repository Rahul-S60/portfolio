import { ReactNode } from "react";

export function Section({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`w-full py-16 md:py-24 ${className}`}>
      {children}
    </section>
  );
}
