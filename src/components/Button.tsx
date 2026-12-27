import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'dark' | 'outline' | 'ghost' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', children, className = '', disabled, type = 'button', ...props }, ref) => {
    const baseStyle =
      'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[transform,background-color,border-color,color,opacity] duration-180 ease-out outline-none select-none focus-visible:ring-2 focus-visible:ring-[#2ECC71] focus-visible:ring-offset-2';

    const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
      sm: 'px-4 py-2 text-xs',
      md: 'px-6 py-3 text-sm',
      lg: 'px-8 py-4 text-[0.95rem]',
    };

    const activeStyle = disabled
      ? 'cursor-not-allowed opacity-50'
      : 'cursor-pointer active:scale-[0.97]';

    const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
      primary: 'bg-[#2ECC71] text-[#0D0D0D] hover:bg-[#27B863]',
      dark: 'bg-[#0D0D0D] text-white hover:bg-[#232326]',
      outline: 'border border-[#DCDCD6] bg-white text-[#0D0D0D] hover:border-[#0D0D0D]/40 hover:bg-[#FAF9F7]',
      secondary: 'border border-[#DCDCD6] bg-[#FAF9F7] text-[#0D0D0D] hover:border-[#0D0D0D]/40 hover:bg-white',
      ghost: 'bg-transparent text-[#0D0D0D] hover:bg-[#F4F4F1]',
      danger: 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100',
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={`${baseStyle} ${sizes[size]} ${variants[variant]} ${activeStyle} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
