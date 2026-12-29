import { ArrowUpRight } from 'lucide-react';
import { STORAGE_KEY as CONSENT_KEY } from '@artisyn-harness/site-consent';
import { docsUrl, gtmId } from '../../env';
import { basePath, siteOrigin } from '../../site';
import WithdrawButton from './WithdrawButton';

const DATAART_POLICY = 'https://www.dataart.com/dataart-privacy-policy';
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
        <p>Nothing from Google loads before you accept or after you decline.</p>
        <p>Advertising features are off.</p>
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
            again. Both apps share one choice.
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
    <main className="container section pv-page">
      <div className="section-heading">
        <span className="eyebrow">PRIVACY</span>
        <h1>Privacy</h1>
        <p>
          This page covers this site: Web Explorer, the pages you are reading now, and the{' '}
          <a href={docsUrl} className="pv-link">
            Artisyn documentation
          </a>{' '}
          at <code className="mono">/docs/</code>.
        </p>
      </div>

      {gtmId ? <Analytics /> : <NoAnalytics />}

      <section aria-labelledby="pv-who-heading" className="pv-block">
        <h2 id="pv-who-heading">Who is responsible</h2>
        <p>This site is run by DataArt.</p>
        <p>
          The{' '}
          <a href={DATAART_POLICY} target="_blank" rel="noopener noreferrer" className="pv-link">
            DataArt Privacy Policy <ArrowUpRight size={14} />
          </a>{' '}
          describes who controls your data, your rights and how to use them.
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
