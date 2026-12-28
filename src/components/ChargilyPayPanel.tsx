import { CreditCard, ShieldCheck, Smartphone } from 'lucide-react';
import type { ChargilyCardMethod } from '../utils/chargily';

interface ChargilyPayPanelProps {
  selectedCard: ChargilyCardMethod;
  onSelectCard: (card: ChargilyCardMethod) => void;
  amountDzd?: number;
  error?: string;
}

const CARD_OPTIONS: Array<{
  id: ChargilyCardMethod;
  label: string;
  subtitle: string;
}> = [
  {
    id: 'edahabia',
    label: 'EDAHABIA',
    subtitle: 'Algérie Poste Card',
  },
  {
    id: 'cib',
    label: 'CIB Card',
    subtitle: 'Interbank Card',
  },
  {
    id: 'chargily_app',
    label: 'Chargily App',
    subtitle: 'QR / Wallet Pay',
  },
];

export default function ChargilyPayPanel({
  selectedCard,
  onSelectCard,
  amountDzd,
  error,
}: ChargilyPayPanelProps) {
  return (
    <div className="p-5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl space-y-4 text-start">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Chargily Pay Instant Checkout</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
            No receipt upload needed. Choose your card type and complete payment securely on Chargily Pay.
          </p>
        </div>
        {typeof amountDzd === 'number' && amountDzd > 0 && (
          <div className="text-end shrink-0">
            <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">
              Billed in DZD
            </div>
            <div className="text-sm font-extrabold text-[var(--text-primary)] font-mono tabular-nums">
              {Math.round(amountDzd).toLocaleString()} DA
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {CARD_OPTIONS.map((option) => {
          const isSelected = selectedCard === option.id;
          const Icon = option.id === 'chargily_app' ? Smartphone : CreditCard;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelectCard(option.id)}
              className={`p-3 rounded-xl border text-start transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon
                className={`w-4 h-4 mb-2 ${
                  isSelected ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'
                }`}
              />
              <div className="text-xs font-bold leading-tight">{option.label}</div>
              <div className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-tight">
                {option.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-xs text-red-500 font-medium">
          {error}
        </div>
      )}
    </div>
  );
}
