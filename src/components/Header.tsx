import React, { useState } from 'react';
import { Globe, Menu, UserCircle, X } from 'lucide-react';
import { I18N, LanguageCode, UserProfileRecord, ViewName } from '../data/dingData';

interface HeaderProps {
  currentView: ViewName;
  language: LanguageCode;
  user: UserProfileRecord | null;
  authReady: boolean;
  onNavigate: (view: ViewName, scrollTargetId?: string) => void;
  onLanguageChange: (lang: LanguageCode) => void;
  onOpenSignIn: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  language,
  user,
  authReady,
  onNavigate,
  onLanguageChange,
  onOpenSignIn,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dict = I18N[language];

  const handleNav = (view: ViewName, scrollTargetId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(view, scrollTargetId);
  };

  const navLinkClass = (view: ViewName) =>
    `font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 ${
      currentView === view
        ? 'text-ding-lime'
        : 'text-light-on-primary-container hover:text-light-on-primary'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-light-primary text-light-on-primary border-b border-light-primary-container">
      <div className="max-w-[1200px] mx-auto px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex items-center gap-2 text-light-on-primary whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="ሙከራ Home"
          >
            <span className="w-9 h-9 rounded-full bg-ding-lime text-ding-lime-ink flex items-center justify-center font-display font-extrabold text-headline-md">
              ሙ
            </span>
            <span className="font-display text-headline-md font-extrabold tracking-tight">
              ሙከራ
            </span>
          </button>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className={`${navLinkClass('home')} cursor-pointer`}
            >
              {dict.nav_topup}
            </button>
            <button
              type="button"
              onClick={() => handleNav('countries')}
              className={`${navLinkClass('countries')} cursor-pointer`}
            >
              {dict.nav_countries}
            </button>
            <button
              type="button"
              onClick={() => handleNav('promotions')}
              className={`${navLinkClass('promotions')} cursor-pointer`}
            >
              {dict.nav_promos}
            </button>
            <button
              type="button"
              onClick={() => handleNav('giftcards')}
              className={`inline-flex items-center gap-1.5 cursor-pointer ${navLinkClass('giftcards')}`}
            >
              <span>{dict.nav_giftcards}</span>
              <span className="px-2 py-0.5 rounded-full bg-ding-lime text-ding-lime-ink font-label text-label-sm">
                New
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleNav('esim')}
              className={`inline-flex items-center gap-1.5 cursor-pointer ${navLinkClass('esim')}`}
            >
              <span>eSIM</span>
              <span className="px-2 py-0.5 rounded-full bg-ding-lime text-ding-lime-ink font-label text-label-sm">
                New
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleNav('help')}
              className={`${navLinkClass('help')} cursor-pointer`}
            >
              {dict.nav_help}
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-primary-container text-light-on-primary border border-light-on-primary-container">
            <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
              className="bg-transparent border-0 text-light-on-primary font-label text-label-sm focus:ring-0 p-0 pr-1 cursor-pointer focus:outline-none"
            >
              <option value="EN" className="text-light-on-surface bg-white">
                EN
              </option>
              <option value="AM" className="text-light-on-surface bg-white">
                አማርኛ
              </option>
              <option value="ES" className="text-light-on-surface bg-white">
                Español
              </option>
              <option value="FR" className="text-light-on-surface bg-white">
                Français
              </option>
              <option value="AR" className="text-light-on-surface bg-white">
                العربية
              </option>
            </select>
          </div>

          {!authReady ? (
            <span className="px-3 py-2 font-label text-label-sm text-light-on-primary-container whitespace-nowrap shrink-0">
              ...
            </span>
          ) : !user ? (
            <button
              type="button"
              onClick={onOpenSignIn}
              className="px-3 py-2 rounded-full font-label text-label-lg text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {dict.nav_signin}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('account')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-primary-container text-light-on-primary border border-light-on-primary-container font-label text-label-sm hover:border-ding-lime transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserCircle className="w-4 h-4 text-ding-lime shrink-0" aria-hidden="true" />
              <span className="max-w-[110px] truncate">{user.displayName}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNav('home', 'topup-widget')}
            className="hidden sm:inline-flex px-4 py-2 rounded-full bg-ding-lime text-ding-lime-ink font-label text-label-lg hover:opacity-90 transition-opacity duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {dict.nav_cta}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg text-light-on-primary hover:bg-light-primary-container transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-light-primary-container bg-light-primary px-6 py-4 flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="text-left px-3 py-2 rounded-lg hover:bg-light-primary-container font-label text-label-lg"
            >
              {dict.nav_topup}
            </button>
            <button
              type="button"
              onClick={() => handleNav('countries')}
              className="text-left px-3 py-2 rounded-lg hover:bg-light-primary-container font-label text-label-lg"
            >
              {dict.nav_countries}
            </button>
            <button
              type="button"
              onClick={() => handleNav('promotions')}
              className="text-left px-3 py-2 rounded-lg hover:bg-light-primary-container font-label text-label-lg"
            >
              {dict.nav_promos}
            </button>
            <button
              type="button"
              onClick={() => handleNav('giftcards')}
              className="text-left px-3 py-2 rounded-lg hover:bg-light-primary-container font-label text-label-lg"
            >
              {dict.nav_giftcards}
            </button>
            <button
              type="button"
              onClick={() => handleNav('esim')}
              className="text-left px-3 py-2 rounded-lg hover:bg-light-primary-container font-label text-label-lg"
            >
              eSIM
            </button>
            <button
              type="button"
              onClick={() => handleNav('help')}
              className="text-left px-3 py-2 rounded-lg hover:bg-light-primary-container font-label text-label-lg"
            >
              {dict.nav_help}
            </button>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-light-primary-container gap-3">
            <select
              aria-label="Language mobile"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
              className="rounded-full bg-light-primary-container text-light-on-primary border border-light-on-primary-container px-3 py-1.5 font-label text-label-sm"
            >
              <option value="EN" className="text-light-on-surface bg-white">
                EN
              </option>
              <option value="AM" className="text-light-on-surface bg-white">
                አማርኛ
              </option>
              <option value="ES" className="text-light-on-surface bg-white">
                Español
              </option>
              <option value="FR" className="text-light-on-surface bg-white">
                Français
              </option>
              <option value="AR" className="text-light-on-surface bg-white">
                العربية
              </option>
            </select>
            <button
              type="button"
              onClick={() => handleNav('home', 'topup-widget')}
              className="px-4 py-2 rounded-full bg-ding-lime text-ding-lime-ink font-label text-label-lg"
            >
              {dict.nav_cta}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
