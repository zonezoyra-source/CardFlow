import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  AutoTopUpSchedule,
  CountryCode,
  LanguageCode,
  SavedContact,
  SupportMessageRecord,
  TransactionRecord,
  UserProfileRecord,
} from '../data/dingData';
import { db, handleFirestoreError, OperationType } from './firebase';

const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

function sanitizeId(raw: string, maxLen: number): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, maxLen);
  if (!cleaned || !ID_PATTERN.test(cleaned)) {
    return `id_${Date.now()}`;
  }
  return cleaned;
}

function clampString(val: string, maxLen: number, fallback = ''): string {
  const trimmed = val.trim();
  if (!trimmed) return fallback.slice(0, maxLen);
  return trimmed.slice(0, maxLen);
}

function formatTimestampMs(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (ts && typeof ts === 'object' && 'seconds' in ts) {
    const sec = Number((ts as { seconds: unknown }).seconds);
    if (!Number.isNaN(sec)) return sec * 1000;
  }
  return Date.now();
}

function formatReadableDate(ms: number): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return 'Just now';
  }
}

export async function ensureUserProfile(
  authUser: User,
  preferredLanguage: LanguageCode
): Promise<UserProfileRecord> {
  const uid = sanitizeId(authUser.uid, 128);
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const d = snap.data();
      return {
        uid: String(d.uid || uid),
        displayName: String(d.displayName || authUser.displayName || 'Member'),
        email: String(d.email || authUser.email || ''),
        vipPoints: typeof d.vipPoints === 'number' ? d.vipPoints : 125,
        preferredLanguage: (['EN', 'AM', 'ES', 'FR', 'AR'].includes(d.preferredLanguage)
          ? d.preferredLanguage
          : preferredLanguage) as LanguageCode,
      };
    }

    const displayName = clampString(
      authUser.displayName || (authUser.email ? authUser.email.split('@')[0] : 'Member'),
      80,
      'Member'
    );
    const email = clampString(authUser.email || 'user@example.com', 120, 'user@example.com');

    await setDoc(ref, {
      uid,
      displayName,
      email,
      vipPoints: 125,
      preferredLanguage,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      uid,
      displayName,
      email,
      vipPoints: 125,
      preferredLanguage,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeUserProfile(
  uid: string,
  onData: (profile: UserProfileRecord) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) return;
      const d = snap.data();
      onData({
        uid: String(d.uid || uid),
        displayName: String(d.displayName || 'Member'),
        email: String(d.email || ''),
        vipPoints: typeof d.vipPoints === 'number' ? d.vipPoints : 125,
        preferredLanguage: (['EN', 'AM', 'ES', 'FR', 'AR'].includes(d.preferredLanguage)
          ? d.preferredLanguage
          : 'EN') as LanguageCode,
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

export async function updateUserLanguage(uid: string, lang: LanguageCode): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      preferredLanguage: lang,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export interface CreateOrderInput {
  id: string;
  productType: 'topup' | 'giftcard' | 'esim';
  countryCode: string;
  recipientTarget: string;
  operatorName: string;
  amountUsd: number;
  localValueDisplay: string;
  paymentMethod: string;
  status: 'delivered' | 'active';
  deliveryCode: string;
  promoApplied: string;
}

export async function createOrderTransaction(
  uid: string,
  input: CreateOrderInput
): Promise<TransactionRecord> {
  const txId = sanitizeId(input.id, 40);
  const path = `users/${uid}/transactions/${txId}`;
  const txRef = doc(db, 'users', uid, 'transactions', txId);
  const userRef = doc(db, 'users', uid);

  const amountUsd = Math.min(500, Math.max(1, Number(input.amountUsd) || 10));
  const payload = {
    id: txId,
    userId: uid,
    productType: input.productType,
    countryCode: clampString(input.countryCode, 4, 'GL'),
    recipientTarget: clampString(input.recipientTarget, 60, 'Recipient'),
    operatorName: clampString(input.operatorName, 60, 'Carrier'),
    amountUsd,
    localValueDisplay: clampString(input.localValueDisplay, 40, `$${amountUsd}`),
    paymentMethod: clampString(input.paymentMethod, 40, 'Card'),
    status: input.status,
    deliveryCode: clampString(input.deliveryCode, 80, txId),
    promoApplied: clampString(input.promoApplied, 60, ''),
    createdAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(txRef, payload);
    batch.update(userRef, {
      vipPoints: increment(15),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    return {
      id: payload.id,
      productType: payload.productType,
      countryCode: payload.countryCode,
      recipientTarget: payload.recipientTarget,
      operatorName: payload.operatorName,
      amountUsd: payload.amountUsd,
      localValueDisplay: payload.localValueDisplay,
      paymentMethod: payload.paymentMethod,
      status: payload.status,
      deliveryCode: payload.deliveryCode,
      promoApplied: payload.promoApplied,
      createdAtMs: Date.now(),
      createdAtLabel: 'Just now',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeUserTransactions(
  uid: string,
  onData: (txs: TransactionRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/transactions`;
  const q = query(
    collection(db, 'users', uid, 'transactions'),
    where('userId', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list: TransactionRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        const ms = formatTimestampMs(d.createdAt);
        return {
          id: String(d.id || docSnap.id),
          productType: (d.productType || 'topup') as 'topup' | 'giftcard' | 'esim',
          countryCode: String(d.countryCode || 'ET'),
          recipientTarget: String(d.recipientTarget || ''),
          operatorName: String(d.operatorName || ''),
          amountUsd: Number(d.amountUsd || 0),
          localValueDisplay: String(d.localValueDisplay || ''),
          paymentMethod: String(d.paymentMethod || ''),
          status: (d.status || 'delivered') as 'delivered' | 'active',
          deliveryCode: String(d.deliveryCode || docSnap.id),
          promoApplied: String(d.promoApplied || ''),
          createdAtMs: ms,
          createdAtLabel: formatReadableDate(ms),
        };
      });
      list.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

export async function lookupTransactionById(
  uid: string,
  txIdRaw: string
): Promise<TransactionRecord | null> {
  const cleanId = txIdRaw.trim().toUpperCase();
  if (!cleanId || !ID_PATTERN.test(cleanId) || cleanId.length > 40) {
    return null;
  }
  const path = `users/${uid}/transactions/${cleanId}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'transactions', cleanId));
    if (!snap.exists()) return null;
    const d = snap.data();
    const ms = formatTimestampMs(d.createdAt);
    return {
      id: String(d.id || snap.id),
      productType: (d.productType || 'topup') as 'topup' | 'giftcard' | 'esim',
      countryCode: String(d.countryCode || 'ET'),
      recipientTarget: String(d.recipientTarget || ''),
      operatorName: String(d.operatorName || ''),
      amountUsd: Number(d.amountUsd || 0),
      localValueDisplay: String(d.localValueDisplay || ''),
      paymentMethod: String(d.paymentMethod || ''),
      status: (d.status || 'delivered') as 'delivered' | 'active',
      deliveryCode: String(d.deliveryCode || snap.id),
      promoApplied: String(d.promoApplied || ''),
      createdAtMs: ms,
      createdAtLabel: formatReadableDate(ms),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveRecipientContact(
  uid: string,
  input: {
    label: string;
    countryCode: CountryCode;
    phoneNumber: string;
    operatorName: string;
  }
): Promise<void> {
  const contactId = sanitizeId(`cnt_${Date.now()}_${Math.floor(Math.random() * 1000)}`, 64);
  const path = `users/${uid}/contacts/${contactId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'contacts', contactId), {
      id: contactId,
      userId: uid,
      label: clampString(input.label, 60, 'Saved Contact'),
      countryCode: input.countryCode,
      phoneNumber: clampString(input.phoneNumber, 30, '0000'),
      operatorName: clampString(input.operatorName, 60, 'Carrier'),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteRecipientContact(uid: string, contactId: string): Promise<void> {
  const cleanId = sanitizeId(contactId, 64);
  const path = `users/${uid}/contacts/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'contacts', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeSavedContacts(
  uid: string,
  onData: (contacts: SavedContact[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/contacts`;
  const q = query(
    collection(db, 'users', uid, 'contacts'),
    where('userId', '==', uid),
    limit(30)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list: SavedContact[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id || docSnap.id),
          label: String(d.label || 'Contact'),
          countryCode: (d.countryCode || 'ET') as CountryCode,
          phoneNumber: String(d.phoneNumber || ''),
          operatorName: String(d.operatorName || ''),
          createdAtMs: formatTimestampMs(d.createdAt),
        };
      });
      list.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

export async function createAutoTopUpSchedule(
  uid: string,
  input: {
    recipientLabel: string;
    countryCode: CountryCode;
    phoneNumber: string;
    operatorName: string;
    amountUsd: number;
    frequencyDays: 7 | 14 | 30;
  }
): Promise<void> {
  const scheduleId = sanitizeId(`auto_${Date.now()}_${Math.floor(Math.random() * 1000)}`, 64);
  const path = `users/${uid}/autoTopUps/${scheduleId}`;
  const amountUsd = Math.min(500, Math.max(5, Number(input.amountUsd) || 10));
  try {
    await setDoc(doc(db, 'users', uid, 'autoTopUps', scheduleId), {
      id: scheduleId,
      userId: uid,
      recipientLabel: clampString(input.recipientLabel, 60, 'Auto Top-Up'),
      countryCode: input.countryCode,
      phoneNumber: clampString(input.phoneNumber, 30, '0000'),
      operatorName: clampString(input.operatorName, 60, 'Carrier'),
      amountUsd,
      frequencyDays: input.frequencyDays,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleAutoTopUpStatus(
  uid: string,
  scheduleId: string,
  nextStatus: 'active' | 'paused'
): Promise<void> {
  const cleanId = sanitizeId(scheduleId, 64);
  const path = `users/${uid}/autoTopUps/${cleanId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'autoTopUps', cleanId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAutoTopUpSchedule(uid: string, scheduleId: string): Promise<void> {
  const cleanId = sanitizeId(scheduleId, 64);
  const path = `users/${uid}/autoTopUps/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'autoTopUps', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeAutoTopUps(
  uid: string,
  onData: (items: AutoTopUpSchedule[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/autoTopUps`;
  const q = query(
    collection(db, 'users', uid, 'autoTopUps'),
    where('userId', '==', uid),
    limit(20)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list: AutoTopUpSchedule[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id || docSnap.id),
          recipientLabel: String(d.recipientLabel || 'Auto Top-Up'),
          countryCode: (d.countryCode || 'ET') as CountryCode,
          phoneNumber: String(d.phoneNumber || ''),
          operatorName: String(d.operatorName || ''),
          amountUsd: Number(d.amountUsd || 10),
          frequencyDays: ([7, 14, 30].includes(Number(d.frequencyDays))
            ? Number(d.frequencyDays)
            : 30) as 7 | 14 | 30,
          status: (d.status === 'paused' ? 'paused' : 'active') as 'active' | 'paused',
          createdAtMs: formatTimestampMs(d.createdAt),
        };
      });
      list.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

export async function sendPersistedSupportMessage(
  uid: string,
  userMessageText: string
): Promise<void> {
  const cleanMsg = clampString(userMessageText, 500);
  if (!cleanMsg) return;

  const now = Date.now();
  const userMsgId = sanitizeId(`msg_u_${now}`, 64);
  const botMsgId = sanitizeId(`msg_s_${now + 1}`, 64);
  const path = `users/${uid}/supportMessages`;

  const replyText = clampString(
    `Thank you for reaching out about "${cleanMsg.slice(0, 120)}". Your inquiry has been logged to your account and all carrier routes are currently operating normally with 3-second delivery.`,
    500
  );

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', uid, 'supportMessages', userMsgId), {
      id: userMsgId,
      userId: uid,
      sender: 'user',
      text: cleanMsg,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'users', uid, 'supportMessages', botMsgId), {
      id: botMsgId,
      userId: uid,
      sender: 'support',
      text: replyText,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeSupportMessages(
  uid: string,
  onData: (messages: SupportMessageRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/supportMessages`;
  const q = query(
    collection(db, 'users', uid, 'supportMessages'),
    where('userId', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list: SupportMessageRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id || docSnap.id),
          sender: (d.sender === 'user' ? 'user' : 'support') as 'user' | 'support',
          text: String(d.text || ''),
          createdAtMs: formatTimestampMs(d.createdAt),
        };
      });
      list.sort((a, b) => a.createdAtMs - b.createdAtMs);
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}
