export interface Mot7kmBackgroundProps {
  mode?: 'fixed' | 'absolute';
  showGrid?: boolean;
  showGlow?: boolean;
  showGrain?: boolean;
  className?: string;
}

export default function Mot7kmBackground({
  mode = 'fixed',
  showGrid = true,
  showGlow = true,
  showGrain = true,
  className = '',
}: Mot7kmBackgroundProps) {
  const positionClass =
    mode === 'fixed' ? 'fixed inset-0 -z-10' : 'absolute inset-0 z-0';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none overflow-hidden ${positionClass} ${className}`}
      style={{
        background:
          'linear-gradient(180deg, var(--bg-obsidian) 0%, #050A17 55%, var(--bg-void) 100%)',
      }}
    >
      {showGlow && (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 42% at 50% -6%, rgba(24, 138, 194, 0.22) 0%, rgba(16, 107, 163, 0.08) 42%, transparent 74%)',
          }}
        />
      )}

      {showGrid && <div className="absolute inset-0 bg-blueprint-radial" />}

      {showGrain && <div className="absolute inset-0 bg-film-grain" />}
    </div>
  );
}
