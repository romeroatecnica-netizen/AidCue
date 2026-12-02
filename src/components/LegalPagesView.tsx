import React, {useState} from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Cookie,
  ExternalLink,
  Mail,
  Send,
  Shield,
} from 'lucide-react';
import {
  ABOUT_CONTENT,
  CONTACT_CONTENT,
  COOKIES_CONTENT,
  LEGAL_NOTICE_CONTENT,
  PRIVACY_CONTENT,
  TRUST_NAV_LABELS,
} from '../data/legalPages';
import {SITE_CONTACT_EMAIL, getPageHref} from '../i18n/config';
import {pickText} from '../i18n/helpers';
import type {LangCode, SitePage} from '../types';

export const LegalPagesView: React.FC<{
  page: Exclude<SitePage, 'home'>;
  lang: LangCode;
  onNavigatePage: (page: SitePage) => void;
  onOpenCookieSettings: () => void;
}> = ({page, lang, onNavigatePage, onOpenCookieSettings}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topicId, setTopicId] = useState(CONTACT_CONTENT.topics[0].id);
  const [message, setMessage] = useState('');
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [formStatus, setFormStatus] = useState<'idle' | 'error' | 'sent' | 'copied'>('idle');

  const selectedTopicLabel = pickText(
    CONTACT_CONTENT.topics.find((t) => t.id === topicId)?.label ??
      CONTACT_CONTENT.topics[0].label,
    lang,
  );

  const buildComposedText = () => {
    return `[AidCue / Bastelar] ${selectedTopicLabel}\nName: ${name.trim()}\nEmail: ${email.trim()}\nLanguage: ${lang}\n\n${message.trim()}`;
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!name.trim() || !isEmailValid || !message.trim() || !acceptedPrivacy) {
      setFormStatus('error');
      return;
    }

    const subject = encodeURIComponent(`[AidCue] ${selectedTopicLabel} — ${name.trim()}`);
    const body = encodeURIComponent(buildComposedText());
    window.location.href = `mailto:${SITE_CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setFormStatus('sent');
  };

  const handleCopyMessage = async () => {
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!name.trim() || !isEmailValid || !message.trim() || !acceptedPrivacy) {
      setFormStatus('error');
      return;
    }
    try {
      await navigator.clipboard.writeText(buildComposedText());
      setFormStatus('copied');
    } catch {
      setFormStatus('sent');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <a
          href={getPageHref(lang, 'home')}
          onClick={(e) => {
            e.preventDefault();
            onNavigatePage('home');
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{pickText(TRUST_NAV_LABELS.backToTrainer, lang)}</span>
        </a>

        <nav
          aria-label={pickText(TRUST_NAV_LABELS.legalSectionTitle, lang)}
          className="flex flex-wrap items-center gap-2"
        >
          {(['about', 'contact', 'privacy', 'cookies', 'legal'] as const).map((p) => {
            const active = page === p;
            return (
              <a
                key={p}
                href={getPageHref(lang, p)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePage(p);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {pickText(TRUST_NAV_LABELS[p], lang)}
              </a>
            );
          })}
        </nav>
      </div>

      {page === 'about' && (
        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-slate-200 pb-5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              {pickText(ABOUT_CONTENT.title, lang)}
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              {pickText(ABOUT_CONTENT.subtitle, lang)}
            </p>
          </div>

          <div className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed max-w-4xl">
            {ABOUT_CONTENT.paragraphs.map((p, idx) => (
              <p key={idx}>{pickText(p, lang)}</p>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              {pickText(ABOUT_CONTENT.verificationHeading, lang)}
            </h2>
            <ul className="space-y-2 text-sm text-slate-700">
              {ABOUT_CONTENT.verificationItems.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
                  <span>{pickText(item, lang)}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>
      )}

      {page === 'privacy' && (
        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-slate-200 pb-5">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-700">
              <Shield className="h-4 w-4" />
              <span>aidcue.bastelar.com · {SITE_CONTACT_EMAIL}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              {pickText(PRIVACY_CONTENT.title, lang)}
            </h1>
            <p className="text-xs text-slate-500">{pickText(PRIVACY_CONTENT.updated, lang)}</p>
          </div>

          <div className="space-y-6 max-w-4xl">
            {PRIVACY_CONTENT.sections.map((sec, idx) => (
              <section key={idx} className="space-y-2.5">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {pickText(sec.heading, lang)}
                </h2>
                {sec.body.map((para, pIdx) => (
                  <p key={pIdx} className="text-sm text-slate-700 leading-relaxed">
                    {pickText(para, lang)}
                  </p>
                ))}
              </section>
            ))}
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-5 space-y-3">
            <h2 className="font-display text-sm font-bold text-slate-900">
              {pickText(PRIVACY_CONTENT.optOutLinksLabel, lang)}
            </h2>
            <div className="flex flex-wrap gap-3 text-xs font-semibold">
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-300 bg-white px-3.5 py-2 text-blue-800 hover:bg-blue-50 transition-colors"
              >
                <span>Google Ads Settings (adssettings.google.com)</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-300 bg-white px-3.5 py-2 text-blue-800 hover:bg-blue-50 transition-colors"
              >
                <span>aboutads.info</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={onOpenCookieSettings}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-white hover:bg-slate-800 transition-colors"
              >
                <Cookie className="h-3.5 w-3.5" />
                <span>{pickText(TRUST_NAV_LABELS.cookieSettings, lang)}</span>
              </button>
            </div>
          </div>
        </article>
      )}

      {page === 'cookies' && (
        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div className="space-y-2 max-w-3xl">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                {pickText(COOKIES_CONTENT.title, lang)}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                {pickText(COOKIES_CONTENT.intro, lang)}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenCookieSettings}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition-colors shrink-0"
            >
              <Cookie className="h-4 w-4" />
              <span>{pickText(COOKIES_CONTENT.manageBtnLabel, lang)}</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-start text-xs sm:text-sm">
              <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-start font-bold">
                    {pickText(COOKIES_CONTENT.tableHeaders.name, lang)}
                  </th>
                  <th className="px-4 py-3 text-start font-bold">
                    {pickText(COOKIES_CONTENT.tableHeaders.provider, lang)}
                  </th>
                  <th className="px-4 py-3 text-start font-bold">
                    {pickText(COOKIES_CONTENT.tableHeaders.purpose, lang)}
                  </th>
                  <th className="px-4 py-3 text-start font-bold">
                    {pickText(COOKIES_CONTENT.tableHeaders.duration, lang)}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {COOKIES_CONTENT.rows.map((row) => (
                  <tr key={row.name}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                      {row.name}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{pickText(row.provider, lang)}</td>
                    <td className="px-4 py-3 text-slate-600 leading-relaxed">
                      {pickText(row.purpose, lang)}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {pickText(row.duration, lang)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <section className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-2">
            <h2 className="font-display text-base font-bold text-slate-900">
              {pickText(COOKIES_CONTENT.browserNotesHeading, lang)}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {pickText(COOKIES_CONTENT.browserNotesBody, lang)}
            </p>
          </section>
        </article>
      )}

      {page === 'legal' && (
        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-200 pb-5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              {pickText(LEGAL_NOTICE_CONTENT.title, lang)}
            </h1>
          </div>

          <section className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900">
              {pickText(LEGAL_NOTICE_CONTENT.identityHeading, lang)}
            </h2>
            <dl className="grid gap-4 sm:grid-cols-2">
              {LEGAL_NOTICE_CONTENT.fields.map((field, idx) => (
                <div key={idx} className="rounded-lg border border-slate-200 bg-white p-3.5">
                  <dt className="text-xs font-bold text-slate-500">
                    {pickText(field.label, lang)}
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-slate-900 leading-relaxed">
                    {pickText(field.value, lang) === SITE_CONTACT_EMAIL ? (
                      <a
                        href={`mailto:${SITE_CONTACT_EMAIL}`}
                        className="text-blue-700 underline hover:text-blue-900"
                      >
                        {SITE_CONTACT_EMAIL}
                      </a>
                    ) : (
                      pickText(field.value, lang)
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <div className="space-y-5 max-w-4xl">
            {LEGAL_NOTICE_CONTENT.sections.map((sec, idx) => (
              <section key={idx} className="space-y-2">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {pickText(sec.heading, lang)}
                </h2>
                {sec.body.map((para, pIdx) => (
                  <p key={pIdx} className="text-sm text-slate-700 leading-relaxed">
                    {pickText(para, lang)}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </article>
      )}

      {page === 'contact' && (
        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-slate-200 pb-5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              {pickText(CONTACT_CONTENT.title, lang)}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
              {pickText(CONTACT_CONTENT.intro, lang)}
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-3">
                <div className="text-xs font-bold text-slate-500">
                  {pickText(CONTACT_CONTENT.directEmailLabel, lang)}
                </div>
                <a
                  href={`mailto:${SITE_CONTACT_EMAIL}?subject=${encodeURIComponent('[AidCue] Inquiry')}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-800 transition-colors"
                >
                  <Mail className="h-4 w-4" />
                  <span>{SITE_CONTACT_EMAIL}</span>
                </a>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-3">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  {pickText(CONTACT_CONTENT.reasonsHeading, lang)}
                </h2>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {CONTACT_CONTENT.reasons.map((r, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-red-600" />
                      <span>{pickText(r, lang)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="lg:col-span-7 rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-4"
            >
              <h2 className="font-display text-base font-bold text-slate-900">
                {pickText(CONTACT_CONTENT.formHeading, lang)}
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block text-xs font-bold text-slate-700">
                    {pickText(CONTACT_CONTENT.nameLabel, lang)}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block text-xs font-bold text-slate-700">
                    {pickText(CONTACT_CONTENT.emailLabel, lang)}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-topic" className="block text-xs font-bold text-slate-700">
                  {pickText(CONTACT_CONTENT.topicLabel, lang)}
                </label>
                <select
                  id="contact-topic"
                  value={topicId}
                  onChange={(e) => setTopicId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  {CONTACT_CONTENT.topics.map((topic) => (
                    <option key={topic.id} value={topic.id}>
                      {pickText(topic.label, lang)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-xs font-bold text-slate-700">
                  {pickText(CONTACT_CONTENT.messageLabel, lang)}
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedPrivacy}
                  onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                />
                <span>{pickText(CONTACT_CONTENT.consentLabel, lang)}</span>
              </label>

              {formStatus === 'error' && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
                  {pickText(CONTACT_CONTENT.validationNotice, lang)}
                </div>
              )}
              {formStatus === 'sent' && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
                  {pickText(CONTACT_CONTENT.sentNotice, lang)}
                </div>
              )}
              {formStatus === 'copied' && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
                  {pickText(CONTACT_CONTENT.copiedNotice, lang)}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-700 transition-colors"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{pickText(CONTACT_CONTENT.submitBtn, lang)}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{pickText(CONTACT_CONTENT.copyBtn, lang)}</span>
                </button>
              </div>
            </form>
          </div>
        </article>
      )}
    </div>
  );
};
