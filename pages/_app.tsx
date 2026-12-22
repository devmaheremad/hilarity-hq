import { Navbar } from "@/components";
import theme from "@/components/theme";
import "../styles/globale.css";
import { ThemeProvider } from "@emotion/react";
import { CssBaseline } from "@mui/material";
import { GoogleOAuthProvider } from "@react-oauth/google";
import type { AppProps } from "next/app";
import Head from "next/head";
import { Provider } from "react-redux";
import store, { persistor } from "@/store/store";
import { PersistGate } from "redux-persist/integration/react";
import { BASE_URL } from "@/utils";

// The site's one official address, for the link preview (WhatsApp, LinkedIn, X).
const SITE_URL = "https://hilarity-hq.vercel.app";
const SHARE_IMAGE = `${SITE_URL}/assets/imgs/og-image.jpg`;
const DESCRIPTION =
	"Discover a world of videos with our all-in-one platform. Explore and enjoy videos from a wide range of categories - everything from music and entertainment to education and technology.";

export default function App({ Component, pageProps, router }: AppProps) {
	const pagePath = router.asPath.split(/[?#]/)[0];
	// A prerendered dynamic page only knows its pattern ("/profile/[profileId]"), which is not an address.
	const pageUrl = pagePath.includes("[") ? null : `${SITE_URL}${pagePath}`;
	return (
		<>
			<Head>
				<meta name="viewport" content="initial-scale=1, width=device-width" />
				<meta name="description" content={DESCRIPTION} />
				<title>Hilarity HQ</title>
				<meta property="og:type" content="website" key="og:type" />
				<meta property="og:site_name" content="Hilarity HQ" key="og:site_name" />
				<meta property="og:title" content="Hilarity HQ" key="og:title" />
				<meta property="og:description" content={DESCRIPTION} key="og:description" />
				{pageUrl ? <meta property="og:url" content={pageUrl} key="og:url" /> : null}
				<meta property="og:image" content={SHARE_IMAGE} key="og:image" />
				<meta property="og:image:type" content="image/jpeg" key="og:image:type" />
				<meta property="og:image:width" content="1200" key="og:image:width" />
				<meta property="og:image:height" content="630" key="og:image:height" />
				<meta property="og:image:alt" content="Hilarity HQ: discover a world of videos" key="og:image:alt" />
				<meta name="twitter:card" content="summary_large_image" />
				<link rel="icon" href={`${BASE_URL}/favicon.ico`} title="favicon" />
			</Head>
			<Provider store={store}>
				<PersistGate persistor={persistor}>
					<GoogleOAuthProvider
						clientId={`${process.env.NEXT_PUBLIC_GOOGLE_API_TOKEN}`}
					>
						<ThemeProvider theme={theme}>
							{/* CssBaseline kickstart an elegant, consistent, and simple baseline to build upon. */}
							<CssBaseline />
							<Navbar />
							<main className={"min-h-100vh"}>
								<Component {...pageProps} />
							</main>
						</ThemeProvider>
					</GoogleOAuthProvider>
				</PersistGate>
			</Provider>
		</>
	);
}
