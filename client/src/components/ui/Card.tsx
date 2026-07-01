import React from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
  glow?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, hoverEffect = false, glow = false, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'rounded-3xl bg-[#0e1222]/95 border border-slate-800/70 shadow-xl shadow-purple-500/10 backdrop-blur-xl transition-all duration-300 p-6',
          hoverEffect &&
            'hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-purple-500/20 hover:border-slate-700',
          glow && 'shadow-xl shadow-purple-500/15 border-purple-500/30',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);

Card.displayName = 'Card';
