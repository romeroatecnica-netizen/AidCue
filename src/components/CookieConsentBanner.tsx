import React, {useState} from 'react';
import {ShieldCheck, SlidersHorizontal, X} from 'lucide-react';
import {CONSENT_STRINGS, TRUST_NAV_LABELS} from '../data/legalPages';
import {getPageHref} from '../i18n/config';
import {pickText} from '../i18n/helpers';
import type {LangCode, SitePage} from '../types';

export const CONSENT_STORAGE_KEY = 'aidcue_consent_v1';

export interface ConsentRecord {
  version: string;
  tcfCompatible: true;
  essential: true;
  advertising: boolean;
  updatedAt: string;
}

export function loadStoredConsent(): ConsentRecord | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConsentRecord>;
    if (typeof parsed.advertising === 'boolean') {
      return {
        version: parsed.version || '1.0',
        tcfCompatible: true,
        essential: true,
        advertising: parsed.advertising,
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveStoredConsent(advertising: boolean): ConsentRecord {
  const record: ConsentRecord = {
    version: '1.0',
    tcfCompatible: true,
    essential: true,
    advertising,
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage write errors
    }
    (window as Window & {__aidcueConsent?: ConsentRecord}).__aidcueConsent = record;
  }
  return record;
}

export const CookieConsentBanner: React.FC<{
  lang: LangCode;
  open: boolean;
  initialAdvertising: boolean;
  onSave: (advertising: boolean) => void;
  onNavigatePage: (page: SitePage) => void;
  onCloseIfSaved?: () => void;
  hasSavedRecord: boolean;
}> = ({
  lang,
  open,
  initialAdvertising,
  onSave,
  onNavigatePage,
  onCloseIfSaved,
  hasSavedRecord,
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const [adsAllowed, setAdsAllowed] = useState(initialAdvertising);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="aidcue-consent-title"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white shadow-2xl print:hidden"
    >
      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-blue-700" />
                <h2
                  id="aidcue-consent-title"
                  className="font-display text-sm font-bold text-slate-900"
                >
                  {pickText(CONSENT_STRINGS.title, lang)}
                </h2>
              </div>
              {hasSavedRecord && onCloseIfSaved && (
                <button
                  type="button"
                  onClick={onCloseIfSaved}
                  aria-label="Close"
                  className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {pickText(CONSENT_STRINGS.summary, lang)}
            </p>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              {pickText(CONSENT_STRINGS.tcfNote, lang)}{' '}
              <a
                href={getPageHref(lang, 'privacy')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePage('privacy');
                }}
                className="font-semibold text-blue-700 underline hover:text-blue-900"
              >
                {pickText(TRUST_NAV_LABELS.privacy, lang)}
              </a>{' '}
              ·{' '}
              <a
                href={getPageHref(lang, 'cookies')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePage('cookies');
                }}
                className="font-semibold text-blue-700 underline hover:text-blue-900"
              >
                {pickText(TRUST_NAV_LABELS.cookies, lang)}
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowDetails((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{pickText(CONSENT_STRINGS.configure, lang)}</span>
            </button>
            <button
              type="button"
              onClick={() => onSave(false)}
              className="rounded-lg border border-slate-300 bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-200 transition-colors"
            >
              {pickText(CONSENT_STRINGS.rejectNonEssential, lang)}
            </button>
            <button
              type="button"
              onClick={() => onSave(true)}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition-colors"
            >
              {pickText(CONSENT_STRINGS.acceptAll, lang)}
            </button>
            {hasSavedRecord && onCloseIfSaved && (
              <button
                type="button"
                onClick={onCloseIfSaved}
                aria-label="Close"
                className="hidden lg:inline-flex rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {showDetails && (
          <div className="mt-4 grid gap-3 border-t border-slate-200 pt-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900">
                  {pickText(CONSENT_STRINGS.essentialTitle, lang)}
                </span>
                <span className="text-[11px] font-semibold text-emerald-700">
                  {pickText(CONSENT_STRINGS.alwaysActive, lang)}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                {pickText(CONSENT_STRINGS.essentialDesc, lang)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="aidcue-ads-consent-toggle"
                  className="text-xs font-bold text-slate-900 cursor-pointer"
                >
                  {pickText(CONSENT_STRINGS.adsTitle, lang)}
                </label>
                <input
                  id="aidcue-ads-consent-toggle"
                  type="checkbox"
                  checked={adsAllowed}
                  onChange={(e) => setAdsAllowed(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600 cursor-pointer"
                />
              </div>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                {pickText(CONSENT_STRINGS.adsDesc, lang)}
              </p>
            </div>

            <div className="sm:col-span-2 flex justify-end">
              <button
                type="button"
                onClick={() => onSave(adsAllowed)}
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800 transition-colors"
              >
                {pickText(CONSENT_STRINGS.savePreferences, lang)}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
