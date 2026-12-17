import type { ButtonHTMLAttributes, ReactNode } from "react";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`container-shell ${className}`}>{children}</div>;
}

export function Button({ className = "", type = "button", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={`button ${className}`} {...props} />;
}

export function IconButton({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { "aria-label": string }) {
  return <Button className={`icon-button ${className}`} {...props} />;
}

export function SectionHeader({ label, title }: { label: string; title: string }) {
  return <><p className="section-label">{label}</p><h2>{title}</h2></>;
}

export function StatusDot({ tone }: { tone: "success" | "warning" }) {
  return <span aria-hidden="true" className={`status-dot status-${tone}`} />;
}
