import { useEffect, useState } from 'react';
import { CreditCard, ShieldCheck, Smartphone, Landmark, Layers } from 'lucide-react';
import {
  DEFAULT_PAYMENT_GATEWAYS,
  fetchAvailableGateways,
  type ChargilyCardMethod,
  type PaymentGatewayId,
  type PaymentGatewayInfo,
} from '../utils/chargily';

interface ChargilyPayPanelProps {
  selectedCard: ChargilyCardMethod;
  onSelectCard: (card: ChargilyCardMethod) => void;
  selectedGateway?: PaymentGatewayId;
  onSelectGateway?: (gateway: PaymentGatewayId) => void;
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
  selectedGateway = 'chargily',
  onSelectGateway,
  amountDzd,
  error,
}: ChargilyPayPanelProps) {
  const [gateways, setGateways] = useState<PaymentGatewayInfo[]>(DEFAULT_PAYMENT_GATEWAYS);
  const [localGateway, setLocalGateway] = useState<PaymentGatewayId>(selectedGateway);

  const activeGateway = onSelectGateway ? selectedGateway : localGateway;

  useEffect(() => {
    let mounted = true;
    fetchAvailableGateways().then((list) => {
      if (mounted && list.length > 0) setGateways(list);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSelectGateway = (gw: PaymentGatewayInfo) => {
    if (!gw.configured) return;
    if (onSelectGateway) {
      onSelectGateway(gw.id);
    } else {
      setLocalGateway(gw.id);
    }
  };

  return (
    <div className="p-5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl space-y-4 text-start">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Payment Layer Checkout</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
            Verified on the server with instant webhook confirmation and dedicated success &amp; cancel pages.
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

      {/* Multi-gateway layer: Chargily (active), SATIM, SlickPay */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
          <Layers className="w-3 h-3" />
          <span>Select Gateway</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {gateways.map((gw) => {
            const isSelected = activeGateway === gw.id && gw.configured;
            const GatewayIcon = gw.id === 'satim' ? Landmark : gw.id === 'slickpay' ? Smartphone : ShieldCheck;
            return (
              <button
                key={gw.id}
                type="button"
                disabled={!gw.configured}
                onClick={() => handleSelectGateway(gw)}
                title={gw.configured ? gw.description : `${gw.name} awaits merchant API credentials`}
                className={`p-2.5 rounded-xl border text-start transition-colors ${
                  !gw.configured
                    ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 text-[var(--text-muted)] opacity-60 cursor-not-allowed'
                    : isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)] cursor-pointer'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <GatewayIcon
                    className={`w-3.5 h-3.5 ${
                      isSelected ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'
                    }`}
                  />
                  <span
                    className={`text-[9px] font-mono uppercase ${
                      gw.configured ? 'text-emerald-500' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {gw.configured ? (gw.mode === 'test' ? 'Test' : 'Active') : 'Soon'}
                  </span>
                </div>
                <div className="text-xs font-bold leading-tight">{gw.name}</div>
              </button>
            );
          })}
        </div>
      </div>

      {activeGateway === 'chargily' && (
        <div className="grid grid-cols-3 gap-2.5 pt-1 border-t border-[var(--border-subtle)]">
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
      )}

      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-xs text-red-500 font-medium">
          {error}
        </div>
      )}
    </div>
  );
}
