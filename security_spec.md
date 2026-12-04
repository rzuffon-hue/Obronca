# Firestore Security Specification — Coral Bastion Shared Daily Leaderboard

## Collection: `/daily_records/{recordId}`

### Access Matrix
- **Read (`get`, `list`)**: Publicly readable ONLY when `resource.data.isPublic == true`. Queries MUST include `where('isPublic', '==', true)`. Zero PII is stored (only chosen in-game nickname, game metrics, and cosmetic fish avatar identifiers).
- **Create**: Requires authenticated user with verified email (`request.auth != null && request.auth.token.email_verified == true`).
  - `recordId` must match `{uid}_{dateKey}_s{stage}` (enforces strictly one record per player per stage per day).
  - `request.resource.data.uid == request.auth.uid`.
  - Strict whitelist of 17 required + 2 optional (`puzzlesOwned`, `careerKills`) fields via `keys().hasAll(...)` and `keys().hasOnly(...)`.
  - Strict type, range (`careerKills` integer `0..10000000`), regex (`dateKey`), and enum checks on all fields.
  - `isPublic == true`.
  - `createdAt == request.time` and `updatedAt == request.time`.
- **Update**: Requires authenticated owner (`existing().uid == request.auth.uid`, verified email).
  - Immutable fields: `uid`, `dateKey`, `stage`, `isPublic`, `createdAt`.
  - `affectedKeys().hasOnly(...)` allows updating only gameplay stats (including `careerKills`), nickname, avatar cosmetics, and `updatedAt == request.time`.
- **Delete**: Requires authenticated owner (`existing().uid == request.auth.uid`, verified email).

## Collection: `/world_bases/{baseOwnerId}`

### Access Matrix
- **Read (`get`, `list`)**: Publicly readable ONLY when `resource.data.isPublic == true` (or owner `get` before first creation when `baseOwnerId == request.auth.uid`). Queries MUST include `where('isPublic', '==', true)`. Zero PII is stored.
- **Create**: Requires verified authenticated user (`isVerified()`) with `baseOwnerId == request.auth.uid` and `request.resource.data.uid == request.auth.uid`. Strict 17-required + 1-optional (`baseSkin` in `['default', 'poseidon_palace', 'winter_citadel']`) field whitelist, bounded coordinates (`worldX` 200..5800, `worldY` 200..3800), bounded `baseLevel` (1..20), valid cosmetic enums, and server timestamps (`createdAt == request.time`, `updatedAt == request.time`).
- **Update**: Requires verified owner (`existing().uid == request.auth.uid`). Immutable fields: `uid`, `isPublic`, `createdAt`. Allowed mutable keys (including optional `baseSkin`) strictly bounded via `affectedKeys().hasOnly(...)` with `updatedAt == request.time`.
- **Delete**: Requires verified owner (`existing().uid == request.auth.uid`).

### Default Deny
All other paths are explicitly denied via `match /{document=**} { allow read, write: if false; }`.
