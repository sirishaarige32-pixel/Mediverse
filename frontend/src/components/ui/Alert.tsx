import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
}

export const Alert: React.FC<AlertProps> = ({
  children,
  className,
  variant = 'info',
  title,
  ...props
}) => {
  const icons = {
    info: <Info className="h-5 w-5 text-sky-400 shrink-0" />,
    success: <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />,
    warning: <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />,
    error: <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />,
  };

  const variants = {
    info: 'bg-sky-950/40 border-sky-800 text-sky-200',
    success: 'bg-emerald-950/40 border-emerald-800 text-emerald-200',
    warning: 'bg-amber-950/40 border-amber-800 text-amber-200',
    error: 'bg-red-950/40 border-red-800 text-red-200',
  };

  return (
    <div
      className={twMerge(
        'flex items-start gap-3 rounded-xl border p-4 text-sm leading-relaxed',
        variants[variant],
        className
      )}
      {...props}
    >
      {icons[variant]}
      <div className="flex-1 space-y-0.5">
        {title && <h5 className="font-semibold">{title}</h5>}
        <div className="text-xs opacity-90">{children}</div>
      </div>
    </div>
  );
};
