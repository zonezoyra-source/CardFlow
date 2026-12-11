# Security Specification — ሙከራ (Mukera) Firestore Rules

## 1. Data Invariants

1. **Strict Ownership & PII Isolation**: Every collection lives under `/users/{userId}` and contains personal contact or financial metadata (`email`, `phoneNumber`, `recipientTarget`). No non-owner user may `get`, `list`, `create`, `update`, or `delete` another user's profile or subcollections.
2. **Verified Identity**: All authenticated writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **Master Gate Relational Sync**: Every subcollection write (`transactions`, `contacts`, `autoTopUps`, `supportMessages`) validates that the parent `/users/{userId}` document exists and matches `request.auth.uid`.
4. **Immutable Ledger & Terminal State**: Once a `Transaction` document is created with terminal status (`delivered` or `active`), it can never be updated or deleted by clients. `SupportMessage` documents are append-only (no client updates).
5. **VIP Points Integrity**: On `UserProfile` creation, `vipPoints` must be initialized to `125`. On update, `vipPoints` can only increase by at most `+15` per transaction update (preventing arbitrary point inflation), and `uid` and `createdAt` are immutable.
6. **Temporal Integrity**: `createdAt` must equal `request.time` on create; `updatedAt` must equal `request.time` on create and update.
7. **Path & Size Hardening**: Every document ID matches `^[a-zA-Z0-9_\-]+$` with max length 128, and every string field enforces explicit `.size()` boundaries matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Identity Spoofing (Profile)**: Authenticated user `uidA` tries to create `/users/uidB` with `uid: "uidB"`. -> `PERMISSION_DENIED`.
2. **Shadow Field Injection**: User `uidA` creates `/users/uidA` with an extra field `isAdmin: true`. -> `PERMISSION_DENIED`.
3. **Unverified Email Write**: User `uidA` with `email_verified: false` tries to create a `Transaction`. -> `PERMISSION_DENIED`.
4. **Cross-User PII Read**: User `uidA` tries to `get` `/users/uidB` or `list` `/users/uidB/contacts`. -> `PERMISSION_DENIED`.
5. **VIP Points Inflation on Create**: User `uidA` tries to create `/users/uidA` with `vipPoints: 999999`. -> `PERMISSION_DENIED`.
6. **VIP Points Inflation on Update**: User `uidA` tries to update `/users/uidA` changing `vipPoints` from `125` to `50000`. -> `PERMISSION_DENIED`.
7. **Immutable Ledger Tampering**: User `uidA` tries to `update` or `delete` `/users/uidA/transactions/DNG-123456`. -> `PERMISSION_DENIED`.
8. **Orphaned Subcollection Write**: User `uidA` tries to create a `Transaction` before `/users/uidA` exists. -> `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: User `uidA` creates a `SavedContact` with a backdated `createdAt` timestamp instead of `request.time`. -> `PERMISSION_DENIED`.
10. **ID Poisoning**: User `uidA` attempts to create `/users/uidA/contacts/bad..id$%` or a 200-char ID. -> `PERMISSION_DENIED`.
11. **Value Poisoning / Oversized Payload**: User `uidA` tries to create a `SupportMessage` with a 2,000-character `text` string or invalid `sender: "admin"`. -> `PERMISSION_DENIED`.
12. **Amount Out-of-Bounds**: User `uidA` creates an `AutoTopUpSchedule` with `amountUsd: -50` or `frequencyDays: 1`. -> `PERMISSION_DENIED`.
