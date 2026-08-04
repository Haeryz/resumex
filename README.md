This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Resume editor

`/profile` is a visual-first resume editor. Profile fields and section ordering are stored in the browser, while LaTeX source is available only through the optional advanced mode.

PDF compilation is delegated to a remote service so the app remains compatible with Vercel serverless deployments. Set `LATEX_COMPILE_URL` and, when required, `LATEX_COMPILE_TOKEN`. The adapter accepts either an `application/pdf` response or JSON shaped like `{ "pdf": "<base64>" }` / `{ "pdf_url": "https://..." }`. TypeTeX's documented compile endpoint can be used by setting `LATEX_COMPILE_URL=https://api.typetex.dev/v1/compile` and its Bearer token in `LATEX_COMPILE_TOKEN`. Without it, the visual editor and source editor still work, but PDF compilation reports that the compiler is not configured.

GitHub repository import uses a GitHub OAuth App. Set `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, and the matching `GITHUB_REDIRECT_URI` in the deployment. Users connect with the `Continue with GitHub` button; the access token stays in an HTTP-only cookie, and selected repositories can be inserted into Projects or Experience.

After selecting repositories, `Digest with AI` downloads bounded source excerpts server-side, sends them to the MiniMax model through the W&B inference endpoint described in `models.md`, and saves STAR-style context plus resume-ready entries in the profile's local draft. Set `WANDB_API_KEY` to enable it.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
