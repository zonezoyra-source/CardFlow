import React, { useEffect, useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';

interface SignInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSignedIn: () => void;
}

export const SignInModal: React.FC<SignInModalProps> = ({ isOpen, onClose, onSignedIn }) => {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, loading, onClose]);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      await signInWithPopup(auth, googleProvider);
      onSignedIn();
    } catch (err: unknown) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setErrorMsg('Sign-in popup was closed before completing. Please try again.');
      } else if (code === 'auth/popup-blocked') {
        setErrorMsg('Your browser blocked the sign-in popup. Please allow popups and try again.');
      } else {
        setErrorMsg('Unable to sign in right now. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
      className="fixed inset-0 z-50 bg-light-inverse-surface/70 flex items-center justify-center p-6"
    >
      <div className="w-full max-w-md rounded-[24px] bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-5 shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-variant transition-colors duration-150 cursor-pointer disabled:opacity-50"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back</span>
          </button>

          <div className="flex p-0.5 rounded-full bg-light-surface-container border border-light-outline-variant">
            <button
              type="button"
              onClick={() => setAuthMode('signin')}
              className={`px-3 py-1 rounded-full font-label text-label-sm transition-colors duration-150 cursor-pointer ${
                authMode === 'signin'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('signup')}
              className={`px-3 py-1 rounded-full font-label text-label-sm transition-colors duration-150 cursor-pointer ${
                authMode === 'signup'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant'
              }`}
            >
              Sign Up
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <h3 id="auth-modal-title" className="font-headline text-headline-md text-light-on-surface">
            {authMode === 'signup' ? 'Create your ሙከራ account' : 'Sign in to ሙከራ'}
          </h3>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {authMode === 'signup'
              ? 'Get 125 ሙከራVIP starter points, save recipients, and sync orders across devices.'
              : 'Access your transaction ledger, saved contacts, auto top-ups, and ሙከራVIP rewards.'}
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleSignIn}
          className="w-full py-3 px-4 rounded-full bg-ding-lime text-ding-lime-ink hover:opacity-90 flex items-center justify-center gap-2.5 font-label text-label-lg transition-opacity duration-150 cursor-pointer disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin shrink-0" aria-hidden="true" />
          ) : (
            <svg className="w-5 h-5 shrink-0 bg-white rounded-full p-0.5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4c-.2 1.2-.9 2.3-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"
                fill="#4285F4"
              />
              <path
                d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6C4.8 19.9 8.1 22 12 22z"
                fill="#34A853"
              />
              <path
                d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1C2.4 8.8 2 10.4 2 12s.4 3.2 1.1 4.6L6.4 14z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9C17 2.9 14.7 2 12 2 8.1 2 4.8 4.1 3.1 7.4L6.4 10c.8-2.3 3-4.1 5.6-4.1z"
                fill="#EA4335"
              />
            </svg>
          )}
          <span>{loading ? 'Connecting to Google...' : 'Continue with Google'}</span>
        </button>

        {errorMsg && (
          <p role="alert" className="font-label text-label-sm text-light-error text-center">
            {errorMsg}
          </p>
        )}

        <div className="rounded-[12px] bg-light-surface-container-low border border-light-outline-variant p-3 flex items-start gap-2.5">
          <ShieldCheck className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-body text-body-md text-light-on-surface-variant">
            Secured with Google Authentication. Your transaction history, gift codes, and eSIM keys
            are encrypted and accessible only by you.
          </p>
        </div>
      </div>
    </div>
  );
};
