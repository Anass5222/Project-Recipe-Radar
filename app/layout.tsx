import type { Metadata } from "next";
import "./globals.css";
import { DemoProvider } from "@/components/DemoStore";
import { LanguageProvider } from "@/components/LanguageProvider";
import { GlobalLanguageSwitcher } from "@/components/GlobalLanguageSwitcher";
import { AuthProvider } from "@/components/AuthContext";

export const metadata: Metadata = {
  title: "RecipeRadar — A little more delicious, every day",
  description: "Your pantry, meal ideas and grocery list in one calm kitchen companion.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider><AuthProvider><DemoProvider>{children}<GlobalLanguageSwitcher /></DemoProvider></AuthProvider></LanguageProvider>
      </body>
    </html>
  );
}
