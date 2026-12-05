# Security Specification & Dirty Dozen Audit

## 1. Data Invariants
1. Every document in `/users/{userId}` can only be read, created, updated, or deleted by the verified Firebase Auth owner (`request.auth.uid == userId && request.auth.token.email_verified == true`). Listing `/users` is strictly forbidden.
2. Every document in `/users/{userId}/bookmarks/{bookmarkId}` requires the parent `/users/{userId}` document to exist (`exists(...)`), and `ownerId` must match both `userId` and `request.auth.uid`.
3. Every `allow list` on `/users/{userId}/bookmarks/{bookmarkId}` enforces `resource.data.ownerId == request.auth.uid` on the rules side.
4. `uid`, `ownerId`, `createdAt`, and `clientCreatedAt` are immutable once created. `createdAt` and `updatedAt` must equal `request.time`.
5. All strings and numbers obey strict `maxLength` / range bounds matching `firebase-blueprint.json`, preventing shadow fields (`keys().hasOnly(...)`) and oversized document exhaustion.

## 2. The Dirty Dozen Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated read/write**: `request.auth == null` on `/users/userA` or `/users/userA/bookmarks/site1`.
2. **Unverified email write**: `request.auth.token.email_verified == false` attempting to create `/users/userA`.
3. **Cross-user profile read**: `userB` attempting `get` on `/users/userA`.
4. **Blanket user directory list**: `userA` attempting `list` on `/users`.
5. **Identity spoofing on create**: `userB` creating `/users/userB` with `uid: "userA"` or `/users/userB/bookmarks/b1` with `ownerId: "userA"`.
6. **Orphan bookmark create**: Creating `/users/userA/bookmarks/b1` before `/users/userA` exists.
7. **Shadow field injection**: Creating/updating `/users/userA` with extra ghost field `isAdmin: true`.
8. **ID poisoning**: Document ID `{bookmarkId}` containing `../evil` or >128 characters.
9. **Immutable owner/timestamp tamper**: Updating `/users/userA/bookmarks/b1` to mutate `ownerId` or `createdAt`.
10. **Forged server timestamp**: Creating or updating with a client timestamp `createdAt != request.time` or `updatedAt != request.time`.
11. **Value poisoning / size exhaustion**: Updating `displayName` with 500 characters (>60) or `avatarUrl` with 2MB base64 string (>120000) or `theme: "neon"`.
12. **Unscoped query / unauthorized list**: `userB` listing `/users/userA/bookmarks` or querying without `ownerId == request.auth.uid`.
