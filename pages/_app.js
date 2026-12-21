import Head from 'next/head';
import '../styles/globals.css';
import Translator from '../components/Translator';
import { site } from '../config/site';

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>{site.name}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/logo.svg" />
      </Head>
      <Component {...pageProps} />
      <Translator />
    </>
  );
}
