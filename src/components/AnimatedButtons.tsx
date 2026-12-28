import React from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

// -------------------------------------------------------------
// SECONDARY / OUTLINE BUTTON (preserves SparkleButton export)
// -------------------------------------------------------------
interface SparkleButtonProps {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  to?: string;
}

export const SparkleButton: React.FC<SparkleButtonProps> = ({
  children,
  onClick,
  className = '',
  type = 'button',
  disabled = false,
  to,
}) => {
  const baseClasses =
    'btn-outline-ui inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap disabled:opacity-50';

  if (to) {
    return (
      <Link to={to} className={`${baseClasses} ${className}`}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${className}`}
    >
      {children}
    </button>
  );
};

// -------------------------------------------------------------
// ACTION BUTTON (preserves FingerprintButton export without 4s delay)
// -------------------------------------------------------------
interface FingerprintButtonProps {
  label: string;
  onSuccess: () => void;
  className?: string;
  isSubmitting?: boolean;
}

export const FingerprintButton: React.FC<FingerprintButtonProps> = ({
  label,
  onSuccess,
  className = '',
  isSubmitting = false,
}) => {
  return (
    <button
      type="button"
      disabled={isSubmitting}
      onClick={() => {
        if (!isSubmitting) onSuccess();
      }}
      className={`btn-accent-ui w-full h-12 rounded-xl text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-60 ${className}`}
    >
      {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
      <span>{isSubmitting ? 'Authenticating...' : label}</span>
    </button>
  );
};

// -------------------------------------------------------------
// PRIMARY BUTTON (preserves RainbowButton export)
// -------------------------------------------------------------
interface RainbowButtonProps {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<any>) => void;
  className?: string;
  to?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}

export const RainbowButton: React.FC<RainbowButtonProps> = ({
  children,
  onClick,
  className = '',
  to,
  type = 'button',
  disabled = false,
}) => {
  const baseClasses =
    'btn-accent-ui inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap disabled:opacity-50';

  if (to) {
    return (
      <Link to={to} className={`${baseClasses} ${className}`} onClick={onClick}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${baseClasses} ${className}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

// -------------------------------------------------------------
// STUDIO SURFACE CARD (preserves GlowingCard export)
// -------------------------------------------------------------
interface GlowingCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export const GlowingCard: React.FC<GlowingCardProps> = ({
  children,
  className = '',
  ...props
}) => {
  return (
    <div className={`card-studio overflow-hidden ${className}`} {...props}>
      {children}
    </div>
  );
};
