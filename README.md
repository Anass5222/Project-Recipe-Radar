# RecipeRadar — Application and Authentication Starter

A responsive Next.js application with an Express + PostgreSQL authentication service for **RecipeRadar — Pantry Meal Planner & Grocery List**.

## What's included

- 13 routes: Home, Login, Register, Dashboard, Pantry, Favorite Meals, Meal Finder, Grocery List, Notifications, Profile, Household Workspace, Catalog & Aisles, and People & Roles.
- Responsive side navigation and mobile menu.
- Editorial food-inspired visual system: sage green, warm cream, soft peach and olive tones.
- Motion transitions, hover states, floating food illustrations, animated progress bars and layered shadows.
- Interactive demo flows: add/edit/delete pantry items, save/unsave meals, add grocery items, check off shopping items, update profile details, and mark notifications as read.
- Role-based authentication backed by PostgreSQL: public registration always creates a User account; only an Admin can create Manager or Admin accounts.
- Per-account browser persistence for demonstration pantry, meal and grocery data using `localStorage`.
- External food photography from Unsplash and Google Fonts (DM Sans + Playfair Display).

## Tech stack

- Next.js 16 App Router + React + TypeScript (front-end)
- Express.js API + PostgreSQL (authentication and account roles)
- bcrypt password hashing + HTTP-only JWT session cookie
- Motion for React (`motion/react`) and Lucide React icons
- Custom responsive CSS

## Run locally

Requirements: Node.js 20.9 or newer and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

To create a production build:

```bash
npm run build
npm run start
```

## Routes

| URL | Screen |
|---|---|
| `/` | Landing page |
| `/login` | Login |
| `/register` | Registration |
| `/user/dashboard` | User dashboard |
| `/manager/dashboard` | Manager dashboard |
| `/admin/dashboard` | Admin dashboard |
| `/pantry` | Pantry inventory |
| `/meals` | Favorite meals |
| `/ai-suggestions` | Pantry-based meal suggestions |
| `/grocery` | Grocery list grouped by aisle |
| `/notifications` | Notifications |
| `/profile` | User profile and preferences |
| `/workspace` | Household workspace |
| `/catalog` | Ingredient categories and aisle order |
| `/users` | User roles and access overview |


## Authentication and account roles (Express + PostgreSQL)

The project includes an Express API and PostgreSQL schema for account authentication. The role stored in PostgreSQL is the source of truth. The registration form does **not** expose a role selector: every public registration is always saved as `USER`.

- **User**: created through the public registration page.
- **Manager**: created by a signed-in Admin from the Admin **User management** page.
- **Admin**: created by the initial server-side bootstrap or by an existing Admin from the same Admin page. There is no public Admin registration.
- A single login page is used for all roles. After login, the app loads the role from the API and redirects to `/user/dashboard`, `/manager/dashboard` or `/admin/dashboard` automatically.
- Login errors show “Incorrect email or password”; duplicate registrations show “This email address already exists”; successful registration shows a confirmation. These messages are available in English, French and Arabic.
- Logout clears the HTTP-only session cookie and returns the browser to the login page. If someone opens an authentication page while already signed in, they also see a logout control.
- Users are stored in PostgreSQL; passwords are hashed with bcrypt. Admin account creation and listing endpoints require an authenticated `ADMIN` role on the server, not just a hidden UI control.
- Demo pantry/meal/list data remains local to each signed-in account in the browser; those business records have not yet been migrated to PostgreSQL.

### Start the database and API

Requirements: Node.js 20.9+, npm, and Docker Desktop (or a PostgreSQL 16 database).

1. Start PostgreSQL from the project root:

   ```bash
   docker compose up -d postgres
   ```

2. Create the API environment file and edit the Admin email/password and JWT secret:

   ```bash
   cp server/.env.example server/.env
   ```

   Set `ADMIN_PASSWORD` to a private password of at least 12 characters and replace `JWT_SECRET` with a random secret of at least 32 characters. Do not commit `server/.env`.

3. Install API dependencies and create the initial Admin account (from the project root):

   ```bash
   cd server
   npm install
   npm run seed:admin
   npm run dev
   ```

4. In a second terminal, return to the project root, install front-end dependencies and start Next.js:

   ```bash
   npm install
   cp .env.example .env.local
   npm run dev
   ```

5. Open `http://localhost:3000/login` and sign in with the Admin credentials configured in `server/.env`. Open **User management** to create additional User, Manager or Admin accounts. Public users can register at `/register`; they always receive the `USER` role.

The API listens on `http://localhost:4000`. `NEXT_PUBLIC_API_URL` in `.env.local` must point to that address. For deployment, use HTTPS, set `COOKIE_SECURE=true`, use a managed PostgreSQL database, and set strong private secrets.

### Authentication API routes

| Method | Route | Permission |
|---|---|---|
| POST | `/api/auth/register` | Public; always creates `USER` |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authenticated session |
| POST | `/api/auth/logout` | Clears current session |
| GET | `/api/admin/users` | Admin only |
| POST | `/api/admin/users` | Admin only; creates selected role |

## Important: demo mode vs. real back-end

This deliverable contains a Next.js front-end and a starter Express/PostgreSQL authentication service. Pantry, meals, grocery lists and notifications still use demonstration data stored in the browser.

- Login and registration use the Express API and PostgreSQL accounts described above.
- Meal Finder uses sample suggestions; it does not call the Flask AI service yet.
- Catalog, dashboard statistics, notifications, pantry, meals and grocery changes still use demonstration data in the browser. They are not yet persisted to PostgreSQL.

Before production, create server-side APIs for pantry, meals, grocery lists, notifications, catalog and household workspaces; enforce user/household ownership on every API query; and connect the Meal Finder to the Flask AI service. The authentication API is connected, but the other business modules remain demo data.

`NEXT_PUBLIC_API_URL` in `.env.example` points to the Express API.

## External assets

Food photos are loaded from `images.unsplash.com`; fonts are loaded from Google Fonts. An internet connection is needed to display those external assets. The app layout and controls still render if an image request fails.

## Languages

A language selector is available on the landing page, login/register screens and the app workspace. Choose English, French or Arabic. The selected language is saved in the browser. Arabic enables right-to-left document direction and corresponding layout alignment. The translation dictionary covers common navigation and interface labels; add project-specific phrases to `components/LanguageProvider.tsx` to extend coverage across every screen.

## Runtime fix

The Meal Finder page uses the `Leaf` icon and now imports it from `lucide-react` to prevent the `ReferenceError: Leaf is not defined` runtime crash.

## Role-specific spaces
The sidebar and dashboard are selected from the authenticated role returned by the API. There is no role-switching menu. User accounts cannot assign themselves Manager or Admin privileges. The `/api/admin/users` endpoints enforce Admin permissions on the server. The remaining demo business data and screens still need their own server-side API and ownership checks before production.
