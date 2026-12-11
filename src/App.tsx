import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  AutoTopUpSchedule,
  COUNTRIES,
  CountryCode,
  LanguageCode,
  ProductType,
  SavedContact,
  SupportMessageRecord,
  TransactionRecord,
  UserProfileRecord,
  ViewName,
} from './data/dingData';
import { auth } from './lib/firebase';
import {
  createAutoTopUpSchedule,
  createOrderTransaction,
  CreateOrderInput,
  deleteAutoTopUpSchedule,
  deleteRecipientContact,
  ensureUserProfile,
  lookupTransactionById,
  saveRecipientContact,
  sendPersistedSupportMessage,
  subscribeAutoTopUps,
  subscribeSavedContacts,
  subscribeSupportMessages,
  subscribeUserProfile,
  subscribeUserTransactions,
  toggleAutoTopUpStatus,
  updateUserLanguage,
} from './lib/firestoreService';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { CountriesView } from './components/CountriesView';
import {
  AccountView,
  EsimView,
  GiftCardsView,
  HelpView,
  PromotionsView,
} from './components/SecondaryViews';
import { SignInModal } from './components/SignInModal';
import { Footer } from './components/Footer';

const LANG_STORAGE_KEY = 'mukera_language_v1';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewName>('home');
  const [viewHistory, setViewHistory] = useState<ViewName[]>([]);
  const [language, setLanguage] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY) as LanguageCode | null;
      return saved && ['EN', 'AM', 'ES', 'FR', 'AR'].includes(saved) ? saved : 'EN';
    } catch {
      return 'EN';
    }
  });

  const [selectedCountry, setSelectedCountry] = useState<CountryCode>('ET');
  const [phoneNumber, setPhoneNumber] = useState<string>(COUNTRIES.ET.placeholder);
  const [selectedProduct, setSelectedProduct] = useState<ProductType>('topup');
  const [activePromo, setActivePromo] = useState<string | null>(null);

  // Real Firebase Auth & Firestore synced state
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileRecord | null>(null);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [savedContacts, setSavedContacts] = useState<SavedContact[]>([]);
  const [autoTopUps, setAutoTopUps] = useState<AutoTopUpSchedule[]>([]);
  const [supportMessages, setSupportMessages] = useState<SupportMessageRecord[]>([]);

  const [signInModalOpen, setSignInModalOpen] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  // Sync HTML direction & local language cache
  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // ignore
    }
    document.documentElement.dir = language === 'AR' ? 'rtl' : 'ltr';
  }, [language]);

  // Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setFirebaseUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setUserProfile(null);
        setTransactions([]);
        setSavedContacts([]);
        setAutoTopUps([]);
        setSupportMessages([]);
      }
    });
    return unsubscribe;
  }, []);

  // Ensure profile + attach live Firestore subscriptions only when authenticated
  const authUid = firebaseUser?.uid ?? null;
  useEffect(() => {
    if (!authReady || !authUid || !firebaseUser) return;

    let active = true;
    const unsubs: Array<() => void> = [];

    const onSubError = (err: Error) => {
      if (active) setFatalError(err);
    };

    ensureUserProfile(firebaseUser, language)
      .then((profile) => {
        if (!active) return;
        setUserProfile(profile);
        setLanguage(profile.preferredLanguage);

        unsubs.push(subscribeUserProfile(authUid, setUserProfile, onSubError));
        unsubs.push(subscribeUserTransactions(authUid, setTransactions, onSubError));
        unsubs.push(subscribeSavedContacts(authUid, setSavedContacts, onSubError));
        unsubs.push(subscribeAutoTopUps(authUid, setAutoTopUps, onSubError));
        unsubs.push(subscribeSupportMessages(authUid, setSupportMessages, onSubError));
      })
      .catch((err) => {
        if (active && err instanceof Error) setFatalError(err);
      });

    return () => {
      active = false;
      unsubs.forEach((u) => u());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, authUid]);

  const navigateTo = useCallback(
    (view: ViewName, scrollTargetId?: string, isBack = false) => {
      if (!isBack && view !== currentView) {
        setViewHistory((prev) => [...prev, currentView]);
      }
      setCurrentView(view);

      setTimeout(() => {
        if (scrollTargetId) {
          const el = document.getElementById(scrollTargetId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
            return;
          }
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 20);
    },
    [currentView]
  );

  const handleBack = () => {
    const prev = viewHistory[viewHistory.length - 1] ?? 'home';
    setViewHistory((hist) => hist.slice(0, -1));
    navigateTo(prev, undefined, true);
  };

  const handleLanguageChange = (nextLang: LanguageCode) => {
    setLanguage(nextLang);
    if (authUid) {
      updateUserLanguage(authUid, nextLang).catch((err) => {
        if (err instanceof Error) setFatalError(err);
      });
    }
  };

  const handleCountryChange = (code: CountryCode) => {
    setSelectedCountry(code);
    setPhoneNumber(COUNTRIES[code].placeholder);
  };

  const handlePickCountryAndOpenTopUp = (code: CountryCode) => {
    handleCountryChange(code);
    setSelectedProduct('topup');
    navigateTo('home', 'topup-widget');
  };

  const handleClaimPromo = (code: CountryCode, promoLabel: string) => {
    handleCountryChange(code);
    setSelectedProduct('topup');
    setActivePromo(promoLabel);
    navigateTo('home', 'topup-widget');
  };

  const handleRepeatTopUp = (countryCode: CountryCode, number: string) => {
    setSelectedCountry(countryCode);
    setPhoneNumber(number || COUNTRIES[countryCode].placeholder);
    setSelectedProduct('topup');
    navigateTo('home', 'topup-widget');
  };

  const handleCreateOrder = async (input: CreateOrderInput): Promise<TransactionRecord> => {
    if (!authUid) {
      setSignInModalOpen(true);
      throw new Error('Authentication required');
    }
    const created = await createOrderTransaction(authUid, input);
    if (activePromo) setActivePromo(null);
    return created;
  };

  const handleSaveContact = async (input: {
    label: string;
    countryCode: CountryCode;
    phoneNumber: string;
    operatorName: string;
  }) => {
    if (!authUid) {
      setSignInModalOpen(true);
      return;
    }
    await saveRecipientContact(authUid, input);
  };

  const handleDeleteContact = async (contactId: string) => {
    if (!authUid) return;
    await deleteRecipientContact(authUid, contactId);
  };

  const handleCreateAutoTopUp = async (input: {
    recipientLabel: string;
    countryCode: CountryCode;
    phoneNumber: string;
    operatorName: string;
    amountUsd: number;
    frequencyDays: 7 | 14 | 30;
  }) => {
    if (!authUid) {
      setSignInModalOpen(true);
      return;
    }
    await createAutoTopUpSchedule(authUid, input);
  };

  const handleToggleAutoTopUp = async (scheduleId: string, nextStatus: 'active' | 'paused') => {
    if (!authUid) return;
    await toggleAutoTopUpStatus(authUid, scheduleId, nextStatus);
  };

  const handleDeleteAutoTopUp = async (scheduleId: string) => {
    if (!authUid) return;
    await deleteAutoTopUpSchedule(authUid, scheduleId);
  };

  const handleLookupTransaction = async (txId: string): Promise<TransactionRecord | null> => {
    if (!authUid) return null;
    return lookupTransactionById(authUid, txId);
  };

  const handleSendSupportMessage = async (text: string) => {
    if (!authUid) {
      setSignInModalOpen(true);
      return;
    }
    await sendPersistedSupportMessage(authUid, text);
  };

  const handleSignOut = async () => {
    await signOut(auth);
    navigateTo('home');
  };

  const isSignedIn = Boolean(authReady && authUid);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header
        currentView={currentView}
        language={language}
        user={userProfile}
        authReady={authReady}
        onNavigate={(v, scrollId) => navigateTo(v, scrollId)}
        onLanguageChange={handleLanguageChange}
        onOpenSignIn={() => setSignInModalOpen(true)}
      />

      <main className="flex-1 flex flex-col">
        {currentView === 'home' && (
          <HomeView
            language={language}
            selectedCountry={selectedCountry}
            phoneNumber={phoneNumber}
            selectedProduct={selectedProduct}
            isSignedIn={isSignedIn}
            savedContacts={savedContacts}
            activePromo={activePromo}
            onClearPromo={() => setActivePromo(null)}
            onCountryChange={handleCountryChange}
            onPhoneChange={setPhoneNumber}
            onProductChange={setSelectedProduct}
            onPickCountry={handlePickCountryAndOpenTopUp}
            onRequestSignIn={() => setSignInModalOpen(true)}
            onCreateOrder={handleCreateOrder}
            onSaveContact={handleSaveContact}
          />
        )}

        {currentView === 'countries' && (
          <CountriesView onBack={handleBack} onPickCountry={handlePickCountryAndOpenTopUp} />
        )}

        {currentView === 'promotions' && (
          <PromotionsView onBack={handleBack} onClaimPromo={handleClaimPromo} />
        )}

        {currentView === 'giftcards' && (
          <GiftCardsView
            isSignedIn={isSignedIn}
            onBack={handleBack}
            onRequestSignIn={() => setSignInModalOpen(true)}
            onCreateOrder={handleCreateOrder}
          />
        )}

        {currentView === 'esim' && (
          <EsimView
            isSignedIn={isSignedIn}
            onBack={handleBack}
            onRequestSignIn={() => setSignInModalOpen(true)}
            onCreateOrder={handleCreateOrder}
          />
        )}

        {currentView === 'help' && (
          <HelpView
            isSignedIn={isSignedIn}
            transactions={transactions}
            supportMessages={supportMessages}
            onBack={handleBack}
            onRequestSignIn={() => setSignInModalOpen(true)}
            onLookupTransaction={handleLookupTransaction}
            onSendSupportMessage={handleSendSupportMessage}
          />
        )}

        {currentView === 'account' && (
          <AccountView
            user={userProfile}
            transactions={transactions}
            savedContacts={savedContacts}
            autoTopUps={autoTopUps}
            onBack={handleBack}
            onNewTopUp={() => navigateTo('home', 'topup-widget')}
            onRepeatTopUp={handleRepeatTopUp}
            onSaveContact={handleSaveContact}
            onDeleteContact={handleDeleteContact}
            onCreateAutoTopUp={handleCreateAutoTopUp}
            onToggleAutoTopUp={handleToggleAutoTopUp}
            onDeleteAutoTopUp={handleDeleteAutoTopUp}
            onSignOut={handleSignOut}
            onRequestSignIn={() => setSignInModalOpen(true)}
          />
        )}
      </main>

      <Footer onNavigate={(v, scrollId) => navigateTo(v, scrollId)} />

      <SignInModal
        isOpen={signInModalOpen}
        onClose={() => setSignInModalOpen(false)}
        onSignedIn={() => setSignInModalOpen(false)}
      />
    </div>
  );
}
