import React from 'react';
import Link from 'next/link';

type ButtonVariant = 'primary' | 'secondary' | 'dark' | 'gold' | 'outline-light' | 'cobalt';
type ButtonSize = 'sm' | 'md' | 'lg';

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-[#EE5836] text-white border-[1.5px] border-[#141413] shadow-[0_3px_0_#141413] hover:bg-[#D84726] hover:-translate-y-0.5 active:translate-y-0 active:shadow-none',
  secondary:
    'bg-white text-[#141413] border-[1.5px] border-[#141413] hover:bg-[#F1EBDC] hover:-translate-y-0.5',
  dark:
    'bg-[#141413] text-[#FAF6EC] border-[1.5px] border-[#141413] shadow-[0_4px_0_rgba(20,20,19,0.22)] hover:bg-[#EE5836] hover:border-[#141413] hover:text-white hover:-translate-y-0.5',
  gold:
    'bg-[#F2C94C] text-[#141413] border-[1.5px] border-[#141413] shadow-[0_3px_0_#141413] hover:bg-[#E7BD3E] hover:-translate-y-0.5',
  cobalt:
    'bg-[#2644FF] text-white border-[1.5px] border-[#141413] shadow-[0_3px_0_#141413] hover:bg-[#1E38E0] hover:-translate-y-0.5',
  'outline-light':
    'bg-transparent text-[#FAF6EC] border-[1.5px] border-white/35 hover:bg-[#FAF6EC] hover:text-[#141413]',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-[13px] min-h-[36px]',
  md: 'px-5 py-2.5 text-[14px] min-h-[44px]',
  lg: 'px-6 py-3 text-[15px] min-h-[48px]',
};

const baseClasses =
  't-press inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap shrink-0 rounded-[10px] cursor-pointer transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] disabled:opacity-55 disabled:cursor-not-allowed';

interface LinkButtonProps {
  to: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: React.ReactNode;
}

export function LinkButton({
  to,
  variant = 'primary',
  size = 'md',
  className = '',
  children,
}: LinkButtonProps) {
  return (
    <Link href={to} className={`${baseClasses} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}>
      {children}
    </Link>
  );
}

interface ActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: React.ReactNode;
}

export function ActionButton({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ActionButtonProps) {
  return (
    <button
      className={`${baseClasses} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
