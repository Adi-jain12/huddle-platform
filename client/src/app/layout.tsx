import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import SiteFooter from "@/components/site-footer";
import { Providers } from "@/providers/providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Huddle | Explore activities",
  description: "Find activities and meet people around you.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>
          {children}
          <SiteFooter />
          <Toaster
            closeButton
            duration={4000}
            mobileOffset={{ top: "16px", left: "16px", right: "16px" }}
            position="top-right"
            theme="light"
            toastOptions={{
              style: {
                background: "var(--color-surface)",
                border: "1px solid var(--color-borders)",
                borderRadius: "0.875rem",
                color: "var(--color-deep-brown)",
                fontFamily: "var(--font-geist-sans)",
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
