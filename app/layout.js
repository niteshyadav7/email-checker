import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-sans",
});

export const metadata = {
  title: "Reacher — Bulk Email Verification Dashboard",
  description:
    "Verify email addresses in bulk with real-time SMTP checks, MX validation, disposable detection, and exportable reports. Self-hosted, no external dependencies.",
  keywords: ["email verification", "bulk email checker", "SMTP validation", "MX lookup", "disposable email"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className={plusJakarta.className}>{children}</body>
    </html>
  );
}
