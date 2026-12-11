/**
 * Security Rule Verification Spec — ሙከራ (Mukera)
 * Covers the Dirty Dozen payloads against firestore.rules.
 * Run against the Firebase Rules Emulator when running automated security tests.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  actor: { uid: string; email: string; email_verified: boolean } | null;
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOW';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on UserProfile create',
    operation: 'create',
    actor: { uid: 'userA', email: 'a@example.com', email_verified: true },
    path: '/users/userB',
    payload: { uid: 'userB', displayName: 'Spoof', email: 'b@example.com', vipPoints: 125, preferredLanguage: 'EN' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Shadow field injection (isAdmin)',
    operation: 'create',
    actor: { uid: 'userA', email: 'a@example.com', email_verified: true },
    path: '/users/userA',
    payload: { uid: 'userA', displayName: 'Alice', email: 'a@example.com', vipPoints: 125, preferredLanguage: 'EN', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified email write blocked',
    operation: 'create',
    actor: { uid: 'userA', email: 'a@example.com', email_verified: false },
    path: '/users/userA/transactions/DNG-111111',
    payload: { id: 'DNG-111111', userId: 'userA', productType: 'topup', amountUsd: 10 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Cross-user PII read blocked',
    operation: 'get',
    actor: { uid: 'userA', email: 'a@example.com', email_verified: true },
    path: '/users/userB',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'VIP points inflation on profile create',
    operation: 'create',
    actor: { uid: 'userA', email: 'a@example.com', email_verified: true },
    path: '/users/userA',
    payload: { uid: 'userA', displayName: 'Alice', email: 'a@example.com', vipPoints: 999999, preferredLanguage: 'EN' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'VIP points inflation on profile update',
    operation: 'update',
    actor: { uid: 'userA', email: 'a@example.com', email_verified: true },
    path: '/users/userA',
    payload: { vipPoints: 50000 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Immutable transaction ledger tamper attempt',
    operation: 'update',
    actor: { uid: 'userA', email: 'a@example.com', email_verified: true },
    path: '/users/userA/transactions/DNG-984210',
    payload: { amountUsd: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Orphaned transaction write without parent user profile',
    operation: 'create',
    actor: { uid: 'orphanUser', email: 'o@example.com', email_verified: true },
    path: '/users/orphanUser/transactions/DNG-222222',
    payload: { id: 'DNG-222222', userId: 'orphanUser', productType: 'topup', amountUsd: 10 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Client-forged backdated timestamp on SavedContact',
    operation: 'create',
    actor: { uid: 'userA', email: 'a@example.com', email_verified: true },
    path: '/users/userA/contacts/contact_1',
    payload: { id: 'contact_1', userId: 'userA', label: 'Mom', countryCode: 'ET', phoneNumber: '911234567', operatorName: 'Ethio Telecom', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Path ID poisoning with special characters',
    operation: 'create',
    actor: { uid: 'userA', email: 'a@example.com', email_verified: true },
    path: '/users/userA/contacts/bad$id..hack',
    payload: { id: 'bad$id..hack', userId: 'userA', label: 'Bad' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Oversized support message payload (>500 chars)',
    operation: 'create',
    actor: { uid: 'userA', email: 'a@example.com', email_verified: true },
    path: '/users/userA/supportMessages/msg_1',
    payload: { id: 'msg_1', userId: 'userA', sender: 'user', text: 'x'.repeat(600) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Invalid negative amount and frequency on AutoTopUpSchedule',
    operation: 'create',
    actor: { uid: 'userA', email: 'a@example.com', email_verified: true },
    path: '/users/userA/autoTopUps/sched_1',
    payload: { id: 'sched_1', userId: 'userA', recipientLabel: 'Mom', countryCode: 'ET', phoneNumber: '911234567', operatorName: 'Ethio Telecom', amountUsd: -50, frequencyDays: 1, status: 'active' },
    expected: 'PERMISSION_DENIED',
  },
];
