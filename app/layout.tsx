
import type { Metadata } from "next";
import { Inter, Pacifico } from "next/font/google";
import "./globals.css";

const pacifico = Pacifico({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-pacifico',
})

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MoodTracker Pro - Your Personal Wellness Companion",
  description: "Track your daily moods, journal thoughts, manage inspiration, and organize tasks with our cutting-edge wellness application. Features beautiful analytics, local storage, and professional design.",
  keywords: "mood tracking, wellness, journal, task management, mental health, productivity",
  authors: [{ name: "MoodTracker Pro Team" }],
  creator: "MoodTracker Pro",
  publisher: "MoodTracker Pro",
  robots: {
    index: true,
    follow: true,
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
  },
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#6366f1' },
    { media: '(prefers-color-scheme: dark)', color: '#4f46e5' }
  ],
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180' },
    ],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    title: 'MoodTracker Pro - Your Personal Wellness Companion',
    description: 'Track your daily moods, journal thoughts, manage inspiration, and organize tasks with our cutting-edge wellness application.',
    siteName: 'MoodTracker Pro',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'MoodTracker Pro - Personal Wellness Dashboard',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MoodTracker Pro - Your Personal Wellness Companion',
    description: 'Track your daily moods, journal thoughts, manage inspiration, and organize tasks with our cutting-edge wellness application.',
    images: ['/og-image.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="google-site-verification" content="your-google-verification-code" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://cdn.jsdelivr.net" />
      </head>
      <body
        className={`${inter.variable} ${pacifico.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
