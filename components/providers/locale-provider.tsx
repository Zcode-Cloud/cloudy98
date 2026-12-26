'use client';

import { createContext, useContext, type ReactNode } from 'react';

interface LocaleContextValue {
  locale: string;
  dir: 'rtl' | 'ltr';
}

const LocaleContext = createContext<LocaleContextValue>({ locale: 'ku', dir: 'rtl' });

export function LocaleProvider({
  locale,
  dir,
  children
}: {
  locale: string;
  dir: 'rtl' | 'ltr';
  children: ReactNode;
}) {
  return (
    <LocaleContext.Provider value={{ locale, dir }}>{children}</LocaleContext.Provider>
  );
}

export function useLocaleContext() {
  return useContext(LocaleContext);
}
