import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  CarTaxiFront,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  LogOut,
  Pause,
  Play,
  Plus,
  QrCode,
  Repeat,
  ShoppingBag,
  Trash2,
  Users,
} from 'lucide-react';
import {
  AutoTopUpSchedule,
  COUNTRIES,
  COUNTRY_LIST,
  CountryCode,
  ESIM_PLANS,
  GIFT_CARDS,
  PROMOTIONS,
  SavedContact,
  SupportMessageRecord,
  TransactionRecord,
  UserProfileRecord,
} from '../data/dingData';
import { CreateOrderInput } from '../lib/firestoreService';
import { CountryFlag } from './BrandVisuals';

/* ---------------- PROMOTIONS VIEW ---------------- */
interface PromotionsViewProps {
  onBack: () => void;
  onClaimPromo: (code: CountryCode, promoLabel: string) => void;
}

export const PromotionsView: React.FC<PromotionsViewProps> = ({ onBack, onClaimPromo }) => (
  <section className="py-12 bg-light-surface flex-1">
    <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-6">
      <button
        type="button"
        onClick={onBack}
        className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-variant transition-colors duration-150 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back</span>
      </button>

      <div className="flex flex-col gap-1.5">
        <span className="self-start px-3 py-1 rounded-full bg-ding-lime text-ding-lime-ink font-label text-label-sm">
          Live Operator Bonuses
        </span>
        <h1 className="font-display text-headline-lg text-light-on-surface">
          Exclusive ሙከራ Promotions
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Claim bonus airtime and data offers directly into your next top-up.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {PROMOTIONS.map((promo, index) => (
          <article
            key={promo.country}
            className={`h-full rounded-[24px] p-6 flex flex-col justify-between gap-4 ${
              promo.featured
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest border border-light-outline-variant'
            }`}
          >
            <div className="flex flex-col gap-2">
              <span
                className={`self-start px-3 py-1 rounded-full font-label text-label-sm ${
                  promo.featured
                    ? 'bg-ding-lime text-ding-lime-ink'
                    : index === 1
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'bg-light-surface-variant text-light-primary'
                }`}
              >
                {promo.badge}
              </span>
              <h2
                className={`font-headline text-headline-md ${
                  promo.featured ? 'text-light-on-primary' : 'text-light-on-surface'
                }`}
              >
                {promo.title}
              </h2>
              <p
                className={`font-body text-body-md ${
                  promo.featured
                    ? 'text-light-on-primary-container'
                    : 'text-light-on-surface-variant'
                }`}
              >
                {promo.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onClaimPromo(promo.country, `${promo.badge} (${promo.title})`)}
              className={`w-full py-3 rounded-full font-label text-label-lg cursor-pointer transition-opacity duration-150 ${
                promo.featured
                  ? 'bg-ding-lime text-ding-lime-ink hover:opacity-90'
                  : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
              }`}
            >
              {promo.cta}
            </button>
          </article>
        ))}
      </div>
    </div>
  </section>
);

/* ---------------- GIFT CARDS VIEW ---------------- */
interface GiftCardsViewProps {
  isSignedIn: boolean;
  onBack: () => void;
  onRequestSignIn: () => void;
  onCreateOrder: (input: CreateOrderInput) => Promise<TransactionRecord>;
}

