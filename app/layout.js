import { Bodoni_Moda, Jost } from "next/font/google";
import "./globals.css";

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
  display: "swap",
  adjustFontFallback: false,
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-jost",
  display: "swap",
});

export const metadata = {
  title: "Pink Blue Salon",
  description:
    "Pink Blue Salon is a calm unisex hair and beauty studio in Electronic City, Bengaluru. Beauty, redefined.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAF7F2",
};

// Set before first paint so reduced-motion visitors never see the animated states.
const motionScript =
  "try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('reduced-motion')}catch(e){}";

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${bodoni.variable} ${jost.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
