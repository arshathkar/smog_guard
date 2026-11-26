import React from "react";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  as?: keyof React.JSX.IntrinsicElements;
}

/** L2 glass card — blur 20px, saturate 150%, radius 20px */
export function GlassCard({ children, className = "", as: Tag = "div" }: GlassCardProps) {
  return <Tag className={`glass-card p-[var(--sp-4)] ${className}`}>{children}</Tag>;
}

/** L3 strong glass — blur 26px, opacity 0.86, for sheets, docks, dialogs */
export function StrongGlass({ children, className = "", as: Tag = "div" }: GlassCardProps) {
  return <Tag className={`glass-strong p-[var(--sp-4)] ${className}`}>{children}</Tag>;
}
