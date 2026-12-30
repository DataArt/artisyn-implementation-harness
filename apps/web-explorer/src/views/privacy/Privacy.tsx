import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { STORAGE_KEY as CONSENT_KEY } from '@artisyn-harness/site-consent';
import { docsUrl, gtmId } from '../../env';
import { basePath, siteOrigin } from '../../site';
import WithdrawButton from './WithdrawButton';
import './privacy.css';

const DATAART_POLICY = 'https://www.dataart.com/dataart-privacy-policy';
const GOOGLE_PARTNER_SITES = 'https://policies.google.com/technologies/partner-sites';
const GOOGLE_EU_PRIVACY = 'https://support.google.com/analytics/answer/12017362';
const GOOGLE_RETENTION = 'https://support.google.com/analytics/answer/7667196';
const GOOGLE_PROCESSOR = 'https://support.google.com/analytics/answer/6004245';
// Matches Admin > Data collection and modification > Data retention in the GA4 property.
const RETENTION_MONTHS = 2;

function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="pv-link">
      {children} <ArrowUpRight size={14} />
    </a>
  );
}
const PRIVACY_EMAIL = 'privacy@dataart.com';
const siteHost = new URL(siteOrigin).hostname;

function Analytics() {
  return (
    <>
      <section aria-labelledby="pv-measure-heading" className="pv-block">
        <h2 id="pv-measure-heading">What we measure</h2>
        <p>
          With your consent only, Google Analytics, loaded through Google Tag Manager, counts
          visits. It records the pages you view, the page you came from, your device and browser
          type and your approximate location.
        </p>
        <p>
          It does not record your name, email address or anything you type. The site has no sign-in,
          so it cannot tell who you are, and it treats every visitor the same way.
        </p>
        <p>Nothing from Google loads before you accept or after you decline.</p>
        <p>Advertising features are off.</p>
      </section>

      <section aria-labelledby="pv-google-heading" className="pv-block">
        <h2 id="pv-google-heading">How Google handles the data</h2>
        <ul className="pv-list" aria-label="How Google handles analytics data">
          <li>
            Google processes the data for DataArt, as a data processor. See{' '}
            <External href={GOOGLE_PROCESSOR}>Safeguarding your data</External>.
          </li>
          <li>
            IP address: Google uses it only to work out your approximate location (country, region,
            city), then discards it. Google states that Google Analytics does not log or store IP
            addresses of visitors in the EU, Switzerland or the UK, and handles their data on
            servers there. See{' '}
            <External href={GOOGLE_EU_PRIVACY}>EU-focused data and privacy</External>.
          </li>
          <li>
            Retention: data tied to the cookies is kept {RETENTION_MONTHS} months, then deleted.
            Totals without personal data, such as page views per day, stay in our reports. See{' '}
            <External href={GOOGLE_RETENTION}>Data retention</External>.
          </li>
          <li>
            How Google itself uses data from sites that use its services:{' '}
            <External href={GOOGLE_PARTNER_SITES}>Google Privacy &amp; Terms</External>.
          </li>
        </ul>
      </section>

      <section aria-labelledby="pv-cookies-heading" className="pv-block">
        <h2 id="pv-cookies-heading">Cookies and storage</h2>
        <ul className="pv-list" aria-label="Cookies and storage this site uses">
          <li>
            <code className="mono">_ga</code> and <code className="mono">_ga_&lt;ID&gt;</code>: set
            by Google Analytics on <code className="mono">{siteHost}</code> for this site&apos;s
            path, <code className="mono">{basePath}/</code>. They are kept up to 2 years, and only
            after you accept.
          </li>
          <li>
            Your choice: stored in your browser&apos;s local storage as{' '}
            <code className="mono">{CONSENT_KEY}</code>. It is kept 12 months, then you are asked
            again. The documentation uses the same choice.
          </li>
        </ul>
      </section>

      <section aria-labelledby="pv-withdraw-heading" className="pv-block">
        <h2 id="pv-withdraw-heading">Change or withdraw your consent</h2>
        <p>You can change your choice at any time with Cookie settings in the footer.</p>
        <p>
          You can also withdraw it here. Withdrawing deletes the Google Analytics cookies for this
          site and reloads the page.
        </p>
        <WithdrawButton />
      </section>
    </>
  );
}

function NoAnalytics() {
  return (
    <section aria-labelledby="pv-cookies-heading" className="pv-block">
      <h2 id="pv-cookies-heading">Cookies and storage</h2>
      <p>This site sets no analytics cookies.</p>
    </section>
  );
}

export default function Privacy() {
  return (
    <main id="main" tabIndex={-1} className="container section pv-page">
      <div className="section-heading">
        <span className="eyebrow">PRIVACY</span>
        <h1>Privacy</h1>
        <p>
          This page covers this site: Web Explorer, the pages you are reading now, and the{' '}
          <a href={docsUrl} className="pv-link">
            Artisyn documentation
          </a>
          .
        </p>
      </div>

      {gtmId ? <Analytics /> : <NoAnalytics />}

      <section aria-labelledby="pv-who-heading" className="pv-block">
        <h2 id="pv-who-heading">Who is responsible</h2>
        <p>This site is run by DataArt.</p>
        <p>
          The <External href={DATAART_POLICY}>DataArt Privacy Policy</External> describes who
          controls your data, your rights and how to use them.
        </p>
        <p>
          For privacy requests, write to{' '}
          <a href={`mailto:${PRIVACY_EMAIL}`} className="pv-link">
            {PRIVACY_EMAIL}
          </a>
          .
        </p>
      </section>
    </main>
  );
}
