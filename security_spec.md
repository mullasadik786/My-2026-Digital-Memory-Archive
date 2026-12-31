# Security Specification — My 2026 Digital Memory Archive

## 1. Data Invariants
1. Public archive content (`profile`, `projects`, `achievements`, `timeline`, `memories`, `goals`, `technologies`) is readable only when `resource.data.isPublic == true` OR the caller is an authorized admin.
2. Only verified admins (`shaikmullasadik01@gmail.com` with `email_verified == true` OR existing `/admins/{request.auth.uid}`) can create, update, or delete archive records.
3. Contact messages (`/messages/{messageId}`) isolate sender PII: anyone may submit a strictly validated message with `read == false`, while `get`, `list`, `update`, and `delete` are strictly restricted to admins.
4. All document IDs match `^[a-zA-Z0-9_\-]+$` with maximum length 128.
5. Every string and list enforces explicit size bounds; timestamps (`createdAt`, `updatedAt`) strictly match `request.time`.
6. Owner UID (`ownerId`) and `createdAt` are immutable on updates.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. Unauthenticated create on `/projects/pwned`.
2. Signed-in non-admin create on `/achievements/fake_award`.
3. Spoofed admin email with `email_verified: false` writing `/profile/main`.
4. Shadow field injection (`isVerified: true`) on `/projects/proj1` create.
5. Oversized document ID (150+ chars or invalid characters `../bad`) on `/memories/{id}`.
6. Oversized string payload (`description` > 2500 chars) on `/projects/proj1`.
7. Unbounded array (`techStack` length > 12) on `/projects/proj1`.
8. Non-admin reading private contact messages (`/messages` list or get).
9. Visitor submitting contact message with `read: true` or invalid email.
10. Admin updating a project with mutated `ownerId` or backdated `createdAt`.
11. Unauthenticated query listing draft items (`isPublic == false`) from `/memories`.
12. Signed-in non-admin self-assigning admin role by writing `/admins/{theirUid}`.

## 3. Verification Checklist
- Default-deny catch-all at top of rules.
- `isValid*` helper wraps every `create` and `update`.
- `affectedKeys().hasOnly(...)` guards every `update`.
- `allow list` never delegates filtering to client (`isPublic == true || isAdmin()`).
- Zero `incoming()` / `request.resource` calls inside `read` or `delete`.
