# Ambulance First — Customer Care & Quotation Hub

Frontend-only React + TypeScript application converted from the supplied Google AI Studio project.

## Technology

- React 19 + TypeScript
- Vite 8
- React Router
- Tailwind CSS 4
- Recharts, Motion, Lucide React

## Quick start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build and preview

```bash
npm run lint
npm run build
npm run preview
```

## Current data and integration mode

This version is frontend-only. Customer Care operations use the existing mock repository and browser local storage. The repository interface is retained as the integration boundary for a future Supabase implementation. No Supabase project is connected, and actions performed with mock data are not shared with other users or persisted on a server.

The customer-facing assistant and agent copilot use local deterministic demo responses. No Gemini API key, Express server, or server endpoint is required. The assistant does not create a real booking or confirm vehicle availability, dispatch, ETA, or official pricing.

Operations and Admin use the shared `/staff/sign-in` page. In development, the `admin` demo account (password `demo123`) opens Admin; `ops.agent`, `lahari`, and `supervisor` open Operations. With Supabase configured, the app reads `staff_role` or `role` from trusted `app_metadata`; recognized roles are `ADMIN`/`ADMINISTRATOR`, `OPERATOR`, and `SUPERVISOR`. Missing or unrecognized roles are denied dashboard access.

## Future Supabase integration

When backend work begins:

1. Add `@supabase/supabase-js` and create a typed Supabase client.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env.local`.
3. Implement the existing `CustomerCareApi` interface with Supabase queries/RPCs.
4. Configure trusted `app_metadata` roles and enforce matching authorization on the backend.
5. Add database policies, validation, audit logging, and realtime subscriptions.

Never place a Supabase service-role key or other privileged secret in a Vite `VITE_` environment variable.

## Important

This is a frontend prototype, not a production dispatch system. Verify all workflows and connect authenticated backend services before using real customer or patient information.
