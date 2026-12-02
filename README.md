This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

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

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Testing the brokers player v3

Set `PLAYER_V3_HOST` (in `.env.local`) to a running v3, e.g. `http://localhost:3201/`.
`getIframe` still answers with player/v2 URLs; with the variable set, the iframes load
`/player/v3/` from that host instead. Unset, the page uses v2 as the API returns it.

To test against staging, `NEXT_PUBLIC_API_URL` must be `https://stagingapiv2.olecams.com`
and v3 must use the staging API too (`sendMessage("enabledevbug-devapi=1")`, then reload).

The room's **Propina 1** and **Toy 2** buttons send a tip from the server, as a real
partner does (`/brokers/tip`, test user, `pruebas: 1`). They reuse the page's partner
token: asking for a new one revokes the previous one, and the open iframe gets 403.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