export const GiftCardsView: React.FC<GiftCardsViewProps> = ({
  isSignedIn,
  onBack,
  onRequestSignIn,
  onCreateOrder,
}) => {
  const [confirmation, setConfirmation] = useState<{ name: string; code: string; txId: string } | null>(
    null
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleBuyGiftCard = async (card: (typeof GIFT_CARDS)[number]) => {
    if (!isSignedIn) {
      onRequestSignIn();
      return;
    }
    setBusyId(card.id);
    try {
      const code = `MKR-GIFT-${Math.floor(1000 + Math.random() * 9000)}`;
      const txId = `GFT-${Math.floor(100000 + Math.random() * 900000)}`;
      const amountUsd = Number(card.amount.replace(/[^0-9.]/g, '')) || 25;
      await onCreateOrder({
        id: txId,
        productType: 'giftcard',
        countryCode: 'GL',
        recipientTarget: card.payload,
        operatorName: card.name,
        amountUsd,
        localValueDisplay: card.amount,
        paymentMethod: 'Beta Checkout',
        status: 'delivered',
        deliveryCode: code,
        promoApplied: '',
      });
      setConfirmation({ name: card.payload, code, txId });
      setCopied(false);
    } finally {
      setBusyId(null);
    }
  };

  const copyCode = () => {
    if (!confirmation) return;
    navigator.clipboard?.writeText(confirmation.code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="py-12 bg-light-surface flex-1">
      <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-6">
        <button
          type="button"
          onClick={onBack}
          className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-variant transition-colors duration-150 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back</span>
        </button>

        <div className="flex flex-col gap-1.5">
          <span className="self-start px-3 py-1 rounded-full bg-ding-lime text-ding-lime-ink font-label text-label-sm">
            New · Instant Digital Codes
          </span>
          <h1 className="font-display text-headline-lg text-light-on-surface">
            Send Digital Gift Cards Worldwide
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Choose a brand below to issue an instant redeemable code saved straight to your account.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {GIFT_CARDS.map((card) => {
            const loading = busyId === card.id;
            return (
              <article
                key={card.id}
                className="h-full rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-[12px] bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                    {card.icon === 'bag' ? (
                      <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                    ) : card.icon === 'play' ? (
                      <Play className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <CarTaxiFront className="w-5 h-5" aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <h2 className="font-title text-title-md text-light-on-surface">{card.name}</h2>
                    <span className="font-body text-body-md text-light-on-surface-variant">
                      {card.subtitle}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => handleBuyGiftCard(card)}
                  className={`w-full py-2.5 rounded-full font-label text-label-lg flex items-center justify-center gap-2 cursor-pointer transition-opacity duration-150 disabled:opacity-60 ${
                    card.primary
                      ? 'bg-ding-lime text-ding-lime-ink hover:opacity-90'
                      : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                  }`}
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  <span>
                    {!isSignedIn ? `Sign In to ${card.cta}` : loading ? 'Issuing code...' : card.cta}
                  </span>
                </button>
              </article>
            );
          })}
        </div>

        {confirmation && (
          <div
            role="status"
            className="rounded-[16px] bg-light-secondary-container text-light-on-secondary-container p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
              <div className="flex flex-col">
                <span className="font-label text-label-lg">{confirmation.name} is ready!</span>
                <span className="font-mono text-mono-sm">
                  Saved to account · Ref {confirmation.txId} · +15 ሙከራVIP pts
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-mono-sm bg-light-surface-container-lowest px-3 py-1.5 rounded-[8px] tabular-nums">
                {confirmation.code}
              </span>
              <button
                type="button"
                onClick={copyCode}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

/* ---------------- eSIM PLANS VIEW ---------------- */
interface EsimViewProps {
  isSignedIn: boolean;
  onBack: () => void;
  onRequestSignIn: () => void;
  onCreateOrder: (input: CreateOrderInput) => Promise<TransactionRecord>;
}

export const EsimView: React.FC<EsimViewProps> = ({
  isSignedIn,
  onBack,
  onRequestSignIn,
  onCreateOrder,
}) => {
  const [activatedPlan, setActivatedPlan] = useState<{
    plan: string;
    lpa: string;
    txId: string;
  } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleActivate = async (item: (typeof ESIM_PLANS)[number]) => {
    if (!isSignedIn) {
      onRequestSignIn();
      return;
    }
    setBusyId(item.id);
    try {
      const txId = `ESIM-${Math.floor(100000 + Math.random() * 900000)}`;
      const lpa = `LPA:1$mukera.esim$${txId}`;
      const amountUsd = Number(item.amount.replace(/[^0-9.]/g, '')) || 20;
      await onCreateOrder({
        id: txId,
        productType: 'esim',
        countryCode: 'GL',
        recipientTarget: item.payload,
        operatorName: 'ሙከራ Global eSIM',
        amountUsd,
        localValueDisplay: item.headline,
        paymentMethod: 'Beta Checkout',
        status: 'active',
        deliveryCode: lpa,
        promoApplied: '',
      });
      setActivatedPlan({ plan: item.payload, lpa, txId });
      setCopied(false);
    } finally {
      setBusyId(null);
    }
  };

  const copyLpa = () => {
    if (!activatedPlan) return;
    navigator.clipboard?.writeText(activatedPlan.lpa).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="py-12 bg-light-surface flex-1">
      <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-6">
        <button
          type="button"
          onClick={onBack}
          className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-variant transition-colors duration-150 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back</span>
        </button>

        <div className="flex flex-col gap-1.5">
          <span className="self-start px-3 py-1 rounded-full bg-ding-lime text-ding-lime-ink font-label text-label-sm">
            190+ Countries · No Physical SIM
          </span>
          <h1 className="font-display text-headline-lg text-light-on-surface">
            ሙከራ Travel eSIM Data Plans
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Install via QR code in seconds and stay connected abroad without roaming fees.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {ESIM_PLANS.map((item) => {
            const loading = busyId === item.id;
            return (
              <article
                key={item.id}
                className={`h-full rounded-[16px] p-6 flex flex-col justify-between gap-4 ${
                  item.popular
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant'
                }`}
              >
                <div className="flex flex-col gap-2">
                  {item.popular ? (
                    <span className="self-start px-3 py-1 rounded-full bg-ding-lime text-ding-lime-ink font-label text-label-sm">
                      {item.tier}
                    </span>
                  ) : (
                    <span className="font-label text-label-sm text-light-primary">{item.tier}</span>
                  )}
                  <h2
                    className={`font-display text-headline-lg tabular-nums ${
                      item.popular ? 'text-light-on-primary' : 'text-light-on-surface'
                    }`}
                  >
                    {item.headline}
                  </h2>
                  <p
                    className={`font-body text-body-md ${
                      item.popular
                        ? 'text-light-on-primary-container'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    {item.description}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => handleActivate(item)}
                  className={`w-full py-3 rounded-full font-label text-label-lg flex items-center justify-center gap-2 cursor-pointer transition-opacity duration-150 disabled:opacity-60 ${
                    item.popular
                      ? 'bg-ding-lime text-ding-lime-ink hover:opacity-90'
                      : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                  }`}
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  <span>
                    {!isSignedIn
                      ? `Sign In to ${item.cta}`
                      : loading
                        ? 'Provisioning eSIM...'
                        : item.cta}
                  </span>
                </button>
              </article>
            );
          })}
        </div>

        {activatedPlan && (
          <div
            role="status"
            className="rounded-[16px] bg-light-secondary-container text-light-on-secondary-container p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <QrCode className="w-6 h-6 shrink-0" aria-hidden="true" />
              <div className="flex flex-col">
                <span className="font-label text-label-lg">
                  {activatedPlan.plan} activated!
                </span>
                <span className="font-mono text-mono-sm">
                  Saved to account · Ref {activatedPlan.txId} · +15 ሙከራVIP pts
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-mono-sm bg-light-surface-container-lowest px-3 py-1.5 rounded-[8px]">
                {activatedPlan.lpa}
              </span>
              <button
                type="button"
                onClick={copyLpa}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

/* ---------------- HELP & SUPPORT VIEW ---------------- */
interface HelpViewProps {
  isSignedIn: boolean;
  transactions: TransactionRecord[];
  supportMessages: SupportMessageRecord[];
  onBack: () => void;
  onRequestSignIn: () => void;
  onLookupTransaction: (txId: string) => Promise<TransactionRecord | null>;
  onSendSupportMessage: (text: string) => Promise<void>;
}

export const HelpView: React.FC<HelpViewProps> = ({
  isSignedIn,
  transactions,
  supportMessages,
  onBack,
  onRequestSignIn,
  onLookupTransaction,
  onSendSupportMessage,
}) => {
  const [txLookup, setTxLookup] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [statusResult, setStatusResult] = useState(
    'Enter one of your Transaction IDs (e.g. DNG-...) to verify delivery status from your account.'
  );
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const chatBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [supportMessages]);

  const handleCheckStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      setStatusResult('Sign in with Google to look up your saved order records.');
      return;
    }
    const id = txLookup.trim().toUpperCase();
    if (!id) {
      if (transactions.length > 0) {
        const latest = transactions[0];
        setTxLookup(latest.id);
        setStatusResult(
          `${latest.id}: ${latest.status.toUpperCase()} · ${latest.recipientTarget} (${latest.operatorName}) · $${latest.amountUsd.toFixed(2)} · Ref: ${latest.deliveryCode}`
        );
      } else {
        setStatusResult('Enter a Transaction ID to check its status.');
      }
      return;
    }

    setLookupLoading(true);
    try {
      const found = await onLookupTransaction(id);
      if (found) {
        setStatusResult(
          `${found.id}: ${found.status.toUpperCase()} · ${found.recipientTarget} (${found.operatorName}) · $${found.amountUsd.toFixed(2)} · Ref: ${found.deliveryCode}`
        );
      } else {
        setStatusResult(`No order matching "${id}" was found in your account.`);
      }
    } finally {
      setLookupLoading(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onRequestSignIn();
      return;
    }
    const msg = chatInput.trim();
    if (!msg) return;
    setSendingChat(true);
    try {
      await onSendSupportMessage(msg);
      setChatInput('');
    } finally {
      setSendingChat(false);
    }
  };

  const displayMessages: SupportMessageRecord[] =
    supportMessages.length > 0
      ? supportMessages
      : [
          {
            id: 'welcome',
            sender: 'support',
            text: 'Hello! How can we help with your mobile top-up, gift card, or eSIM today?',
            createdAtMs: 0,
          },
        ];

  return (
    <section className="py-12 bg-light-surface flex-1">
      <div className="max-w-[1000px] mx-auto px-6 flex flex-col gap-6">
        <button
          type="button"
          onClick={onBack}
          className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-variant transition-colors duration-150 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back</span>
        </button>

        <div className="flex flex-col gap-1">
          <h1 className="font-display text-headline-lg text-light-on-surface">
            ሙከራ Support Centre
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Check a top-up status in real time or message our 24/7 support team.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {/* Order Status Checker */}
          <form
            onSubmit={handleCheckStatus}
            className="rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4"
          >
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Check Top-Up Status
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={txLookup}
                onChange={(e) => setTxLookup(e.target.value)}
                placeholder={transactions[0]?.id || 'e.g. DNG-984210'}
                aria-label="Transaction ID"
                className="flex-1 rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-mono text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              />
              <button
                type="submit"
                disabled={lookupLoading}
                className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer disabled:opacity-60"
              >
                {lookupLoading ? '...' : 'Check'}
              </button>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">{statusResult}</p>
            {isSignedIn && transactions.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Recent IDs:
                </span>
                {transactions.slice(0, 3).map((tx) => (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => setTxLookup(tx.id)}
                    className="font-mono text-mono-sm px-2 py-0.5 rounded bg-light-surface-container-low border border-light-outline-variant text-light-primary hover:bg-light-surface-variant cursor-pointer"
                  >
                    {tx.id}
                  </button>
                ))}
              </div>
            )}
          </form>

          {/* Persisted Live Support Chat */}
          <form
            onSubmit={handleSendChat}
            className="rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Live Support Chat
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-ding-lime text-ding-lime-ink font-label text-label-sm">
                Online
              </span>
            </div>
            <div
              ref={chatBoxRef}
              className="rounded-[12px] bg-light-surface-container-low border border-light-outline-variant p-3 flex flex-col gap-2 max-h-56 overflow-y-auto"
            >
              {displayMessages.map((m) => (
                <div
                  key={m.id}
                  className={`font-body text-body-md ${
                    m.sender === 'user' ? 'text-light-primary' : 'text-light-on-surface'
                  }`}
                >
                  <strong>{m.sender === 'user' ? 'You:' : 'ሙከራ Support:'}</strong> {m.text}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={500}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={
                  isSignedIn ? 'Type your message...' : 'Sign in to chat & save history...'
                }
                aria-label="Chat message"
                className="flex-1 rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              />
              <button
                type="submit"
                disabled={sendingChat}
                className="px-4 py-2 rounded-full bg-ding-lime text-ding-lime-ink font-label text-label-lg hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-60"
              >
                {sendingChat ? '...' : isSignedIn ? 'Send' : 'Sign In'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

/* ---------------- ACCOUNT VIEW ---------------- */
interface AccountViewProps {
  user: UserProfileRecord | null;
  transactions: TransactionRecord[];
  savedContacts: SavedContact[];
  autoTopUps: AutoTopUpSchedule[];
  onBack: () => void;
  onNewTopUp: () => void;
  onRepeatTopUp: (countryCode: CountryCode, phoneNumber: string) => void;
  onSaveContact: (input: {
    label: string;
    countryCode: CountryCode;
    phoneNumber: string;
    operatorName: string;
  }) => Promise<void>;
  onDeleteContact: (id: string) => Promise<void>;
  onCreateAutoTopUp: (input: {
    recipientLabel: string;
    countryCode: CountryCode;
    phoneNumber: string;
    operatorName: string;
    amountUsd: number;
    frequencyDays: 7 | 14 | 30;
  }) => Promise<void>;
  onToggleAutoTopUp: (id: string, nextStatus: 'active' | 'paused') => Promise<void>;
  onDeleteAutoTopUp: (id: string) => Promise<void>;
  onSignOut: () => void;
  onRequestSignIn: () => void;
}

export const AccountView: React.FC<AccountViewProps> = ({
  user,
  transactions,
  savedContacts,
  autoTopUps,
  onBack,
  onNewTopUp,
  onRepeatTopUp,
  onSaveContact,
  onDeleteContact,
  onCreateAutoTopUp,
  onToggleAutoTopUp,
  onDeleteAutoTopUp,
  onSignOut,
  onRequestSignIn,
}) => {
  const [activeTab, setActiveTab] = useState<'transactions' | 'contacts' | 'auto'>('transactions');
  const [txFilter, setTxFilter] = useState<'all' | 'topup' | 'giftcard' | 'esim'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Add contact form
  const [contactLabel, setContactLabel] = useState('');
  const [contactCountry, setContactCountry] = useState<CountryCode>('ET');
  const [contactPhone, setContactPhone] = useState('');
  const [addingContact, setAddingContact] = useState(false);

  // Add auto top-up form
  const [autoLabel, setAutoLabel] = useState('');
  const [autoCountry, setAutoCountry] = useState<CountryCode>('ET');
  const [autoPhone, setAutoPhone] = useState('');
  const [autoAmount, setAutoAmount] = useState<number>(10);
  const [autoFreq, setAutoFreq] = useState<7 | 14 | 30>(30);
  const [addingAuto, setAddingAuto] = useState(false);

  if (!user) {
    return (
      <section className="py-12 bg-light-surface flex-1">
        <div className="max-w-[600px] mx-auto px-6 flex flex-col items-center text-center gap-4">
          <h1 className="font-display text-headline-lg text-light-on-surface">
            Sign in to view your ሙከራ Account
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Manage your transaction ledger, saved recipients, auto top-ups, and ሙከራVIP rewards.
          </p>
          <button
            type="button"
            onClick={onRequestSignIn}
            className="px-6 py-3 rounded-full bg-ding-lime text-ding-lime-ink font-label text-label-lg hover:opacity-90 cursor-pointer"
          >
            Continue with Google
          </button>
        </div>
      </section>
    );
  }

  const filteredTxs =
    txFilter === 'all'
      ? transactions
      : transactions.filter((t) => t.productType === txFilter);

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactLabel.trim() || contactPhone.trim().length < 4) return;
    setAddingContact(true);
    try {
      await onSaveContact({
        label: contactLabel.trim(),
        countryCode: contactCountry,
        phoneNumber: contactPhone.trim(),
        operatorName: COUNTRIES[contactCountry].operator,
      });
      setContactLabel('');
      setContactPhone('');
    } finally {
      setAddingContact(false);
    }
  };

  const handleAddAuto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!autoLabel.trim() || autoPhone.trim().length < 4) return;
    setAddingAuto(true);
    try {
      await onCreateAutoTopUp({
        recipientLabel: autoLabel.trim(),
        countryCode: autoCountry,
        phoneNumber: autoPhone.trim(),
        operatorName: COUNTRIES[autoCountry].operator,
        amountUsd: autoAmount,
        frequencyDays: autoFreq,
      });
      setAutoLabel('');
      setAutoPhone('');
    } finally {
      setAddingAuto(false);
    }
  };

  const copyDeliveryCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedId(code);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <section className="py-12 bg-light-surface flex-1">
      <div className="max-w-[1000px] mx-auto px-6 flex flex-col gap-6">
        <button
          type="button"
          onClick={onBack}
          className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-variant transition-colors duration-150 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-headline-lg text-light-on-surface">
              My ሙከራ Account
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              {user.displayName} ({user.email}) · ሙከራVIP Member ({user.vipPoints} pts)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onNewTopUp}
              className="px-4 py-2 rounded-full bg-ding-lime text-ding-lime-ink font-label text-label-lg hover:opacity-90 cursor-pointer"
            >
              New Top-up
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-variant cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>

        {/* Account Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('transactions')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-label text-label-sm transition-colors cursor-pointer ${
              activeTab === 'transactions'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
            }`}
          >
            <span>Transactions ({transactions.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('contacts')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-label text-label-sm transition-colors cursor-pointer ${
              activeTab === 'contacts'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
            }`}
          >
            <Users className="w-4 h-4" aria-hidden="true" />
            <span>Saved Contacts ({savedContacts.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('auto')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-label text-label-sm transition-colors cursor-pointer ${
              activeTab === 'auto'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
            }`}
          >
            <CalendarClock className="w-4 h-4" aria-hidden="true" />
            <span>Auto Top-Ups ({autoTopUps.length})</span>
          </button>
        </div>

        {/* TAB 1: TRANSACTIONS */}
        {activeTab === 'transactions' && (
          <div className="rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Order Ledger
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'topup', 'giftcard', 'esim'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setTxFilter(f)}
                    className={`px-3 py-1 rounded-full font-label text-label-sm cursor-pointer ${
                      txFilter === f
                        ? 'bg-light-surface-variant text-light-primary'
                        : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {f === 'all'
                      ? 'All'
                      : f === 'topup'
                        ? 'Top-ups'
                        : f === 'giftcard'
                          ? 'Gift cards'
                          : 'eSIM'}
                  </button>
                ))}
              </div>
            </div>

            {filteredTxs.length === 0 ? (
              <div className="py-8 text-center flex flex-col items-center gap-3">
                <p className="font-body text-body-md text-light-on-surface-variant">
                  No orders recorded yet. Send your first top-up, gift card, or eSIM to see it here.
                </p>
                <button
                  type="button"
                  onClick={onNewTopUp}
                  className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
                >
                  Send a top-up
                </button>
              </div>
            ) : (
              <div className="divide-y divide-light-outline-variant">
                {filteredTxs.map((tx) => {
                  const countryObj =
                    tx.countryCode in COUNTRIES
                      ? COUNTRIES[tx.countryCode as CountryCode]
                      : null;
                  return (
                    <div
                      key={tx.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        {countryObj ? (
                          <CountryFlag
                            code={countryObj.id}
                            className="w-7 h-5 rounded-sm shrink-0 mt-0.5 border border-black/10"
                          />
                        ) : (
                          <span className="w-7 h-5 rounded-sm bg-light-primary text-light-on-primary font-mono text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                            {tx.productType === 'esim' ? 'SIM' : 'GFT'}
                          </span>
                        )}
                        <div className="min-w-0 flex flex-col gap-0.5">
                          <div className="font-title text-title-md text-light-on-surface truncate">
                            {tx.recipientTarget} · {tx.operatorName}
                          </div>
                          <div className="font-mono text-mono-sm text-light-on-surface-variant flex flex-wrap items-center gap-x-2">
                            <span>{tx.id}</span>
                            <span>·</span>
                            <span>{tx.localValueDisplay}</span>
                            <span>·</span>
                            <span>{tx.createdAtLabel}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            <button
                              type="button"
                              onClick={() => copyDeliveryCode(tx.deliveryCode)}
                              className="inline-flex items-center gap-1 font-mono text-mono-sm text-light-primary hover:underline cursor-pointer"
                            >
                              <span>Code: {tx.deliveryCode}</span>
                              {copiedId === tx.deliveryCode ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                            {tx.promoApplied && (
                              <span className="font-label text-label-sm text-light-secondary">
                                · {tx.promoApplied}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                        {countryObj && tx.productType === 'topup' && (
                          <button
                            type="button"
                            onClick={() =>
                              onRepeatTopUp(
                                countryObj.id,
                                tx.recipientTarget.replace(countryObj.code, '').trim()
                              )
                            }
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-variant cursor-pointer"
                          >
                            <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Repeat</span>
                          </button>
                        )}
                        <span className="font-headline text-title-md text-light-primary tabular-nums">
                          ${tx.amountUsd.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SAVED CONTACTS */}
        {activeTab === 'contacts' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <form
              onSubmit={handleAddContact}
              className="lg:col-span-5 rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-3"
            >
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Add Recipient
              </h2>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Recipient label
                </span>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={contactLabel}
                  onChange={(e) => setContactLabel(e.target.value)}
                  placeholder="e.g. Mom Addis"
                  className="rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Country
                </span>
                <select
                  value={contactCountry}
                  onChange={(e) => setContactCountry(e.target.value as CountryCode)}
                  className="rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                >
                  {COUNTRY_LIST.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.selectLabel}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Phone number ({COUNTRIES[contactCountry].code})
                </span>
                <input
                  type="tel"
                  required
                  minLength={4}
                  maxLength={30}
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder={COUNTRIES[contactCountry].placeholder}
                  className="rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-mono text-body-md text-light-on-surface focus:border-light-primary focus:outline-none tabular-nums"
                />
              </label>

              <button
                type="submit"
                disabled={addingContact}
                className="w-full mt-1 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg flex items-center justify-center gap-1.5 hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{addingContact ? 'Saving...' : 'Save Contact'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-3">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Saved Recipients
              </h2>
              {savedContacts.length === 0 ? (
                <p className="font-body text-body-md text-light-on-surface-variant py-4">
                  No saved contacts yet. Add frequently topped-up numbers for 1-click recharges.
                </p>
              ) : (
                <div className="divide-y divide-light-outline-variant">
                  {savedContacts.map((c) => (
                    <div
                      key={c.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <CountryFlag code={c.countryCode} />
                        <div className="min-w-0">
                          <div className="font-title text-title-md text-light-on-surface truncate">
                            {c.label}
                          </div>
                          <div className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums truncate">
                            {COUNTRIES[c.countryCode].code} {c.phoneNumber} · {c.operatorName}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onRepeatTopUp(c.countryCode, c.phoneNumber)}
                          className="px-3 py-1 rounded-full bg-ding-lime text-ding-lime-ink font-label text-label-sm hover:opacity-90 cursor-pointer"
                        >
                          Top up
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteContact(c.id)}
                          aria-label={`Delete ${c.label}`}
                          className="p-1.5 rounded-full text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/40 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: AUTO TOP-UPS */}
        {activeTab === 'auto' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <form
              onSubmit={handleAddAuto}
              className="lg:col-span-5 rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-3"
            >
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Schedule Auto Top-Up
              </h2>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Recipient name
                </span>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={autoLabel}
                  onChange={(e) => setAutoLabel(e.target.value)}
                  placeholder="e.g. Family Monthly Plan"
                  className="rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Country
                  </span>
                  <select
                    value={autoCountry}
                    onChange={(e) => setAutoCountry(e.target.value as CountryCode)}
                    className="rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  >
                    {COUNTRY_LIST.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Phone number
                  </span>
                  <input
                    type="tel"
                    required
                    minLength={4}
                    maxLength={30}
                    value={autoPhone}
                    onChange={(e) => setAutoPhone(e.target.value)}
                    placeholder={COUNTRIES[autoCountry].placeholder}
                    className="rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-mono text-body-md text-light-on-surface focus:border-light-primary focus:outline-none tabular-nums"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Amount (USD)
                  </span>
                  <select
                    value={autoAmount}
                    onChange={(e) => setAutoAmount(Number(e.target.value))}
                    className="rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-mono text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  >
                    <option value={5}>$5.00</option>
                    <option value={10}>$10.00</option>
                    <option value={20}>$20.00</option>
                    <option value={30}>$30.00</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Repeat every
                  </span>
                  <select
                    value={autoFreq}
                    onChange={(e) => setAutoFreq(Number(e.target.value) as 7 | 14 | 30)}
                    className="rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  >
                    <option value={7}>Every 7 days</option>
                    <option value={14}>Every 14 days</option>
                    <option value={30}>Every 30 days</option>
                  </select>
                </label>
              </div>

              <button
                type="submit"
                disabled={addingAuto}
                className="w-full mt-1 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg flex items-center justify-center gap-1.5 hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
              >
                <CalendarClock className="w-4 h-4" aria-hidden="true" />
                <span>{addingAuto ? 'Scheduling...' : 'Create Schedule'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-3">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Active &amp; Paused Schedules
              </h2>
              {autoTopUps.length === 0 ? (
                <p className="font-body text-body-md text-light-on-surface-variant py-4">
                  No auto top-up schedules yet. Automate recharges every 7, 14, or 30 days.
                </p>
              ) : (
                <div className="divide-y divide-light-outline-variant">
                  {autoTopUps.map((sched) => (
                    <div
                      key={sched.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <CountryFlag code={sched.countryCode} />
                        <div className="min-w-0">
                          <div className="font-title text-title-md text-light-on-surface truncate">
                            {sched.recipientLabel} · ${sched.amountUsd.toFixed(2)}
                          </div>
                          <div className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums truncate">
                            {COUNTRIES[sched.countryCode].code} {sched.phoneNumber} · Every{' '}
                            {sched.frequencyDays}d · {sched.status === 'active' ? 'Active' : 'Paused'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            onToggleAutoTopUp(
                              sched.id,
                              sched.status === 'active' ? 'paused' : 'active'
                            )
                          }
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-variant cursor-pointer"
                        >
                          {sched.status === 'active' ? (
                            <>
                              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Pause</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Resume</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteAutoTopUp(sched.id)}
                          aria-label={`Delete schedule ${sched.recipientLabel}`}
                          className="p-1.5 rounded-full text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/40 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
