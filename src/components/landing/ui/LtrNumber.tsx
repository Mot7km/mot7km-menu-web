interface LtrNumberProps {
  children: React.ReactNode;
  variant?: 'mono' | 'display';
  className?: string;
}

/**
 * Isolates Latin numerals, prices, handles, and phone numbers in LTR
 * with tabular numerals and `unicode-bidi: isolate`
 * (never wrap Arabic time suffixes like `4:00 م` inside).
 */
export default function LtrNumber({
  children,
  variant = 'mono',
  className = '',
}: LtrNumberProps) {
  const fontClass = variant === 'display' ? 'num-display' : 'num-mono';
  return (
    <span
      dir="ltr"
      className={`${fontClass} inline-block [unicode-bidi:isolate] ${className}`}
    >
      {children}
    </span>
  );
}
