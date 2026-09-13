import { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary" | "subtle" | "technical";
}

export function Button({ children, variant = "primary", className = "", ...props }: ButtonProps) {
  const baseStyles = "inline-flex items-center justify-center font-mono text-sm uppercase tracking-wider transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed outline-none focus-visible:ring-1 focus-visible:ring-foreground/50";
  
  const variants = {
    primary: "px-6 py-3 bg-foreground text-background hover:bg-foreground-muted active:scale-[0.98]",
    secondary: "px-6 py-3 bg-surface text-foreground border border-border hover:bg-surface-elevated hover:border-border-subtle active:scale-[0.98]",
    subtle: "px-6 py-3 text-foreground-muted hover:text-foreground hover:bg-surface/50 active:scale-[0.98]",
    technical: "px-0 py-1 text-xs text-foreground-muted hover:text-foreground border-b border-transparent hover:border-foreground-muted",
  };

  return (
    <button className={`${baseStyles} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
