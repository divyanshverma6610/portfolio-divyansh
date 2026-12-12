import type { ReactNode } from 'react';
import InkBackground from '../components/InkBackground';
import ContactRecord from '../components/ContactRecord';
import ReceiptPrinter from '../components/ReceiptPrinter';

export default function Contact({ children }: { children: ReactNode }) {
  return (
    <InkBackground className="portfolio-shell section-page contact-page">
      {children}
      <main>
        <section id="contact" className="contact-layout">
          <div className="contact-intro">
            <h1 data-ink-title>Get in touch</h1>
            <p>Message me on LinkedIn about a project, or browse my code on GitHub.</p>
            <ContactRecord />
          </div>
          <ReceiptPrinter />
        </section>
      </main>
    </InkBackground>
  );
}
