"use client";

import { useEffect } from "react";

/** Корневой layout статичный (не читает cookie), поэтому lang у <html> после смены языка обновляем здесь. */
export function HtmlLang({ locale }: { locale: string }) {
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return null;
}
