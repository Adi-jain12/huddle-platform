import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { Toaster } from "sonner";
import SiteFooter from "@/components/site-footer";
import { Providers } from "@/providers/providers";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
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
      className={`${manrope.variable} h-full antialiased`}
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
                fontFamily: "var(--font-manrope)",
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}