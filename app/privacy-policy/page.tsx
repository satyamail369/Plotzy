import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | Dhathriva",
  description: "Learn how Dhathriva collects, uses, stores and protects information when you use our property marketplace.",
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="mt-8">
    <h2 className="text-xl font-bold text-[#10243a]">{title}</h2>
    <div className="mt-3 space-y-3 leading-7 text-slate-600">{children}</div>
  </section>
);

export default function PrivacyPolicyPage() {
  return (
    <main className="container max-w-4xl py-12 md:py-16">
      <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">Legal</p>
      <h1 className="mt-3 text-4xl font-extrabold text-[#10243a]">Privacy Policy</h1>
      <p className="mt-3 text-sm text-slate-500">Last updated: 1 January 2027</p>
      <p className="mt-6 leading-7 text-slate-600">This Privacy Policy explains how Dhathriva ("Dhathriva", "we", "us" or "our") handles information when you visit or use our website, create an account, publish a property listing or contact another user. Please read it before using the service.</p>

      <Section title="1. Information we collect">
        <p><strong>Account information:</strong> name, email address, mobile number, authentication details and profile information you provide.</p>
        <p><strong>Property and listing information:</strong> property description, category, price, address or locality, map coordinates, facilities and photographs that you upload.</p>
        <p><strong>Enquiries and communications:</strong> messages, property enquiries, seller responses, contact-form submissions and related timestamps.</p>
        <p><strong>Technical information:</strong> information that may be generated when you use the site, such as IP address, browser/device details, log data and usage events, depending on the services and configuration in use.</p>
      </Section>

      <Section title="2. How we use information">
        <p>We use information to create and manage accounts; publish, display and manage property listings; help buyers and sellers communicate; respond to support requests; maintain website security; prevent misuse; troubleshoot technical issues; and operate, improve and measure the service.</p>
        <p>We may use your contact details to send service-related messages, such as account, enquiry or listing-expiry notifications, where those features are enabled.</p>
      </Section>

      <Section title="3. What other users can see">
        <p>Information included in a public property listing, including photographs and the location details you choose to publish, may be visible to website visitors. When you contact a seller or respond to an enquiry, the information needed to facilitate that communication may be shared with the other party.</p>
        <p>Do not include passwords, payment credentials or other sensitive personal information in a property description or enquiry message.</p>
      </Section>

      <Section title="4. Service providers and sharing">
        <p>Dhathriva uses third-party infrastructure and service providers to operate the website. These currently include Supabase for authentication, database and file storage, Vercel for website hosting and analytics, and email infrastructure for service communications where configured.</p>
        <p>Information may be processed by these providers to deliver their services to us, subject to their applicable terms and privacy practices. We do not publish your private account credentials. We do not sell personal information as a data-broker product.</p>
        <p>We may also disclose information where reasonably necessary to protect users, enforce our terms, respond to lawful requests or protect the rights and security of Dhathriva and others.</p>
      </Section>

      <Section title="5. Property listing duration and retention">
        <p>Under the current listing policy, a property listing is intended to stop appearing in public listings after 20 days from its posting date unless it is renewed or otherwise updated. Expiry does not itself mean that the property record, photographs or related enquiry history are automatically erased. These may be retained in the system for account, support, security and record-management purposes.</p>
        <p>Information is retained for as long as reasonably needed for the purposes described in this policy, to provide the service, resolve disputes, maintain records or comply with applicable legal requirements. Retention periods may differ by information type.</p>
      </Section>

      <Section title="6. Security">
        <p>We use technical and organisational measures intended to protect information, including authentication and database/storage access controls. No website, internet transmission or storage system can be guaranteed to be completely secure. Please use a strong, unique password and keep your login credentials confidential.</p>
      </Section>

      <Section title="7. Your choices and requests">
        <p>You may review or update certain account details through the website where those controls are available. You may also contact us to request access to, correction of or deletion of personal information, or to raise a privacy concern. We may need to verify your identity and may retain some information where permitted or required by law or where it is needed for legitimate operational, security or dispute-resolution purposes.</p>
        <p>To make a request, use our <Link className="font-semibold text-emerald-700 underline" href="/contact">Contact page</Link> and select a subject that identifies it as a privacy request.</p>
      </Section>

      <Section title="8. Cookies and analytics">
        <p>The website and its providers may use cookies or similar technologies needed for authentication, site functionality, security and analytics. The exact technologies depend on the enabled application and provider configuration. You can manage cookies through your browser settings; disabling some cookies may affect website functionality.</p>
      </Section>

      <Section title="9. Children">
        <p>Dhathriva is intended for people who can legally use a property marketplace and create an account. If you believe a child has provided personal information inappropriately, please contact us so we can review the concern.</p>
      </Section>

      <Section title="10. Changes to this policy">
        <p>We may update this policy when our services, practices or legal requirements change. The revised version will be posted on this page with an updated date. Continued use after an update means the updated notice will apply to subsequent use of the website.</p>
      </Section>

      <Section title="11. Contact and privacy requests">
        <p>For privacy questions, requests or complaints, please contact Dhathriva through the <Link className="font-semibold text-emerald-700 underline" href="/contact">Dhathriva Contact page</Link>. Please include enough information for us to understand and verify your request. Do not send your password or authentication codes.</p>
      </Section>
      <p className="mt-10 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-500">This page is a general website privacy notice and is not a substitute for legal advice. The website operator should review it against the actual deployed services, data flows, retention practices and applicable law before launch.</p>
    </main>
  );
}
