import * as React from 'react';
import { cn } from '@/lib/utils';

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg';
}

function Avatar({ className, size = 'md', children, ...props }: AvatarProps) {
  const sizeClasses = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
  };

  return (
    <div
      className={cn(
        'relative flex shrink-0 items-center justify-center rounded-full bg-wa-teal text-white font-medium overflow-hidden',
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export { Avatar };
