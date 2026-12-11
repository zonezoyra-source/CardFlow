import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Smartphone, Star, Store } from 'lucide-react';
import {
  COUNTRIES,
  CountryCode,
  FAQS,
  I18N,
  LanguageCode,
  POPULAR_COUNTRIES,
  ProductType,
  SavedContact,
  TransactionRecord,
} from '../data/dingData';
import { CreateOrderInput } from '../lib/firestoreService';
import { CountryFlag } from './BrandVisuals';
import { TopUpWidget } from './TopUpWidget';

interface HomeViewProps {
  language: LanguageCode;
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
  onPickCountry: (code: CountryCode) => void;
  onRequestSignIn: () => void;
  onCreateOrder: (input: CreateOrderInput) => Promise<TransactionRecord>;
  onSaveContact: (input: {
    label: string;
    countryCode: CountryCode;
    phoneNumber: string;
    operatorName: string;
  }) => Promise<void>;
}

export const HomeView: React.FC<HomeViewProps> = ({
  language,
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
  onPickCountry,
  onRequestSignIn,
  onCreateOrder,
  onSaveContact,
}) => {
  const [openFaqId, setOpenFaqId] = useState<string>('faq-1');
  const [imgFailed, setImgFailed] = useState(false);

  const dict = I18N[language];

  const scrollToWidget = () => {
    const el = document.getElementById('topup-widget');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="view-home">
      {/* Hero Section */}
      <section id="top" className="bg-light-primary text-light-on-primary py-12">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-light-primary-container border border-light-on-primary-container">
              <Star
                className="w-4 h-4 text-ding-lime fill-ding-lime shrink-0"
                aria-hidden="true"
              />
              <span className="font-label text-label-sm text-light-on-primary tabular-nums">
                Excellent 4.8 on SmartCustomer · 150+ Countries
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-primary text-balance">
              {dict.hero_title}
            </h1>

            <p className="font-body text-body-lg text-light-on-primary-container max-w-prose text-pretty">
              {dict.hero_sub}
            </p>

            <div className="grid grid-cols-3 gap-3 pt-2 max-w-md">
              <div className="flex flex-col gap-1">
                <span className="font-display text-headline-md text-ding-lime tabular-nums">
                  3 sec
                </span>
                <span className="font-body text-body-md text-light-on-primary-container">
                  Instant delivery
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-display text-headline-md text-ding-lime tabular-nums">
                  700+
                </span>
                <span className="font-body text-body-md text-light-on-primary-container">
                  Mobile operators
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-display text-headline-md text-ding-lime tabular-nums">
                  150+
                </span>
                <span className="font-body text-body-md text-light-on-primary-container">
                  Countries covered
                </span>
              </div>
            </div>
          </div>

          {/* Right Interactive Top-Up Widget */}
          <TopUpWidget
            selectedCountry={selectedCountry}
            phoneNumber={phoneNumber}
            selectedProduct={selectedProduct}
            isSignedIn={isSignedIn}
            savedContacts={savedContacts}
            activePromo={activePromo}
            onClearPromo={onClearPromo}
            onCountryChange={onCountryChange}
            onPhoneChange={onPhoneChange}
            onProductChange={onProductChange}
            onRequestSignIn={onRequestSignIn}
            onCreateOrder={onCreateOrder}
            onSaveContact={onSaveContact}
          />
        </div>
      </section>

      {/* Popular Countries & Operators */}
      <section id="countries" className="py-12 bg-light-surface">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                Popular countries &amp; operators
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Select any destination to pre-fill the instant recharge form above.
              </p>
            </div>
            <span className="font-label text-label-lg text-light-primary">
              150+ countries · 700+ operators
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 items-stretch">
            {POPULAR_COUNTRIES.map(({ code, operators }) => {
              const info = COUNTRIES[code];
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onPickCountry(code)}
                  className="h-full rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col items-start gap-2 hover:border-light-primary transition-colors duration-150 text-left cursor-pointer"
                >
                  <CountryFlag code={code} />
                  <div className="flex flex-col gap-0.5">
                    <span className="font-title text-title-md text-light-on-surface">
                      {info.name}
                    </span>
                    <span className="font-body text-body-md text-light-on-surface-variant">
                      {operators}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* How to Send a Top-Up in 3 Quick Steps */}
      <section
        id="how-it-works"
        className="py-12 bg-light-surface-container-low border-y border-light-outline-variant"
      >
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              How to send a top-up online
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Three quick steps on any device, received in under 3 seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            <article className="h-full rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-3">
              <div className="w-10 h-10 rounded-full bg-ding-lime text-ding-lime-ink flex items-center justify-center font-headline text-title-md">
                1
              </div>
              <h3 className="font-headline text-title-md text-light-on-surface">
                Select country &amp; number
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Choose the destination country and enter the prepaid phone number you want to
                recharge.
              </p>
            </article>

            <article className="h-full rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-3">
              <div className="w-10 h-10 rounded-full bg-ding-lime text-ding-lime-ink flex items-center justify-center font-headline text-title-md">
                2
              </div>
              <h3 className="font-headline text-title-md text-light-on-surface">
                Pick credit or data plan
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Select an airtime amount or mobile data bundle with transparent local currency
                conversion.
              </p>
            </article>

            <article className="h-full rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-3">
              <div className="w-10 h-10 rounded-full bg-ding-lime text-ding-lime-ink flex items-center justify-center font-headline text-title-md">
                3
              </div>
              <h3 className="font-headline text-title-md text-light-on-surface">
                Pay &amp; deliver in 3 seconds
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Pay safely with Card, PayPal, Apple Pay, or Google Pay. The recharge arrives
                instantly.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Get the ሙከራ App + ሙከራVIP */}
      <section className="py-12 bg-light-surface">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 flex flex-col gap-4">
            <span className="self-start px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
              ሙከራVIP · Earn points on every top-up
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              Top-up wherever, whenever
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose">
              Get the ሙከራ App for the fastest, easiest way to top-up any phone, schedule auto
              top-ups every 7, 14, or 30 days, and unlock exclusive ሙከራVIP discounts.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={scrollToWidget}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
              >
                <Smartphone className="w-5 h-5" aria-hidden="true" />
                <span>iOS App Store</span>
              </button>
              <button
                type="button"
                onClick={scrollToWidget}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container transition-colors duration-150 cursor-pointer"
              >
                <Store className="w-5 h-5" aria-hidden="true" />
                <span>Google Play</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-[24px] overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/ding_app_showcase_1796973489384.jpg"
                  alt="ሙከራ mobile app interface preview"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-72 object-cover"
                />
              ) : (
                <div className="w-full h-72 bg-gradient-to-br from-light-primary to-light-primary-container text-light-on-primary p-6 flex flex-col items-center justify-center gap-3 text-center">
                  <div className="w-12 h-12 rounded-full bg-ding-lime text-ding-lime-ink flex items-center justify-center">
                    <Smartphone className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <p className="font-headline text-headline-md">ሙከራ Mobile App</p>
                  <p className="font-body text-body-md text-light-on-primary-container max-w-xs">
                    Schedule auto top-ups and earn ሙከራVIP rewards on every recharge.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section
        id="faq"
        className="py-12 bg-light-surface-container-low border-t border-light-outline-variant"
      >
        <div className="max-w-[900px] mx-auto px-6 flex flex-col gap-6">
          <h2 className="font-headline text-headline-lg text-light-on-surface text-center">
            Have a question about sending mobile recharge with ሙከራ?
          </h2>

          <div className="divide-y divide-light-outline-variant rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant">
            {FAQS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id} className="p-4 flex flex-col gap-2">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={item.id}
                    onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                    className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <span className="font-title text-title-md text-light-on-surface">
                      {item.question}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown
                        className="w-5 h-5 text-light-primary shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                  {isOpen && (
                    <p
                      id={item.id}
                      className="font-body text-body-md text-light-on-surface-variant"
                    >
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
