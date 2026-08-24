import type { AppProps } from "next/app";
import Head from "next/head";
import "../styles/globals.css";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>Sui Gas Price — Testnet</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Live Sui testnet reference gas price, epoch info, and system state summary." />
      </Head>
      <Component {...pageProps} />
    </>
  );
}