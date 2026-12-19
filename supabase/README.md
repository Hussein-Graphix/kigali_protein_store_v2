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
   - `migrations/20261219010000_admin_customer_management.sql`
   - `migrations/20261219020000_product_catalog_management.sql`
   - `migrations/20261219030000_admin_product_creation.sql`
   - `migrations/20261219040000_custom_categories_profiles_and_in_app_messaging.sql`

3. In Supabase **Project Settings → API**, copy the project URL and the public anon/publishable key to a local `.env` file:

   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-or-publishable-key
   ```

4. Restart the Vite dev server (and configure the same public environment variables in the production host).
5. In **Authentication → URL Configuration**, add the app's `/account?resetPassword=true` URL to the redirect allow list for local development and production. Password recovery links return to this page.
6. In **Authentication → Users**, create the admin account with the email/password you choose. Do not put an admin password in source code or a client-side environment variable.
7. In the SQL Editor, grant that account admin access by replacing the email below:

   ```sql
   update public.profiles
   set role = 'admin'
   where lower(email) = lower('your-admin@example.com');
   ```

   Confirm the statement updated exactly one profile. Customer registrations are assigned the `customer` role by the database trigger and cannot promote themselves.

8. To enable email alerts with [Resend](https://resend.com/):

   - In Resend, create an API key with permission to send email and verify a domain you control. Complete the DNS verification Resend provides. A Resend test-domain sender can only deliver to permitted/verified recipients; use your verified store domain for customer notifications.
   - Install and authenticate the [Supabase CLI](https://supabase.com/docs/guides/cli), then from this project directory link the intended Supabase project. Get its project reference from **Supabase Dashboard → Project Settings → General**:

     ```powershell
     supabase login
     supabase link --project-ref YOUR_PROJECT_REF
     ```

   - Set the Resend key and a sender address on the verified domain, then deploy the function:

     ```powershell
     supabase secrets set RESEND_API_KEY=re_your_key EMAIL_FROM="Kigali Protein Store <orders@your-verified-domain.com>"
     supabase functions deploy send-order-email
     ```

   Keep the real Resend key in your local terminal only. Never commit it, put it in `.env`, or use a `VITE_*` variable. The function uses Supabase's server-side credentials; never expose a service-role key to the browser.

   - Test by submitting a signed-in customer order and confirming it appears in the admin inbox and admin email. Then enable email notifications in a customer account, approve an order in the admin panel, and verify the customer receives the approval email. Approval emails are not sent to customers who have not opted in. In-app inbox updates work without Resend.

   If a notification email fails, the saved order and in-app notification remain intact. Check **Supabase Dashboard → Edge Functions → Logs** for `send-order-email`; verify the Resend API key, verified sender/domain, recipient address, and deployed function. Do not share API keys in logs or chat.

Orders must be placed while signed in so the customer's account can receive approval notifications. New orders appear in each admin's app inbox and send an email to admin profiles. When an admin confirms an order in the app, the customer's in-app inbox is always updated; an approval email is sent only if the customer opted in under **Account settings**. Customers can update their name, phone number, and delivery location there; saved phone numbers and locations prefill checkout.

Admins can review customer order histories and manage customer names, phone numbers, delivery locations, and email notification preferences from the admin panel. Customer changes are saved through an admin-only database function. Admins can create products, update shared stock, product names, prices, package choices, and flavors, mark items out of stock, remove products from the storefront, restore them, upload/replace product images, and sign out from the admin panel. Product availability and options are checked at checkout; tracked inventory is deducted when an order is approved, and insufficient stock prevents approval. The second migration creates the public-read `product-assets` bucket and restricts uploads, replacements, and deletion to admins. The third migration allows users to update only their own contact preferences and lets admins read the user directory. The product catalog migrations add fields and management functions for products created in the admin panel.

The `20261219040000_custom_categories_profiles_and_in_app_messaging.sql` migration enables admin-created product categories, profile pictures, and customer-to-admin in-app conversations. Admins can create categories while adding products or managing stock; customers can filter the catalog by those categories. Customers and admins can upload or remove their own profile picture from account settings. Avatar images are publicly viewable, while uploads and deletion are limited to the owning account. The customer account and admin panel each have a **Store messages / Customer messages** area for private replies; these messages stay inside the app and do not send email or WhatsApp messages.

Customers and admins can request a password reset from the account sign-in page and update their password after signing in from their account settings or the admin security panel. Configure the reset redirect URL above before using email recovery.

Never use a Supabase service-role/secret key in this frontend. Row-level security policies restrict profile, order, notification, product, and storage access.

If Account settings says the profile settings migration is missing, the app is connected to a database where migration `20261217020000_profile_settings_and_admin_directory.sql` has not been applied. Run it in the Supabase SQL Editor, then reload the account page. The app cannot apply database migrations automatically.

If only the delivery location field is unavailable, apply `migrations/20261217030000_profile_location.sql` after the profile settings migration.
