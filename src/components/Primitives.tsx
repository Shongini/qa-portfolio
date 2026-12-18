import type { ButtonHTMLAttributes, KeyboardEvent, ReactNode } from "react";

export function trapDialogTab(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== "Tab") return;
  const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])"))
    .filter((element) => element.tabIndex >= 0 && element.getClientRects().length > 0);
  const first = controls[0];
  const last = controls.at(-1);
  if (event.shiftKey && document.activeElement === first && last) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last && first) {
    event.preventDefault();
    first.focus();
  }
}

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
