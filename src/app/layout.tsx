import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/app-providers";
import { Navbar } from "@/components/layout/navbar";
import { SiteFooter } from "@/components/layout/site-footer";
import { StickyPostCta } from "@/components/layout/sticky-post-cta";
import { AuthModal } from "@/components/auth/auth-modal";
import { InquiryDialog } from "@/components/inquiry/inquiry-dialog";
import { PhotoshootDialog } from "@/components/photoshoot/photoshoot-dialog";
import { ContactDialog } from "@/components/contact/contact-dialog";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NCR Yards | Premium properties in Delhi NCR",
  description:
    "Buy, rent, and list properties across Delhi NCR. NCR Yards coordinates every deal — with professional photoshoots at affordable rates.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full scroll-smooth antialiased`}>
      <body className="min-h-full bg-white font-sans text-neutral-900">
        <AppProviders>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <SiteFooter />
          <StickyPostCta />
          <AuthModal />
          <InquiryDialog />
          <PhotoshootDialog />
          <ContactDialog />
        </AppProviders>
      </body>
    </html>
  );
}
