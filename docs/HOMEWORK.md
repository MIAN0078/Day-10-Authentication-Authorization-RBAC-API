# Homework — Auth, Authorization, and RBAC

Use the local Compose database and seed roles first. Run `npm test` for fast feedback and `npm run test:e2e` for real HTTP/database verification.

## Exercise 1: Unauthenticated, unauthorized, authorized

1. Call `GET /api/v1/users/me` without a bearer token. **Expected:** HTTP `401`.
2. Signup a normal user, then call `GET /api/v1/admin/users` with that access token. **Expected:** HTTP `403`.
3. Bootstrap an administrator using the documented environment procedure, log in, then call the same route. **Expected:** HTTP `200`; no password hashes appear in the response.

**Acceptance criteria:** all three status codes match, response envelopes are consistent, and a `401` never becomes a `403` or vice versa.

## Exercise 2: Custom permission tests

1. Add a custom permission to the Prisma seed and grant it to only one role.
2. Protect a small test route with `@Permissions('reports:read')`.
3. Add a unit test for `PermissionsGuard` and integration requests for a user without and with the permission.

**Expected:** missing permission returns `403`; the specifically granted role succeeds. The permission is assigned server-side, not supplied in a request.

**Acceptance criteria:** tests fail when the permission is removed and pass after its role grant is restored. Existing guards and endpoints remain unchanged.

## Exercise 3: Resource ownership and team assignment

1. Create a project as a manager or administrator.
2. Read and update it as its owner.
3. Try to read and update it as an unrelated USER.
4. Add a member through the permitted project-team route, then try the read as that member.

**Expected:** owner succeeds; unrelated user receives `403`; assigned member can read; only the owner/authorized manager can modify team membership.

**Acceptance criteria:** ownership/membership is checked from database state and not inferred from a client-supplied owner ID.

## Exercise 4: Refresh replay and revocation

1. Login and capture the browser-managed refresh cookie and CSRF cookie.
2. Refresh once and retain the old refresh cookie.
3. Send the old cookie again with its CSRF header.
4. Use the access token issued by the successful rotation, then inspect the session list.

**Expected:** first refresh rotates successfully; replay returns `401` and revokes that session family; the previously issued access token is rejected; another unrelated device session remains active until logout-all.

**Acceptance criteria:** no plaintext refresh token is present in database rows, concurrent rotation cannot create two live token branches, and logout-all revokes all of the user's session families.
