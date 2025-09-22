import { createContext, useContext, useMemo, useState } from "react";

export type SupportedLanguage = "en" | "hi" | "ur";

type SettingsContextType = {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  isAnonymous: boolean;
  setAnonymous: (value: boolean) => void;
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<SupportedLanguage>("en");
  const [isAnonymous, setAnonymous] = useState<boolean>(false);

  const value = useMemo<SettingsContextType>(() => ({
    language,
    setLanguage,
    isAnonymous,
    setAnonymous,
  }), [language, isAnonymous]);

  const dir = language === 'ur' ? 'rtl' : 'ltr';

  return (
    <SettingsContext.Provider value={value}>
      <div dir={dir} lang={language} style={{ minHeight: '100%' }}>
        {children}
      </div>
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}


