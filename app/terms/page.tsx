import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Terms & Conditions | Dhathriva", description: "Terms for using the Dhathriva property marketplace." };

export default function TermsPage() {
  return <main className="container max-w-4xl py-12 md:py-16">
    <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">Legal</p>
    <h1 className="mt-3 text-4xl font-extrabold text-[#10243a]">Terms &amp; Conditions</h1>
    <p className="mt-3 text-sm text-slate-500">Last updated: 1 January 2027</p>
    <p className="mt-6 leading-7 text-slate-600">These terms apply to your access to and use of Dhathriva. By using the website or creating an account, you agree to follow these terms. If you do not agree, please do not use the service.</p>
    {[
      ["1. What Dhathriva provides", "Dhathriva is an online property marketplace that allows users to discover, compare and publish property listings and communicate about properties. Unless expressly stated otherwise, Dhathriva is a platform and is not the owner, seller, buyer, broker, valuer or legal representative of a listed property."],
      ["2. Accounts and accurate information", "You must provide accurate, current information, keep your login credentials secure and use only accounts you are authorised to access. You are responsible for activity carried out through your account. Please notify us through the Contact page if you suspect unauthorised access."],
      ["3. Property listings and photographs", "You must have the right and authority to publish each listing and all photographs or other content you upload. Listings must be truthful, current and not misleading. Do not post content that infringes another person's rights, contains unlawful material, misrepresents ownership or availability, or includes spam or deceptive contact information. You remain responsible for the accuracy and legality of your listing."],
      ["4. Photos and listing duration", "The current posting interface permits up to four property photographs per listing, with a maximum upload size of 2 MB per photograph and supported image formats shown in the form. Listings are intended to expire from public display after 20 days unless renewed or updated. Expiry does not automatically delete the underlying listing record, photographs or enquiry history."],
      ["5. Enquiries and user interactions", "Users must communicate respectfully and use enquiry features only for genuine property-related purposes. Dhathriva does not guarantee that a buyer or seller will respond, that a property is available, or that a transaction will be completed."],
      ["6. Independent verification and transactions", "Before paying money, signing documents or completing a transaction, users should independently verify ownership, title, approvals, measurements, encumbrances, identity, property condition, price and all other relevant details with qualified professionals and appropriate authorities. Do not rely solely on information displayed on Dhathriva."],
      ["7. Prohibited conduct", "You must not misuse the website, attempt unauthorised access, interfere with its operation, upload malware, scrape or harvest personal information without permission, impersonate another person, manipulate listings or use the service for unlawful or fraudulent activity."],
      ["8. Moderation and availability", "Dhathriva may review, restrict, decline or remove content or suspend access where reasonably necessary to protect users, maintain the service, investigate suspected misuse or comply with law. We aim to keep the website available but do not guarantee uninterrupted or error-free operation."],
      ["9. Intellectual property", "The website design, branding, software and Dhathriva-created content are protected by applicable intellectual property laws. You retain responsibility for content you submit and grant Dhathriva permission to host, display and process it as needed to operate the marketplace."],
      ["10. Third-party services", "The website may rely on or link to third-party services and websites. Their services are governed by their own terms and privacy notices. Dhathriva is not responsible for third-party content or services outside its control."],
      ["11. Limitation", "To the extent permitted by applicable law, Dhathriva is not responsible for losses arising from inaccurate user listings, user conduct, property transactions, third-party services or temporary website unavailability. Nothing in these terms excludes liability that cannot lawfully be excluded."],
      ["12. Changes and contact", "We may update these terms as the service changes. The updated terms will be posted on this page. For questions or complaints, contact us through the Dhathriva Contact page."]
    ].map(([heading, body]) => <section className="mt-8" key={heading}><h2 className="text-xl font-bold text-[#10243a]">{heading}</h2><p className="mt-3 leading-7 text-slate-600">{body}</p></section>)}
    <p className="mt-10 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-500">These are general draft terms. Have the website operator and an Indian legal professional review them before launch, including the appropriate contracting entity and dispute-resolution provisions.</p>
    <p className="mt-6 text-sm"><Link className="font-semibold text-emerald-700 underline" href="/privacy-policy">Read our Privacy Policy</Link></p>
  </main>;
}
