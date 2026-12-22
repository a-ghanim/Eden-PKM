interface FrontBarProps {
  onHome?: () => void;
  action?: { label: string; run: () => void };
}

export function FrontBar({ onHome, action }: FrontBarProps) {
  return (
    <header className="front-bar">
      {onHome ? (
        <button type="button" className="wordmark" onClick={onHome} aria-label="Orchard, back to the front page">
          Orchard
        </button>
      ) : (
        <span className="wordmark">Orchard</span>
      )}
      {action && (
        <button type="button" className="front-link" onClick={action.run} data-testid="button-sign-in">
          {action.label}
        </button>
      )}
    </header>
  );
}
