import type { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}

export default function GlassCard({
  children,
  className = '',
  interactive = false,
}: GlassCardProps) {
  return (
    <div
      className={`rounded-2xl ${
        interactive ? 'liquid-glass-interactive' : 'liquid-glass'
      } ${className}`}
    >
      {children}
    </div>
  );
}
