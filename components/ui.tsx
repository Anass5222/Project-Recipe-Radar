"use client";

import Image from "next/image";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { ArrowUpRight, Leaf } from "lucide-react";

export function PageHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="page-header">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="page-description">{description}</p>}
      </div>
      {action && <div className="page-header-action">{action}</div>}
    </div>
  );
}

export function Button({ children, variant = "primary", size = "md", className = "", onClick, type = "button", disabled = false }: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger" | "light";
  size?: "sm" | "md";
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return <button type={type} disabled={disabled} onClick={onClick} className={`btn btn-${variant} btn-${size} ${className}`}>{children}</button>;
}

export function Panel({ title, subtitle, action, children, className = "" }: { title?: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`panel ${className}`}>
      {(title || subtitle || action) && <div className="panel-heading">
        <div>{title && <h3>{title}</h3>}{subtitle && <p>{subtitle}</p>}</div>
        {action}
      </div>}
      {children}
    </section>
  );
}

export function StatCard({ label, value, note, icon, tone = "sage" }: { label: string; value: string | number; note: string; icon: ReactNode; tone?: "sage" | "peach" | "blue" | "gold" }) {
  return (
    <motion.div className={`stat-card tone-${tone}`} whileHover={{ y: -4, scale: 1.01 }} transition={{ type: "spring", stiffness: 280, damping: 22 }}>
      <div className="stat-top"><span>{label}</span><span className="stat-icon">{icon}</span></div>
      <strong>{value}</strong>
      <small>{note}</small>
    </motion.div>
  );
}

export function FoodImage({ src, alt, className = "", priority = false }: { src: string; alt: string; className?: string; priority?: boolean }) {
  return <div className={`food-image ${className}`}><Image src={src} alt={alt} fill sizes="(max-width: 760px) 100vw, 420px" priority={priority} unoptimized /></div>;
}

export function Tag({ children, tone = "sage" }: { children: ReactNode; tone?: "sage" | "peach" | "gold" | "muted" | "green" | "red" }) {
  return <span className={`tag tag-${tone}`}>{children}</span>;
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return <div className="empty-state"><span className="empty-icon"><Leaf size={22}/></span><h3>{title}</h3><p>{description}</p></div>;
}

export function Modal({ title, description, onClose, children }: { title: string; description?: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <motion.div className="modal-card" role="dialog" aria-modal="true" initial={{ opacity: 0, y: 18, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.2 }}>
        <div className="modal-heading"><div><h2>{title}</h2>{description && <p>{description}</p>}</div><button className="icon-button" aria-label="Close" onClick={onClose}>×</button></div>
        {children}
      </motion.div>
    </div>
  );
}

export function TextField({ label, value, onChange, placeholder, type = "text", required = false }: { label: string; value: string | number; onChange: (value: string) => void; placeholder?: string; type?: string; required?: boolean }) {
  return <label className="field"><span>{label}</span><input type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} required={required}/></label>;
}

export function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return <label className="field"><span>{label}</span><select value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option}>{option}</option>)}</select></label>;
}

export function TinyLink({ children }: { children: ReactNode }) {
  return <span className="tiny-link">{children}<ArrowUpRight size={13}/></span>;
}
