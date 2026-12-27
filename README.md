# RivoCity Website

Official RivoCity public website and local-commerce marketplace.

## Local development

1. Install dependencies with \`npm ci\`.
2. Copy \`.env.example\` to \`.env.local\`.
3. Set the public Supabase project URL and anon/publishable key:
   - \`VITE_SUPABASE_URL\`
   - \`VITE_SUPABASE_ANON_KEY\`
4. Start the Vite development server with \`npm run dev\`.

Only public Supabase credentials belong in browser environment variables. Never expose a service-role key.

## Marketplace routes

- \`/\` — Marketplace homepage
- \`/shop\` — Active, in-stock product catalogue
- \`/stores\` — Approved store directory (requires public SELECT access under current RLS)
- \`/store/:id\` — Store products and profile
- \`/product/:id\` — Product details
- \`/cart\` — Browser cart
- \`/login\` — Shared Supabase customer authentication
- \`/checkout\` — Checkout readiness and saved address selection
- \`/orders\` and \`/orders/:id\` — Customer order history and details
- \`/account\` — Customer account

The former marketing homepage remains available at \`/platform\`. Existing marketing routes remain intact.

## Backend boundaries

The website uses the existing Supabase project and existing public/authenticated APIs. It does not create tables, change RLS, add RPCs, or use a service-role key. Features blocked by existing RLS or incomplete backend validation remain disabled and report the dependency rather than bypassing security.
