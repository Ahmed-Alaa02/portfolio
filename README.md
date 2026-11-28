# Modern Developer Portfolio

A stunning, modern portfolio website built with Next.js, Tailwind CSS, and Framer Motion. Features a premium dark mode design with smooth animations and micro-interactions.

## Features

- ✨ Modern, clean, and professional design
- 🌙 Premium dark mode aesthetic
- 🎬 Smooth animations with Framer Motion
- 📱 Fully responsive (mobile-first)
- 🚀 Optimized for performance
- 🔍 SEO-friendly
- ⚡ Built with Next.js 16 and TypeScript

## Tech Stack

- **Framework:** Next.js 16 (App Router, React 19)
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **Language:** TypeScript
- **Deployment:** Vercel (recommended)

## Getting Started

### Prerequisites

- Node.js 24 recommended (20.9+ required by Next.js 16; 22+ to run the Playwright tests)
- npm or yarn package manager

### Installation

1. Clone the repository:

```bash
git clone <your-repo-url>
cd my-portfolio
```

2. Install dependencies:

```bash
npm install
```

3. Run the development server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

### Checks

```bash
npm ci
npm run typecheck          # TypeScript
npm run lint               # ESLint (flat config; `next lint` was removed in Next.js 16)
npm run build
npx playwright install chromium   # once per machine
npm test                   # Playwright end-to-end suite + image regression test
```

`npm test` runs both suites against the production build (each starts its own
`next start`). They can also target a running deployment:

```bash
E2E_BASE_URL=https://<preview-url> npm test
# if the preview uses Deployment Protection:
VERCEL_AUTOMATION_BYPASS_SECRET=<secret> E2E_BASE_URL=https://<preview-url> npm test
```

The Playwright suite (`tests/e2e`) covers navigation, Arabic/English switching,
WhatsApp links, the demo store (filters, search, cart, checkout, demo orders,
dashboard), SEO/noindex, security headers and mobile layout. Any console error
or uncaught exception fails a test. The tests need Node.js 22+ (Playwright's
requirement); the site itself runs on 20.9+.

`test:image-abort` starts its own `next start`, disconnects from cold
`/_next/image` requests and checks that the same URLs still respond. It guards
against [vercel/next.js#96538](https://github.com/vercel/next.js/issues/96538),
which hangs those URLs until a restart on Next.js versions before 16.4.0.

## Site structure

- `/` — developer portfolio (`src/app/(portfolio)`), English by default with an Arabic toggle.
- `/shops` — website services for small businesses (`src/app/(business)`), Arabic by default.
- `/demo/gift-shop` — fictional demo store and demo dashboard. Front-end only:
  no payments, no backend, nothing a visitor types is stored. Marked `noindex`.

The two route groups have separate root layouts so the Arabic pages are served
as `lang="ar" dir="rtl"`; moving between them is a full page load.

## Customization

### Update Personal Information

1. **Hero Section** (`src/components/sections/Hero.tsx`):
   - Change your name and tagline
2. **Projects** (`src/components/sections/Projects.tsx`):
   - Update the `projects` array with your own projects
   - Add real URLs for live demos and GitHub repos

3. **Skills** (`src/components/sections/Skills.tsx`):
   - Modify the `skills` object with your technologies

4. **About** (`src/components/sections/About.tsx`):
   - Update your bio and professional journey

5. **Contact** (`src/components/sections/Contact.tsx`):
   - Add your email, phone, and social media links
   - Configure form submission (currently logs to console)

### Color Scheme

The color scheme can be customized in `tailwind.config.ts`:

- Primary colors (blue shades)
- Dark theme colors
- Custom animations

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Import your repository on [Vercel](https://vercel.com)
3. Vercel will automatically detect Next.js and deploy

### Node.js version

`package.json` pins `"engines": { "node": "24.x" }`, which Vercel uses instead
of the dashboard setting. The build and the test suites have been run on
Node.js 20.9, 22, 24 and 26.

### Vercel Preview checklist

1. Push the branch (or run `vercel deploy` without `--prod`); Vercel builds a
   Preview automatically. No environment variables are required.
2. Previews get `X-Robots-Tag: noindex` from Vercel, and preview builds allow
   the Vercel Toolbar in the CSP (`next.config.js`). Production stays strict.
3. Run the suites against the preview URL (see [Checks](#checks)).
4. The contact form only sends from domains allowed in EmailJS (below), so on a
   `*.vercel.app` preview it shows the error dialog unless that URL is allowed.

### EmailJS (contact form)

In the EmailJS dashboard:

- **Account → Security → Domains:** allow `https://www.ahmedalaa.info` (the
  production origin) and `https://ahmedalaa.info`. Add a preview URL only
  temporarily if you want to test sending there.
- Optional: enable reCAPTCHA v2 on the template for stronger spam protection
  (needs a `g-recaptcha-response` value from the form).

In code, the form drops bot submissions (hidden honeypot field, minimum fill
time), blocks headless browsers and limits sends to one per 30 seconds.

### Self-hosting with `next start`

- Use Node.js 20.9+ and Next.js 16.4.0 or later (earlier versions are affected
  by the image hang described under [Checks](#checks)).
- Image optimization uses `sharp`, which Next.js installs as a dependency.
- Security headers (CSP, frame, referrer, permissions, HSTS) are set in
  `next.config.js`; if a proxy or CDN also sets them, keep one source of truth.

### Deploy to Other Platforms

The portfolio can be deployed to any platform that supports Next.js:

- Netlify
- Railway
- AWS Amplify
- DigitalOcean

## Project Structure

```
my-portfolio/
├── src/
│   ├── app/
│   │   ├── globals.css       # Global styles
│   │   ├── layout.tsx        # Root layout with SEO
│   │   └── page.tsx          # Main page
│   ├── components/
│   │   └── sections/         # All section components
│   │       ├── Hero.tsx
│   │       ├── Projects.tsx
│   │       ├── Skills.tsx
│   │       ├── About.tsx
│   │       └── Contact.tsx
│   └── lib/
│       └── animations.ts     # Framer Motion variants
├── public/                   # Static assets
├── tailwind.config.ts        # Tailwind configuration
├── tsconfig.json            # TypeScript configuration
└── package.json             # Dependencies
```

## License

This project is open source and available under the MIT License.

## Contact

Feel free to reach out if you have any questions or suggestions!

- Email: your.email@example.com
- GitHub: [@yourusername](https://github.com/yourusername)
- LinkedIn: [Your Name](https://linkedin.com/in/yourusername)

# portfolio

Personal portfolio website showcasing my projects, skills, and experience as a PHP Laravel backend developer.
