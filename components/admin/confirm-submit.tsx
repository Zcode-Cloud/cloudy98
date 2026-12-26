'use client';

import type { ReactNode } from 'react';

/** Submit button that asks for confirmation before a destructive action. */
export function ConfirmSubmit({
  message,
  className,
  ariaLabel,
  children
}: {
  message: string;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="submit"
      className={className}
      aria-label={ariaLabel}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
