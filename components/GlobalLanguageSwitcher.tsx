"use client";
import { useLanguage, type Language } from "@/components/LanguageProvider";
export function GlobalLanguageSwitcher() {
  const { language, setLanguage } = useLanguage();
  return <label className="global-language-switch" aria-label="Choose language"><span>文</span><select value={language} onChange={(e) => setLanguage(e.target.value as Language)}><option value="en">English</option><option value="fr">Français</option><option value="ar">العربية</option></select></label>;
}
