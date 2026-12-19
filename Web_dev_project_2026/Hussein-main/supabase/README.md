# Supabase setup

Supabase provides shared authentication, product and stock updates, product image storage, and order inboxes.

1. Create a Supabase project.
2. In the Supabase SQL Editor, run these migrations in order:
   - `migrations/20261217000000_global_admin_store.sql`
   - `migrations/20261217010000_order_inbox_and_product_storage.sql`
   - `migrations/20261217020000_profile_settings_and_admin_directory.sql`
   - `migrations/20261217030000_profile_location.sql`
   - `migrations/20261217040000_admin_order_archive.sql`
   - `migrations/20261217050000_order_messaging.sql`
   - `migrations/20261217060000_server_order_pricing.sql`
   - `migrations/20261219000000_admin_order_cleanup.sql`

3. In Supabase **Project Settings → API**, copy the project URL and the public anon/publishable key to a local `.env` file:

   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-or-publishable-key
   ```

4. Restart the Vite dev server (and configure the same public environment variables in the production host).
5. In **Authentication → Users**, create the admin account with the email/password you choose. Do not put an admin password in source code or a client-side environment variable.
6. In the SQL Editor, grant that account admin access by replacing the email below:

   ```sql
   update public.profiles
   set role = 'admin'
   where lower(email) = lower('your-admin@example.com');
   ```

   Confirm the statement updated exactly one profile. Customer registrations are assigned the `customer` role by the database trigger and cannot promote themselves.

7. To enable email alerts, deploy the Edge Function and set its server-only email provider secrets. This setup uses [Resend](https://resend.com/) with a verified sender:

   ```powershell
   supabase functions deploy send-order-email
   supabase secrets set RESEND_API_KEY=your-resend-api-key EMAIL_FROM="Kigali Protein Store <orders@your-verified-domain.com>"
   ```

   Run these commands from the linked Supabase project. Do not commit the Resend key or put it in `VITE_*` variables. The Supabase Edge Function runtime supplies the project credentials it needs; the service-role key must never be exposed to the browser.

Orders must be placed while signed in so the customer's account can receive approval notifications. New orders appear in each admin's app inbox and send an email to admin profiles. When an admin confirms an order in the app, the customer's in-app inbox is always updated; an approval email is sent only if the customer opted in under **Account settings**. Customers can update their name, phone number, and delivery location there; saved phone numbers and locations prefill checkout.

Admins can review platform users, their order history, and contact details in the admin panel; they can also update shared stock and product details and upload/replace product images. The second migration creates the public-read `product-assets` bucket and restricts uploads, replacements, and deletion to admins. The third migration allows users to update only their own contact preferences and lets admins read the user directory.

Never use a Supabase service-role/secret key in this frontend. Row-level security policies restrict profile, order, notification, product, and storage access.

If Account settings says the profile settings migration is missing, the app is connected to a database where migration `20261217020000_profile_settings_and_admin_directory.sql` has not been applied. Run it in the Supabase SQL Editor, then reload the account page. The app cannot apply database migrations automatically.

If only the delivery location field is unavailable, apply `migrations/20261217030000_profile_location.sql` after the profile settings migration.
