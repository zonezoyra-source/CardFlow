import React from 'react';
import { ViewName } from '../data/dingData';

interface FooterProps {
  onNavigate: (view: ViewName, scrollTargetId?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => (
  <footer className="bg-light-primary text-light-on-primary py-12">
    <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-ding-lime text-ding-lime-ink flex items-center justify-center font-display font-extrabold">
            ሙ
          </span>
          <span className="font-display text-headline-md font-extrabold">ሙከራ</span>
        </div>
        <p className="font-body text-body-md text-light-on-primary-container">
          A little goes a long way. Protected by Trustwave. Secure 128-bit SSL Encrypted.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <span className="font-label text-label-lg text-light-on-primary">Products</span>
        <button
          type="button"
          onClick={() => onNavigate('home', 'topup-widget')}
          className="text-left font-body text-body-md text-light-on-primary-container hover:text-light-on-primary cursor-pointer"
        >
          Send top-up
        </button>
        <button
          type="button"
          onClick={() => onNavigate('giftcards')}
          className="text-left font-body text-body-md text-light-on-primary-container hover:text-light-on-primary cursor-pointer"
        >
          Gift cards
        </button>
        <button
          type="button"
          onClick={() => onNavigate('esim')}
          className="text-left font-body text-body-md text-light-on-primary-container hover:text-light-on-primary cursor-pointer"
        >
          Global eSIM
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <span className="font-label text-label-lg text-light-on-primary">Explore</span>
        <button
          type="button"
          onClick={() => onNavigate('countries')}
          className="text-left font-body text-body-md text-light-on-primary-container hover:text-light-on-primary cursor-pointer"
        >
          Countries &amp; Operators
        </button>
        <button
          type="button"
          onClick={() => onNavigate('promotions')}
          className="text-left font-body text-body-md text-light-on-primary-container hover:text-light-on-primary cursor-pointer"
        >
          Promotions
        </button>
        <button
          type="button"
          onClick={() => onNavigate('help')}
          className="text-left font-body text-body-md text-light-on-primary-container hover:text-light-on-primary cursor-pointer"
        >
          Terms &amp; Privacy
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <span className="font-label text-label-lg text-light-on-primary">Help</span>
        <button
          type="button"
          onClick={() => onNavigate('help')}
          className="text-left font-body text-body-md text-light-on-primary-container hover:text-light-on-primary cursor-pointer"
        >
          Support centre
        </button>
        <button
          type="button"
          onClick={() => onNavigate('help')}
          className="text-left font-body text-body-md text-light-on-primary-container hover:text-light-on-primary cursor-pointer"
        >
          Live chat
        </button>
        <span className="font-mono text-mono-sm text-light-on-primary-container pt-2">
          © Ezetop 2026. All rights reserved.
        </span>
      </div>
    </div>
  </footer>
);
