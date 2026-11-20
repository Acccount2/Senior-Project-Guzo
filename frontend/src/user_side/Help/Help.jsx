import React, { useState } from 'react';
import { HelpCircle, Search, ChevronDown, ChevronUp, Shield, CreditCard, Map, Share2, LayoutGrid, Server, Cpu, Lock, Settings, FileText, Mail } from 'lucide-react';

// Collapsible question row. Renders the answer as a paragraph or a bullet list depending on its type.
const FAQItem = ({ question, answer }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-neutral-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-neutral-50"
      >
        <span className="font-medium text-neutral-900">{question}</span>
        {open ? <ChevronUp className="h-4 w-4 text-neutral-500" /> : <ChevronDown className="h-4 w-4 text-neutral-500" />}
      </button>
      {open && (
        <div className="px-4 pb-4 text-neutral-600 text-sm leading-relaxed bg-white">
          {typeof answer === 'string' ? (
            <p>{answer}</p>
          ) : (
            <ul className="list-disc pl-5 space-y-2">
              {answer.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

// Wrapper card that gives each help topic a consistent icon, title and body layout.
const Section = ({ icon: Icon, title, description, children }) => (
  <div className="bg-white rounded-2xl border border-neutral-100 p-6 shadow-sm">
    <div className="flex items-start gap-3 mb-4">
      <div className="p-2 rounded-lg bg-success-100">
        <Icon className="h-5 w-5 text-success-700" />
      </div>
      <div>
        <h3 className="text-lg font-semibold text-neutral-900">{title}</h3>
        {description && <p className="text-sm text-neutral-600 mt-1">{description}</p>}
      </div>
    </div>
    <div className="space-y-3">{children}</div>
  </div>
);

// Help center page. Groups static FAQ lists by topic and filters them with the search box.
export default function Help() {
  const [query, setQuery] = useState('');
  const publicFAQs = [
    {
      q: 'How do I find tours and destinations?',
      a: 'Use the Destinations section to browse tours, filter by categories, and open a tour to see details, departures, and availability.'
    },
    {
      q: 'How do bookings and payments work?',
      a: [
        'Choose a departure and number of travelers, then Confirm & Pay.',
        'You will be redirected to Chapa for secure payment.',
        'We verify your payment and show status on the Payment Status page.'
      ]
    },
    {
      q: 'Can I share a tour or itinerary with friends?',
      a: 'Yes. Use the Share button on tour or itinerary pages. A link will be generated to copy or share via supported apps.'
    }
  ];

  const itineraryFAQs = [
    {
      q: 'How do I use the Itinerary Builder?',
      a: [
        'Create or open an itinerary from your profile.',
        'Add destinations, then activities and packages per day.',
        'Drag-and-drop to reorder items, and use Export to download or share.'
      ]
    },
    {
      q: 'Can I export my itinerary?',
      a: 'Yes. Use Export to download a PDF, export JSON, or generate a shareable link.'
    },
    {
      q: 'How do I view my route on a map?',
      a: 'Open “View Map” from the itinerary page to see destinations plotted and connected.'
    }
  ];

  const accountFAQs = [
    { q: 'Do I need an account to book?', a: 'You can browse without an account, but you’ll need to sign in to save itineraries and complete bookings.' },
    { q: 'How do I create or reset my password?', a: 'Use Sign Up to create an account. If you forget your password, use “Forgot Password” on the login page to receive a reset link.' },
    { q: 'Where can I see my saved itineraries?', a: 'Open your Profile to access your itineraries and manage them anytime.' }
  ];

  const paymentsFAQs = [
    { q: 'Which payment methods are supported?', a: 'We process payments securely through Chapa. Availability may vary by region.' },
    { q: 'My payment is pending or failed—what should I do?', a: [
      'Pending: wait a few minutes and refresh the Payment Status page.',
      'Failed: try again or use a different method. If charged but status is not updated, contact us with your reference.'
    ]},
    { q: 'Will I get a receipt?', a: 'Yes. After a successful payment, a confirmation with details is shown and can be sent to your email.' }
  ];

  const changesRefundsFAQs = [
    { q: 'Can I change or cancel my booking?', a: 'Change and cancellation options depend on the tour provider’s policy. See the tour page or your confirmation for specifics.' },
    { q: 'How do refunds work?', a: 'If eligible per policy, refunds are processed back to your original payment method. Processing times may vary by bank.' },
    { q: 'How do I change traveler details?', a: 'Open your booking details and request a change. Some changes may require provider approval.' }
  ];

  const safetyAccessibilityFAQs = [
    { q: 'Is it safe to book through the site?', a: 'We use secure payment providers and follow best practices to protect your data.' },
    { q: 'Do tours accommodate accessibility needs?', a: 'Accessibility varies by tour. Check the tour details and contact us or the provider for specific accommodations.' },
    { q: 'Where can I find your policies?', a: 'Privacy Policy, Terms of Service, and Cookie Policy are linked in the site footer.' }
  ];

  // Search helpers that normalize text and match a term against each FAQ question and answer.
  const normalize = (v) => (v || '').toString().toLowerCase();
  const includesQ = (q, ...vals) => {
    const needle = normalize(q);
    if (!needle) return true;
    return vals.some((v) => normalize(v).includes(needle));
  };
  const filterFaqs = (faqs, q) =>
    faqs.filter((f) => {
      const ans = Array.isArray(f.a) ? f.a.join(' ') : f.a;
      return includesQ(q, f.q, ans);
    });

  // Per topic filtered lists. When there is no query each list is returned in full.
  const filtered = {
    public: filterFaqs(publicFAQs, query),
    itinerary: filterFaqs(itineraryFAQs, query),
    account: filterFaqs(accountFAQs, query),
    payments: filterFaqs(paymentsFAQs, query),
    changes: filterFaqs(changesRefundsFAQs, query),
    safety: filterFaqs(safetyAccessibilityFAQs, query),
  };
  const totalMatches = Object.values(filtered).reduce((sum, arr) => sum + arr.length, 0);

  return (
    <section className="pt-24 pb-16 bg-neutral-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page heading with the help badge and intro copy. */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-success-100 text-success-800 text-sm font-medium mb-4">
            <HelpCircle className="h-4 w-4" />
            Help Center
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-neutral-900">How can we help?</h1>
          <p className="text-neutral-600 mt-2 max-w-2xl mx-auto">
            Answers to common questions about browsing, booking, payments, itineraries, and policies.
          </p>
        </div>

        {/* Search input that drives the client side filtering of every FAQ list. */}
        <div className="max-w-2xl mx-auto mb-10">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search help topics..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white border border-neutral-200 rounded-xl focus:ring-2 focus:ring-success-500 focus:border-transparent"
            />
          </div>
          {query && (
            <p className="mt-2 text-sm text-neutral-500">{totalMatches} result{totalMatches === 1 ? '' : 's'} found</p>
          )}
        </div>

        {/* Topic grid. Each card shows the filtered list when a query is present and the full list otherwise. */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Section icon={LayoutGrid} title="Public & Booking" description="For all visitors and customers">
            {(query ? filtered.public : publicFAQs).map((f, i) => (
              <FAQItem key={i} question={f.q} answer={f.a} />
            ))}
          </Section>

          <Section icon={Map} title="Itinerary Builder" description="Plan trips day-by-day">
            {(query ? filtered.itinerary : itineraryFAQs).map((f, i) => (
              <FAQItem key={i} question={f.q} answer={f.a} />
            ))}
          </Section>

          <Section icon={Lock} title="Account & Profile" description="Signing in and managing your info">
            {(query ? filtered.account : accountFAQs).map((f, i) => (
              <FAQItem key={i} question={f.q} answer={f.a} />
            ))}
          </Section>

          <Section icon={CreditCard} title="Payments" description="Methods, status, and receipts">
            {(query ? filtered.payments : paymentsFAQs).map((f, i) => (
              <FAQItem key={i} question={f.q} answer={f.a} />
            ))}
          </Section>

          <Section icon={FileText} title="Changes & Refunds" description="Modifying bookings and refunds">
            {(query ? filtered.changes : changesRefundsFAQs).map((f, i) => (
              <FAQItem key={i} question={f.q} answer={f.a} />
            ))}
          </Section>

          <Section icon={Shield} title="Safety & Accessibility" description="Your safety and comfort">
            {(query ? filtered.safety : safetyAccessibilityFAQs).map((f, i) => (
              <FAQItem key={i} question={f.q} answer={f.a} />
            ))}
          </Section>

          {query && totalMatches === 0 && (
            <div className="bg-white rounded-2xl border border-neutral-100 p-6 shadow-sm">
              <p className="text-neutral-600">No results. Try different keywords like “payment”, “refund”, or “itinerary”.</p>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-neutral-100 p-6 shadow-sm">
            <div className="flex items-start gap-3 mb-4">
              <div className="p-2 rounded-lg bg-success-100">
                <FileText className="h-5 w-5 text-success-700" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-neutral-900">Policies & Contact</h3>
                <p className="text-sm text-neutral-600 mt-1">Find our policies or reach out to us directly</p>
              </div>
            </div>
            <div className="space-y-3 text-sm text-neutral-700">
              <p>Privacy Policy, Terms of Service, and Cookie Policy are linked in the footer.</p>
              <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-success-700" /> Contact: hello@guzo.com</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
