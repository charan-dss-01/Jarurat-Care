import { JetBrains_Mono, Manrope } from "next/font/google";
import "./globals.css";
import "leaflet/dist/leaflet.css";
import FloatingChatbot from "./components/floating-chatbot";
import Navbar from "./components/navbar";

const manrope = Manrope({
  variable: "--font-ui-sans",
  subsets: ["latin"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-ui-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Jarurat Care",
  description: "AI-powered healthcare support for faster help, emergency insights, and volunteer matching.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${jetBrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-gray-900 text-gray-100">
        <div className="relative flex min-h-screen flex-col overflow-x-hidden">
          <div className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -top-32 -left-40 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
            <div className="absolute -right-32 -bottom-40 h-96 w-96 rounded-full bg-cyan-400/15 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(8,47,73,0.25),transparent_55%)]" />
          </div>
          <Navbar />
          <main className="flex-1">{children}</main>
          <FloatingChatbot />
        </div>
      </body>
    </html>
  );
}
