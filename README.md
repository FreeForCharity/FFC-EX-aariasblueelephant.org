# Aaria's Blue Elephant — ABE Website

A compassionate community platform for inclusive play and early intervention support.

## Manage this site

The "Manage this site" link in the website footer points here. Anyone on the charity's team who
wants to change the website starts with this section.

### Site owners: the charity's staff and board

You decide what the site says. You do not need to know any code. You describe a change in plain
English to an AI assistant, check the preview, and approve it.

1. **Get access.** Create a free GitHub account with two-factor sign-in turned on, then ask FFC
   to add you to this repository. Then
   [accept the repository invitation](https://ffcadmin.org/site-owner/accept-invitation/).
2. **Set up your AI assistant once.** Follow
   [Edit your charity's website](https://ffcadmin.org/site-owner/). It covers the one-time AI assistant and GitHub
   setup. When it asks which repository to use, give it `FreeForCharity/FFC-EX-aariasblueelephant.org`.
3. **Take the training.** [Site owner training](https://ffcadmin.org/site-owner/training/) covers making a first edit,
   previewing it and publishing it safely.
4. **Look up common changes.** The [common edits cookbook](https://ffcadmin.org/site-owner/common-edits/) shows how to update
   contact details, add an event, or swap a photo.

The optional FFC helper skills give your assistant FFC's rules and steps:

- Claude: <https://github.com/FreeForCharity/FFC-IN-Claude-Plugins>
- Gemini: <https://github.com/FreeForCharity/FFC-IN-Gemini-Gems/releases/download/latest/free-for-charity-helper.zip>

### Site managers: volunteers who make larger changes

You work in this repository directly, with an AI coding assistant or by hand.

- [Web developer training](https://ffcadmin.org/training/web-developer/)
- [Developer environment setup](https://ffcadmin.org/developer-environment-setup/), with separate guides for each AI coding
  tool
- [All FFC guides](https://ffcadmin.org/guides/)

### Getting help

The help section of [Edit your charity's website](https://ffcadmin.org/site-owner/) explains how to reach FFC,
including by text message. Please don't post personal details in GitHub issues; this repository
is public.

## Tech Stack

- **React 19** + TypeScript
- **Vite 6** (build tool)
- **React Router DOM 7** (routing)
- **Supabase** (auth + database)
- **Recharts** (dashboard analytics)
- **Lucide React** (icons)

## Getting Started

### Prerequisites

- Node.js 18+
- A Supabase project (see Environment Setup)

### Installation

```bash
pnpm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Development

```bash
pnpm run dev
```

### Production Build

```bash
pnpm run build
pnpm run preview
```

### Type Check / Lint

```bash
pnpm run lint
```

## Deployment

This project is configured for deployment on **Vercel**, **Netlify**, or any static host that supports SPA routing.

For Netlify, add a `_redirects` file:

```
/*  /index.html  200
```

For Vercel, add a `vercel.json`:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/" }]
}
```

## Project Structure

```
/
├── components/     # Shared UI components
├── context/        # React context providers (Auth, Data)
├── lib/            # Third-party client setup (Supabase)
├── pages/          # Route-level page components
├── public/         # Static assets
├── constants.ts    # App-wide constants and mock data
├── types.ts        # TypeScript type definitions
└── App.tsx         # Root app with routing
```
