import React, { useState } from 'react';
import { ShieldCheck, FileText, User, CreditCard, Globe, Lock, AlertTriangle, Slash, RefreshCcw, Mail, ChevronRight, Menu, X } from 'lucide-react';

// Terms of service page. Presents the legal sections alongside a sticky quick navigation sidebar and a mobile menu toggle.
export default function Terms() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <section className="min-h-screen bg-white">
      {/* Hero banner with soft blurred shapes and the terms heading. */}
      <div className="relative pt-28 pb-12 overflow-hidden bg-gradient-to-br from-primary-50 via-white to-primary-50/30">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-32 w-80 h-80 bg-primary-200/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-32 w-96 h-96 bg-primary-200/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-32 bg-gradient-to-r from-transparent via-primary-50/50 to-transparent" />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/80 backdrop-blur-sm border border-primary-100 shadow-sm mb-6">
              <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-primary-500 to-teal-600 rounded-xl">
                <ShieldCheck className="h-5 w-5 text-white" />
              </div>
              <span className="text-sm font-semibold text-neutral-700">Terms of Service</span>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-neutral-900 mb-4">
              Please Read These
              <span className="block text-transparent bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text">Terms Carefully</span>
            </h1>

            <p className="text-base md:text-lg text-neutral-600 max-w-3xl leading-relaxed">
              These Terms govern your access to and use of our website and services. By using the site,
              you agree to these Terms.
            </p>
          </div>
        </div>
      </div>

      {/* Terms body with the navigation sidebar and the stacked content sections. */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Toggle button that reveals the section list on small screens. */}
          <div className="lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex items-center justify-between w-full p-4 bg-white rounded-2xl border border-neutral-200 shadow-sm"
            >
              <span className="font-semibold text-neutral-900">Sections</span>
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Sticky quick navigation. Anchors jump to each terms section and close the mobile menu. */}
          <aside className={`lg:sticky lg:top-24 lg:h-fit ${mobileMenuOpen ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-6 lg:w-80">
              <h3 className="font-semibold text-neutral-900 mb-4 text-lg">Quick Navigation</h3>
              <nav className="space-y-2">
                {[
                  { id: 'intro', icon: FileText, label: 'Introduction' },
                  { id: 'use', icon: Globe, label: 'Using the Service' },
                  { id: 'accounts', icon: User, label: 'Accounts' },
                  { id: 'payments', icon: CreditCard, label: 'Bookings & Payments' },
                  { id: 'cancellations', icon: RefreshCcw, label: 'Cancellations & Refunds' },
                  { id: 'content', icon: Lock, label: 'Content & IP' },
                  { id: 'prohibited', icon: Slash, label: 'Prohibited Activities' },
                  { id: 'disclaimers', icon: AlertTriangle, label: 'Disclaimers & Liability' },
                  { id: 'changes', icon: RefreshCcw, label: 'Changes to Terms' },
                  { id: 'contact', icon: Mail, label: 'Contact' },
                ].map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between p-3 rounded-xl text-neutral-700 hover:text-primary-700 hover:bg-primary-50 transition-all duration-200 group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-neutral-100 rounded-lg group-hover:bg-primary-100 transition-colors">
                        <item.icon className="h-4 w-4 text-neutral-600 group-hover:text-primary-600" />
                      </div>
                      <span className="font-medium text-sm">{item.label}</span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-neutral-400 group-hover:text-primary-600 transform group-hover:translate-x-0.5 transition-transform" />
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          {/* Stacked terms sections. Each one covers a single topic of the agreement. */}
          <div className="flex-1">
            <div className="space-y-12">
              {/* Opening statement that explains acceptance of the terms. */}
              <section id="intro" className="scroll-mt-24">
                <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-8">
                  <h2 className="text-xl md:text-2xl font-bold text-neutral-900 mb-3 flex items-center gap-3">
                    <FileText className="h-5 w-5 text-primary-600" /> Introduction
                  </h2>
                  <p className="text-neutral-700 text-sm md:text-base">
                    Welcome to our website. By accessing or using the site, you agree to be bound by these Terms of Service
                    and our Privacy Policy. If you do not agree, please do not use the site.
                  </p>
                </div>
              </section>

              {/* Explains the acceptable use of the service. */}
              <section id="use" className="scroll-mt-24">
                <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-8">
                  <h2 className="text-xl md:text-2xl font-bold text-neutral-900 mb-3 flex items-center gap-3">
                    <Globe className="h-5 w-5 text-primary-600" /> Using the Service
                  </h2>
                  <ul className="list-disc pl-5 space-y-2 text-neutral-700 text-sm md:text-base">
                    <li>Use the site only for lawful purposes and in accordance with these Terms.</li>
                    <li>We may update, change, or discontinue features at any time.</li>
                    <li>Some features may require an account and authentication.</li>
                  </ul>
                </div>
              </section>

              {/* Covers account responsibilities and security. */}
              <section id="accounts" className="scroll-mt-24">
                <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-8">
                  <h2 className="text-xl md:text-2xl font-bold text-neutral-900 mb-3 flex items-center gap-3">
                    <User className="h-5 w-5 text-primary-600" /> Accounts
                  </h2>
                  <ul className="list-disc pl-5 space-y-2 text-neutral-700 text-sm md:text-base">
                    <li>Provide accurate information and keep your account secure.</li>
                    <li>You are responsible for all activities under your account.</li>
                    <li>Notify us immediately of any unauthorized use.</li>
                  </ul>
                </div>
              </section>

              {/* Describes how bookings and payment processing are handled. */}
              <section id="payments" className="scroll-mt-24">
                <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-8">
                  <h2 className="text-xl md:text-2xl font-bold text-neutral-900 mb-3 flex items-center gap-3">
                    <CreditCard className="h-5 w-5 text-primary-600" /> Bookings & Payments
                  </h2>
                  <ul className="list-disc pl-5 space-y-2 text-neutral-700 text-sm md:text-base">
                    <li>Payments are processed securely via trusted providers (e.g., Chapa).</li>
                    <li>Prices and availability may change without notice until booking is confirmed.</li>
                    <li>You authorize us and our partners to process payments for your bookings.</li>
                  </ul>
                </div>
              </section>

              {/* Explains the cancellation and refund policies. */}
              <section id="cancellations" className="scroll-mt-24">
                <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-8">
                  <h2 className="text-xl md:text-2xl font-bold text-neutral-900 mb-3 flex items-center gap-3">
                    <RefreshCcw className="h-5 w-5 text-primary-600" /> Cancellations & Refunds
                  </h2>
                  <p className="text-neutral-700 text-sm md:text-base">
                    Cancellation and refund policies vary by tour provider. Please review the policy on the tour page or in your
                    booking confirmation. If eligible per policy, refunds are issued to your original payment method.
                  </p>
                </div>
              </section>

              {/* Covers ownership of site content and intellectual property. */}
              <section id="content" className="scroll-mt-24">
                <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-8">
                  <h2 className="text-xl md:text-2xl font-bold text-neutral-900 mb-3 flex items-center gap-3">
                    <Lock className="h-5 w-5 text-primary-600" /> Content & Intellectual Property
                  </h2>
                  <ul className="list-disc pl-5 space-y-2 text-neutral-700 text-sm md:text-base">
                    <li>All site content is owned by us or our licensors and protected by law.</li>
                    <li>You may not copy, modify, distribute, or reverse engineer the site or its content.</li>
                    <li>You retain rights to content you submit, but grant us a license to display it on the site.</li>
                  </ul>
                </div>
              </section>

              {/* Lists activities that are not allowed on the service. */}
              <section id="prohibited" className="scroll-mt-24">
                <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-8">
                  <h2 className="text-xl md:text-2xl font-bold text-neutral-900 mb-3 flex items-center gap-3">
                    <Slash className="h-5 w-5 text-primary-600" /> Prohibited Activities
                  </h2>
                  <ul className="list-disc pl-5 space-y-2 text-neutral-700 text-sm md:text-base">
                    <li>Using the site for fraud, abuse, or illegal activities.</li>
                    <li>Interfering with the site’s operation, security, or infrastructure.</li>
                    <li>Scraping or harvesting data without permission.</li>
                  </ul>
                </div>
              </section>

              {/* States the disclaimers and limits of liability. */}
              <section id="disclaimers" className="scroll-mt-24">
                <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-8">
                  <h2 className="text-xl md:text-2xl font-bold text-neutral-900 mb-3 flex items-center gap-3">
                    <AlertTriangle className="h-5 w-5 text-primary-600" /> Disclaimers & Liability
                  </h2>
                  <ul className="list-disc pl-5 space-y-2 text-neutral-700 text-sm md:text-base">
                    <li>The site is provided “as is” without warranties of any kind.</li>
                    <li>We are not liable for indirect, incidental, or consequential damages.</li>
                    <li>Some jurisdictions do not allow certain limitations; your rights may vary.</li>
                  </ul>
                </div>
              </section>

              {/* Explains how updates to the terms are handled. */}
              <section id="changes" className="scroll-mt-24">
                <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-8">
                  <h2 className="text-xl md:text-2xl font-bold text-neutral-900 mb-3 flex items-center gap-3">
                    <RefreshCcw className="h-5 w-5 text-primary-600" /> Changes to These Terms
                  </h2>
                  <p className="text-neutral-700 text-sm md:text-base">
                    We may update these Terms from time to time. Changes will be posted on this page with an updated date.
                    Continued use of the site after changes constitutes acceptance of the new Terms.
                  </p>
                </div>
              </section>

              {/* Contact block for questions about the terms. */}
              <section id="contact" className="scroll-mt-24">
                <div className="bg-gradient-to-br from-slate-900 to-neutral-900 rounded-2xl p-8 text-white">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="flex items-center justify-center w-10 h-10 bg-white/10 rounded-xl backdrop-blur-sm">
                      <Mail className="h-5 w-5 text-white" />
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold text-white">Contact</h2>
                  </div>
                  <p className="text-neutral-300 text-base mb-5">
                    Questions about these Terms? Reach out to us anytime.
                  </p>
                  <div className="bg-white/10 rounded-xl p-5 backdrop-blur-sm border border-white/20">
                    <p className="text-white font-semibold text-base mb-2">Email Us</p>
                    <a href="mailto:hello@guzo.com" className="text-primary-300 hover:text-primary-200 text-lg font-medium transition-colors">
                      hello@guzo.com
                    </a>
                  </div>
                </div>
              </section>

              {/* Closing note thanking the user for reading the terms. */}
              <div className="text-center">
                <div className="inline-flex items-center gap-3 px-6 py-4 bg-primary-50 rounded-2xl border border-primary-100 shadow-sm">
                  <ShieldCheck className="h-5 w-5 text-primary-600" />
                  <span className="text-neutral-700 font-medium">Thank you for reviewing our Terms of Service.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
