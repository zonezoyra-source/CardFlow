import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Loader2,
  Lock,
  Printer,
  Radio,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import {
  COUNTRIES,
  COUNTRY_LIST,
  CountryCode,
  PaymentMethod,
  ProductType,
  SavedContact,
  TransactionRecord,
} from '../data/dingData';
import { CreateOrderInput } from '../lib/firestoreService';
import { CardBrandLogo, CountryFlag, EmvChipIcon, PaymentMethodIcon } from './BrandVisuals';

interface TopUpWidgetProps {
  selectedCountry: CountryCode;
  phoneNumber: string;
  selectedProduct: ProductType;
  isSignedIn: boolean;
  savedContacts: SavedContact[];
  activePromo: string | null;
  onClearPromo: () => void;
  onCountryChange: (code: CountryCode) => void;
  onPhoneChange: (phone: string) => void;
  onProductChange: (product: ProductType) => void;
  onRequestSignIn: () => void;
  onCreateOrder: (input: CreateOrderInput) => Promise<TransactionRecord>;
  onSaveContact: (input: {
    label: string;
    countryCode: CountryCode;
    phoneNumber: string;
    operatorName: string;
  }) => Promise<void>;
}

const AMOUNT_OPTIONS = [5, 10, 20, 30] as const;
const PAYMENT_METHODS: Array<{ method: PaymentMethod; label: string }> = [
  { method: 'Visa / Card', label: 'Card' },
  { method: 'PayPal', label: 'PayPal' },
  { method: 'Apple Pay', label: 'Apple Pay' },
  { method: 'Google Pay', label: 'G Pay' },
];

