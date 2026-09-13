import { ReactNode } from "react";

export function TechnicalLabel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`inline-flex items-center px-2 py-1 text-technical-sm text-foreground-muted border border-border bg-surface/50 rounded-sm ${className}`}>
      {children}
    </div>
  );
}
