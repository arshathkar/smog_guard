import React from "react";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  as?: keyof React.JSX.IntrinsicElements;
}

/** L2 glass card — blur 18px, saturate 140%, radius 20px */
export function GlassCard({ children, className = "", style, as: Tag = "div" }: GlassCardProps) {
  return (
    <Tag className={`glass-card p-[var(--sp-4)] ${className}`} style={style}>
      {children}
    </Tag>
  );
}

/** L3 strong glass — blur 24px, opacity 0.84, for sheets, docks, dialogs */
export function StrongGlass({ children, className = "", style, as: Tag = "div" }: GlassCardProps) {
  return (
    <Tag className={`glass-strong p-[var(--sp-4)] ${className}`} style={style}>
      {children}
    </Tag>
  );
}
