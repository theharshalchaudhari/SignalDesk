# Public signaldesk Web

The public-facing signaldesk website. It reads published profiles and content from the signaldesk backend API, while the shared course catalog and enrollment services are provided by workspace packages and the backend.

Configure `signaldesk_API_URL`, `signaldesk_PUBLIC_SLUG`, and `NEXT_PUBLIC_SITE_URL` in the deployment environment. The slug must match the profile slug saved in the authenticated client workspace.

Run `pnpm --filter @signaldesk/web dev` from the repository root.

For local development, Next.js reads its environment files from this app directory. Put `signaldesk_API_URL` and the Firebase Web app values in `apps/frontend/.env.local`; values defined only in the repository-root `.env` are not automatically loaded by this app. The older `academy_API_URL` name is still accepted for existing local configurations.

## Google sign-in and course enrollment

Enable Google as a provider in Firebase Authentication and add the deployed site domain to Firebase's authorized domains. Set the `NEXT_PUBLIC_FIREBASE_*` Web app configuration values in the frontend environment. The backend needs its existing `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` service-account settings to validate sign-in and query Firestore. Keep the service-account private key server-side; never use a `NEXT_PUBLIC_` prefix for it.

Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` only in the backend environment. Apply `infrastructure/migrations/202612200001_course_payments.sql` before enabling checkout. The single source of truth for course prices is `packages/course-catalog`.

Course enrollment currently records a user's course selection without charging them. It uses the additive `CourseDirectEnrollment` table in `dataconnect/schema/schema.gql`; inspect and apply that schema change through Firebase Data Connect before enabling this endpoint against the deployed service. Online payment remains separate and is not triggered by the current Enroll button.

Authenticated API requests also verify that the linked Firebase account still exists and is enabled. A deleted or disabled Firebase account is signed out on the next session check or authenticated request, and the browser clears its Firebase auth state and signaldesk session cookie.

Google sign-in also links an existing signaldesk account when the Google token proves ownership of the same verified email and that account has no Firebase UID yet. If its old Firebase UID was deleted, a fresh verified Google sign-in can replace that stale UID and revoke the account's old signaldesk sessions. Accounts linked to an active Firebase UID are not reassigned.

On the first successful Firebase sign-in, users with an email are added to the Firestore `earlyAccess` waitlist using their normalized email as the document ID. New entries have `enabled: false`; set the boolean field to `true` to grant access. Existing documents keyed by Firebase UID remain supported and take precedence. Missing or disabled entries keep the signed-in user on the unavailable message.

The database migration at `infrastructure/migrations/202612040001_signaldesk_content.sql` must also be applied before the signaldesk API can serve published content.
