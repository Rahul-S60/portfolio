import { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary" | "outline";
}

export function Button({ children, variant = "primary", className = "", ...props }: ButtonProps) {
  const baseStyles = "inline-flex items-center justify-center px-6 py-3 font-mono text-sm uppercase tracking-wider transition-colors duration-200 cursor-pointer";
  
  const variants = {
    primary: "bg-foreground text-background hover:bg-muted",
    secondary: "bg-surface text-foreground hover:bg-surface/80",
    outline: "border border-border text-foreground hover:bg-surface",
  };

  return (
    <button className={`${baseStyles} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
