import type { ButtonHTMLAttributes } from 'react';
import './ui.css';

export function Button({
  variant = 'primary',
  block,
  small,
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost';
  block?: boolean;
  small?: boolean;
}) {
  return (
    <button
      className={`btn btn-${variant}${block ? ' btn-block' : ''}${small ? ' btn-sm' : ''} ${className}`}
      {...rest}
    />
  );
}