export const TopUpWidget: React.FC<TopUpWidgetProps> = ({
  selectedCountry,
  phoneNumber,
  selectedProduct,
  isSignedIn,
  savedContacts,
  activePromo,
  onClearPromo,
  onCountryChange,
  onPhoneChange,
  onProductChange,
  onRequestSignIn,
  onCreateOrder,
  onSaveContact,
}) => {
  const [step, setStep] = useState<'form' | 'checkout' | 'receipt'>('form');
  const [selectedUsd, setSelectedUsd] = useState<number>(10);
  const [selectedPay, setSelectedPay] = useState<PaymentMethod>('Visa / Card');
  const [submitting, setSubmitting] = useState(false);

  // Card checkout fields
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardZip, setCardZip] = useState('');
  const [cardError, setCardError] = useState<string | null>(null);

  // Receipt info & quick save contact
  const [receiptTx, setReceiptTx] = useState<TransactionRecord | null>(null);
  const [copiedTx, setCopiedTx] = useState(false);
  const [contactLabel, setContactLabel] = useState('');
  const [savingContact, setSavingContact] = useState(false);
  const [contactSaved, setContactSaved] = useState(false);

  const country = COUNTRIES[selectedCountry];
  const convertedAmount = Math.round(selectedUsd * country.rate).toLocaleString();

  const getLocalAmountLabel = (usd: number) => {
    if (selectedProduct === 'esim') {
      if (usd === 5) return '1 GB · 7d';
      if (usd === 10) return '3 GB · 15d';
      if (usd === 20) return '5 GB · 30d';
      return '10 GB · 30d';
    }
    const val = Math.round(usd * country.rate).toLocaleString();
    return usd === 30 && selectedProduct === 'topup' ? '5 GB Data' : `${val} ${country.currency}`;
  };

  const esimSizeLabel =
    selectedUsd === 5 ? '1 GB' : selectedUsd === 10 ? '3 GB' : selectedUsd === 20 ? '5 GB' : '10 GB';

  const operatorBadgeText =
    selectedProduct === 'esim'
      ? 'ሙከራ Global eSIM'
      : selectedProduct === 'giftcards'
        ? 'Digital Gift Card'
        : country.operator;

  const widgetHeading =
    selectedProduct === 'topup'
      ? 'Ready to send a top-up?'
      : selectedProduct === 'giftcards'
        ? 'Send an instant gift card'
        : 'Get a global eSIM data plan';

  const rawCardDigits = cardNumber.replace(/\D/g, '');
  const detectedBrand: 'VISA' | 'MASTERCARD' | 'AMEX' | 'DEFAULT' = rawCardDigits.startsWith('4')
    ? 'VISA'
    : rawCardDigits.startsWith('5') || rawCardDigits.startsWith('2')
      ? 'MASTERCARD'
      : rawCardDigits.startsWith('3')
        ? 'AMEX'
        : 'DEFAULT';

  const cardBrandLabel = detectedBrand === 'DEFAULT' ? 'VISA / MC / AMEX' : detectedBrand;

  const formattedPreviewNumber = !rawCardDigits
    ? '4532 •••• •••• 9010'
    : rawCardDigits
        .padEnd(16, '•')
        .replace(/(.{4})/g, '$1 ')
        .trim();

  const handleCardNumberInput = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    const formatted = digits.replace(/(.{4})/g, '$1 ').trim();
    setCardNumber(formatted);
    if (cardError) setCardError(null);
  };

  const handleCardExpiryInput = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    const formatted = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    setCardExpiry(formatted);
    if (cardError) setCardError(null);
  };

  const fillBetaTestCard = () => {
    setCardName('Mukera Beta Tester');
    setCardNumber('4532 1234 5678 9010');
    setCardExpiry('12/28');
    setCardCvv('424');
    setCardZip('10001');
    setCardError(null);
  };

  const handleProceedToCheckout = () => {
    setCardError(null);
    setStep('checkout');
  };

  const handleConfirmPayment = async () => {
    if (!isSignedIn) {
      onRequestSignIn();
      return;
    }

    let paySummary: string = selectedPay;

    if (selectedPay === 'Visa / Card') {
      const holder = cardName.trim();
      const digits = cardNumber.replace(/\D/g, '');
      const exp = cardExpiry.trim();
      const cvv = cardCvv.trim();
      if (!holder || digits.length < 13 || exp.length < 5 || cvv.length < 3) {
        setCardError(
          'Please enter a valid cardholder name, 13–16 digit card number, expiry (MM/YY), and CVV.'
        );
        return;
      }
      setCardError(null);
      const label = detectedBrand === 'DEFAULT' ? 'VISA' : detectedBrand;
      paySummary = `${label} •••• ${digits.slice(-4)}`;
    }

    const num = phoneNumber.trim() || country.placeholder;
    const txId = `DNG-${Math.floor(100000 + Math.random() * 900000)}`;
    const productTypeMapped: 'topup' | 'giftcard' | 'esim' =
      selectedProduct === 'giftcards' ? 'giftcard' : selectedProduct;

    const targetOperator =
      selectedProduct === 'esim'
        ? 'ሙከራ Global eSIM'
        : selectedProduct === 'giftcards'
          ? 'Digital Gift Card'
          : country.operator;

    const localValue =
      selectedProduct === 'esim'
        ? `${esimSizeLabel} eSIM`
        : `${convertedAmount} ${country.currency}`;

    const deliveryCode =
      selectedProduct === 'esim'
        ? `LPA:1$mukera.esim$${txId}`
        : selectedProduct === 'giftcards'
          ? `MKR-GIFT-${Math.floor(1000 + Math.random() * 9000)}`
          : `CARRIER-OK-${txId.slice(-4)}`;

    setSubmitting(true);
    try {
      const created = await onCreateOrder({
        id: txId,
        productType: productTypeMapped,
        countryCode: selectedCountry,
        recipientTarget: `${country.code} ${num}`,
        operatorName: targetOperator,
        amountUsd: selectedUsd,
        localValueDisplay: localValue,
        paymentMethod: paySummary,
        status: selectedProduct === 'esim' ? 'active' : 'delivered',
        deliveryCode,
        promoApplied: activePromo ?? '',
      });
      setReceiptTx(created);
      setCopiedTx(false);
      setContactSaved(false);
      setContactLabel('');
      setStep('receipt');
    } catch {
      setCardError('Unable to complete transaction. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveReceiptContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn || !contactLabel.trim()) return;
    setSavingContact(true);
    try {
      await onSaveContact({
        label: contactLabel.trim(),
        countryCode: selectedCountry,
        phoneNumber: phoneNumber.trim() || country.placeholder,
        operatorName: country.operator,
      });
      setContactSaved(true);
    } finally {
      setSavingContact(false);
    }
  };

  const copyTxId = () => {
    if (!receiptTx) return;
    navigator.clipboard?.writeText(receiptTx.id).catch(() => {});
    setCopiedTx(true);
    setTimeout(() => setCopiedTx(false), 2000);
  };

  const effectivePhone = phoneNumber.trim() || country.placeholder;

  return (
    <div id="topup-widget" className="lg:col-span-6">
      <div className="rounded-[24px] bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant p-6 flex flex-col gap-5 shadow-sm">
        {/* Product Tabs */}
        <div
          role="tablist"
          aria-label="ሙከራ products"
          className="grid grid-cols-3 p-1 rounded-full bg-light-surface-container border border-light-outline-variant"
        >
          {(
            [
              { id: 'topup', label: 'Top-up' },
              { id: 'giftcards', label: 'Gift cards' },
              { id: 'esim', label: 'eSIM' },
            ] as Array<{ id: ProductType; label: string }>
          ).map((tab) => {
            const active = selectedProduct === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  onProductChange(tab.id);
                  if (step === 'receipt') setStep('form');
                }}
                className={`py-2 px-3 rounded-full font-label text-label-lg whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Active Promo Indicator */}
        {activePromo && step !== 'receipt' && (
          <div className="rounded-[12px] bg-light-secondary-container text-light-on-secondary-container px-3 py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-label text-label-sm truncate">
                Promo applied: {activePromo}
              </span>
            </div>
            <button
              type="button"
              onClick={onClearPromo}
              aria-label="Remove promotion"
              className="p-0.5 rounded hover:bg-black/10 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 1-3: FORM VIEW */}
        {step === 'form' && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                {widgetHeading}
              </h2>
              <span className="px-3 py-1 rounded-full bg-light-surface-variant text-light-primary font-label text-label-sm whitespace-nowrap shrink-0">
                {operatorBadgeText}
              </span>
            </div>

            {/* Saved Contacts Quick-Pick */}
            {savedContacts.length > 0 && selectedProduct === 'topup' && (
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Saved recipients
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {savedContacts.slice(0, 4).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        onCountryChange(c.countryCode);
                        onPhoneChange(c.phoneNumber);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary font-label text-label-sm text-light-on-surface transition-colors cursor-pointer"
                    >
                      <CountryFlag code={c.countryCode} className="w-4 h-3 rounded-xs shrink-0" />
                      <span>{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 1: Country + Phone Number */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="phone-input"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                Select country &amp; enter phone number
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <div className="sm:col-span-5 relative flex items-center">
                  <span
                    className="absolute left-3 pointer-events-none inline-flex items-center"
                    aria-hidden="true"
                  >
                    <CountryFlag code={selectedCountry} />
                  </span>
                  <select
                    id="country-select"
                    aria-label="Country"
                    value={selectedCountry}
                    onChange={(e) => onCountryChange(e.target.value as CountryCode)}
                    className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md pl-12 pr-3 py-3 focus:border-light-primary focus:outline-none cursor-pointer"
                  >
                    {COUNTRY_LIST.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.selectLabel}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-7 relative flex items-center">
                  <span className="absolute left-3 font-mono text-mono-sm text-light-on-surface-variant tabular-nums pointer-events-none">
                    {country.code}
                  </span>
                  <input
                    id="phone-input"
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => onPhoneChange(e.target.value)}
                    placeholder={country.placeholder}
                    className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-mono text-body-md pl-14 pr-3 py-3 focus:border-light-primary focus:outline-none tabular-nums"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Select Amount / Plan */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {selectedProduct === 'esim' ? 'Select eSIM plan' : 'Select top-up amount'}
                </span>
                <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                  {selectedProduct === 'esim'
                    ? `Plan: ${esimSizeLabel} eSIM`
                    : `Receives ≈ ${convertedAmount} ${country.currency}`}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {AMOUNT_OPTIONS.map((usd) => {
                  const pressed = selectedUsd === usd;
                  return (
                    <button
                      key={usd}
                      type="button"
                      aria-pressed={pressed}
                      onClick={() => setSelectedUsd(usd)}
                      className={`py-3 px-2 rounded-[12px] flex flex-col items-center gap-1 transition-colors duration-150 cursor-pointer ${
                        pressed
                          ? 'border-2 border-light-primary bg-light-surface-variant text-light-primary'
                          : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                      }`}
                    >
                      <span className="font-headline text-title-md tabular-nums">${usd}</span>
                      <span
                        className={`font-mono text-mono-sm tabular-nums ${
                          pressed ? 'text-light-primary' : 'text-light-on-surface-variant'
                        }`}
                      >
                        {getLocalAmountLabel(usd)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Payment Method & Submit */}
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Payment method
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PAYMENT_METHODS.map(({ method, label }) => {
                  const pressed = selectedPay === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      aria-pressed={pressed}
                      onClick={() => setSelectedPay(method)}
                      className={`py-2 px-2 rounded-[12px] font-label text-label-sm flex items-center justify-center gap-1.5 transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                        pressed
                          ? 'border-2 border-light-primary bg-light-surface-variant text-light-primary'
                          : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                      }`}
                    >
                      <PaymentMethodIcon method={method} />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleProceedToCheckout}
              className="w-full py-3.5 px-5 rounded-full bg-ding-lime text-ding-lime-ink font-label text-label-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity duration-150 cursor-pointer"
            >
              <span>Continue to Payment · ${selectedUsd}.00</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>

            <p className="font-label text-label-sm text-light-on-surface-variant text-center">
              Protected by Trustwave 128-bit SSL Encryption · Instant 3-second delivery
            </p>
          </div>
        )}

        {/* STEP 4: CHECKOUT VIEW */}
        {step === 'checkout' && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setStep('form')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-variant transition-colors duration-150 cursor-pointer disabled:opacity-50"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back</span>
              </button>
              <div className="flex items-center gap-2">
                {selectedPay === 'Visa / Card' && (
                  <button
                    type="button"
                    onClick={fillBetaTestCard}
                    className="px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-variant cursor-pointer"
                  >
                    Fill test card
                  </button>
                )}
                <span className="px-3 py-1 rounded-full bg-light-surface-variant text-light-primary font-label text-label-sm">
                  {selectedPay}
                </span>
              </div>
            </div>

            {/* Order Summary Box */}
            <div className="rounded-[12px] bg-light-surface-container-low border border-light-outline-variant p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <CountryFlag code={selectedCountry} />
                <div className="flex flex-col min-w-0">
                  <span className="font-title text-title-md text-light-on-surface truncate tabular-nums">
                    {country.code} {effectivePhone}
                  </span>
                  <span className="font-body text-body-md text-light-on-surface-variant truncate">
                    {selectedProduct === 'esim'
                      ? `ሙከራ Global eSIM · ${esimSizeLabel}`
                      : `${country.operator} · ${convertedAmount} ${country.currency}`}
                  </span>
                </div>
              </div>
              <span className="font-display text-headline-md text-light-primary tabular-nums shrink-0">
                ${selectedUsd}.00
              </span>
            </div>

            {selectedPay === 'Visa / Card' ? (
              <div className="flex flex-col gap-3">
                {/* Live Virtual Card Preview */}
                <div className="rounded-[16px] bg-light-primary text-light-on-primary p-4 flex flex-col justify-between gap-5 border border-light-primary-container">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <EmvChipIcon />
                      <Radio
                        className="w-5 h-5 text-light-on-primary-container rotate-90"
                        aria-hidden="true"
                      />
                    </div>
                    <CardBrandLogo brand={detectedBrand} />
                  </div>

                  <div className="font-mono text-headline-md tracking-widest text-light-on-primary tabular-nums">
                    {formattedPreviewNumber}
                  </div>

                  <div className="flex items-end justify-between gap-3">
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-sm text-light-on-primary-container">
                        CARD HOLDER
                      </span>
                      <span className="font-label text-label-lg text-light-on-primary uppercase truncate">
                        {cardName.trim() ? cardName.trim().toUpperCase() : 'MUKERA'}
                      </span>
                    </div>
                    <div className="flex flex-col items-end shrink-0">
                      <span className="font-label text-label-sm text-light-on-primary-container">
                        EXPIRES
                      </span>
                      <span className="font-mono text-label-lg text-light-on-primary tabular-nums">
                        {cardExpiry || '12/28'}
                      </span>
                    </div>
                  </div>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Cardholder name
                  </span>
                  <input
                    type="text"
                    value={cardName}
                    onChange={(e) => {
                      setCardName(e.target.value);
                      if (cardError) setCardError(null);
                    }}
                    placeholder="Mukera"
                    className="rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Card number
                    </span>
                    <span className="font-mono text-mono-sm text-light-primary">
                      {cardBrandLabel}
                    </span>
                  </div>
                  <div className="relative flex items-center">
                    <CreditCard
                      className="w-5 h-5 text-light-on-surface-variant absolute left-3 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => handleCardNumberInput(e.target.value)}
                      placeholder="4532 1234 5678 9010"
                      className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant pl-10 pr-3 py-2 font-mono text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                    />
                  </div>
                </label>

                <div className="grid grid-cols-3 gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Expiry
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => handleCardExpiryInput(e.target.value)}
                      placeholder="MM/YY"
                      className="rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-mono text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      CVV
                    </span>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => {
                        setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4));
                        if (cardError) setCardError(null);
                      }}
                      placeholder="123"
                      className="rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-mono text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      ZIP / Postal
                    </span>
                    <input
                      type="text"
                      maxLength={10}
                      value={cardZip}
                      onChange={(e) => setCardZip(e.target.value)}
                      placeholder="20001"
                      className="rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-mono text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                    />
                  </label>
                </div>
              </div>
            ) : (
              <div className="rounded-[12px] bg-light-surface-container-low border border-light-outline-variant p-4 flex items-center gap-3">
                <Wallet className="w-6 h-6 text-light-primary shrink-0" aria-hidden="true" />
                <span className="font-body text-body-md text-light-on-surface">
                  Authorize ${selectedUsd}.00 instant payment via {selectedPay}.
                </span>
              </div>
            )}

            {cardError && (
              <p role="alert" className="font-label text-label-sm text-light-error">
                {cardError}
              </p>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirmPayment}
              className="w-full py-3.5 px-5 rounded-full bg-ding-lime text-ding-lime-ink font-label text-label-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity duration-150 cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              ) : (
                <Lock className="w-5 h-5" aria-hidden="true" />
              )}
              <span>
                {!isSignedIn
                  ? `Sign In & Pay $${selectedUsd}.00`
                  : submitting
                    ? 'Processing & Saving Order...'
                    : `Pay $${selectedUsd}.00 & Send Top-Up`}
              </span>
            </button>

            <p className="font-label text-label-sm text-light-on-surface-variant text-center">
              Beta checkout simulation · Orders &amp; +15 ሙከራVIP points are saved live to your
              account
            </p>
          </div>
        )}

        {/* RECEIPT VIEW */}
        {step === 'receipt' && receiptTx && (
          <div className="flex flex-col items-center text-center gap-4 py-2">
            <div className="w-full flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep('form')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-variant transition-colors duration-150 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Done</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-variant transition-colors duration-150 cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Print receipt</span>
              </button>
            </div>

            <div className="w-14 h-14 rounded-full bg-ding-lime text-ding-lime-ink flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
            </div>

            <h3 className="font-headline text-headline-md text-light-on-surface">
              Top-up delivered in 2.4s!
            </h3>

            <p className="font-body text-body-md text-light-on-surface-variant max-w-sm">
              ${receiptTx.amountUsd.toFixed(2)} ({receiptTx.localValueDisplay}) delivered to{' '}
              {receiptTx.recipientTarget} via {receiptTx.operatorName}. +15 ሙከራVIP points earned.
            </p>

            <div className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-2 text-left">
              <div className="flex items-center justify-between font-mono text-mono-sm gap-2">
                <span className="text-light-on-surface-variant">Transaction ID</span>
                <button
                  type="button"
                  onClick={copyTxId}
                  className="inline-flex items-center gap-1 text-light-primary hover:underline cursor-pointer tabular-nums"
                >
                  <span>{receiptTx.id}</span>
                  {copiedTx ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <div className="flex justify-between font-mono text-mono-sm">
                <span className="text-light-on-surface-variant">Confirmation</span>
                <span className="text-light-on-surface tabular-nums">{receiptTx.deliveryCode}</span>
              </div>
              <div className="flex justify-between font-mono text-mono-sm">
                <span className="text-light-on-surface-variant">Payment</span>
                <span className="text-light-on-surface">{receiptTx.paymentMethod}</span>
              </div>
              {receiptTx.promoApplied && (
                <div className="flex justify-between font-mono text-mono-sm">
                  <span className="text-light-on-surface-variant">Bonus Applied</span>
                  <span className="text-light-secondary">{receiptTx.promoApplied}</span>
                </div>
              )}
            </div>

            {/* Quick Save Recipient */}
            {selectedProduct === 'topup' && !contactSaved && (
              <form
                onSubmit={handleSaveReceiptContact}
                className="w-full flex items-center gap-2 pt-1"
              >
                <input
                  type="text"
                  value={contactLabel}
                  onChange={(e) => setContactLabel(e.target.value)}
                  maxLength={60}
                  placeholder="Save recipient name (e.g. Mom)"
                  aria-label="Recipient name"
                  className="flex-1 rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={savingContact || !contactLabel.trim()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[12px] bg-light-surface-variant text-light-primary font-label text-label-sm hover:opacity-90 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  <BookmarkPlus className="w-4 h-4" aria-hidden="true" />
                  <span>{savingContact ? 'Saving...' : 'Save'}</span>
                </button>
              </form>
            )}
            {contactSaved && (
              <p className="font-label text-label-sm text-light-secondary">
                Recipient saved to your account for 1-click repeat top-ups.
              </p>
            )}

            <button
              type="button"
              onClick={() => setStep('form')}
              className="w-full py-3.5 px-5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
            >
              Send another top-up
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
