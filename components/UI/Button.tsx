import React from 'react';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost';
};

export default function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  const variantClass =
    variant === 'primary'
      ? 'btn btn-primary'
      : variant === 'secondary'
      ? 'btn btn-outline'
      : 'btn btn-ghost';

  return <button className={`${variantClass} ${className}`} {...props} />;
}

