import type { Metadata } from "next";
import { Schibsted_Grotesk, Martian_Mono, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import LightRays from "@/components/LightRays";
import Navbar from "../Component/Navbar";
import Footer from "../Component/Footer";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const schibstedGrotesk = Schibsted_Grotesk({
  variable: "--font-schibsted-grotesk",
  subsets: ["latin"],
});

const martianMono = Martian_Mono({
  variable: "--font-martian-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DevEvent",
  description: "The Hub for Every Dev Event You Mustn't Miss",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body
        id="top"
        className={cn(
          "min-h-screen",
          "antialiased",
          schibstedGrotesk.variable,
          martianMono.variable,
          "font-sans",
          geist.variable,
        )}
      >
        <Navbar />

        <div className="absolute inset-0 top-0 z-[-1]  min-h-screen">
          <LightRays
            raysOrigin="top-center-offset"
            raysColor="#FF00FF"
            raysSpeed={0.5}
            lightSpread={0.9}
            rayLength={1.2}
            pulsating={false}
            fadeDistance={1.0}
            saturation={1.0}
            followMouse={true}
            mouseInfluence={0.3}
            noiseAmount={0.0}
            distortion={0.01}
            className="custom-rays"
          />
        </div>

        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
