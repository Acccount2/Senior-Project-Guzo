import React, { useState } from 'react';
import { Shield, Lock, User, Globe, Mail, CheckCircle2, Database, Cookie, FileText, ChevronRight, Menu, X } from 'lucide-react';

export default function Privacy() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <section className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="relative pt-28 pb-12 overflow-hidden bg-gradient-to-br from-primary-50 via-white to-primary-50/30">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-32 w-80 h-80 bg-primary-200/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-32 w-96 h-96 bg-primary-200/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-32 bg-gradient-to-r from-transparent via-primary-50/50 to-transparent" />
        </div>
        
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/80 backdrop-blur-sm border border-primary-100 shadow-sm mb-6">
              <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-primary-500 to-teal-600 rounded-xl">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <span className="text-sm font-semibold text-neutral-700">Privacy Policy</span>
            </div>
            
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-neutral-900 mb-4">
              Your Privacy
              <span className="text-transparent bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text"> Matters to Us</span>
            </h1>
            
            <p className="text-base md:text-lg text-neutral-600 max-w-3xl leading-relaxed mb-3">
              We're committed to transparency and protecting your personal information. 
              Learn how we collect, use, and safeguard your data.
            </p>
            
           
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex items-center justify-between w-full p-4 bg-white rounded-2xl border border-neutral-200 shadow-sm"
            >
              <span className="font-semibold text-neutral-900">Policy Sections</span>
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Navigation Sidebar */}
          <aside className={`lg:sticky lg:top-24 lg:h-fit ${mobileMenuOpen ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-6 lg:w-80">
              <h3 className="font-semibold text-neutral-900 mb-4 text-lg">Quick Navigation</h3>
              <nav className="space-y-2">
                {[
                  { id: 'info', icon: User, label: 'Information We Collect' },
                  { id: 'use', icon: Database, label: 'How We Use Your Info' },
                  { id: 'protect', icon: Lock, label: 'Data Protection' },
                  { id: 'cookies', icon: Cookie, label: 'Cookies & Tracking' },
                  { id: 'sharing', icon: Globe, label: 'Sharing & Third Parties' },
                  { id: 'rights', icon: FileText, label: 'Your Rights' },
                  // { id: 'contact', icon: Mail, label: 'Contact Us' },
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

          {/* Main Content */}
          <div className="flex-1">
            <div className="space-y-12">
              {/* Information We Collect */}
              <section id="info" className="scroll-mt-24">
                <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-primary-500 to-teal-600 rounded-xl">
                      <User className="h-5 w-5 text-white" />
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold text-neutral-900">Information We Collect</h2>
                  </div>
                  <p className="text-neutral-600 text-base mb-5">We collect the minimum information necessary to provide our services:</p>
                  <div className="grid md:grid-cols-2 gap-4">
                    {[
                      "Account details you provide (name, email)",
                      "Itinerary content you create (destinations, activities)",
                      "Booking details needed to process reservations",
                      "Payment status references from our payment partner",
                      "Basic analytics and device info to improve performance"
                    ].map((item, index) => (
                      <div key={index} className="flex items-start gap-3 p-4 bg-neutral-50 rounded-xl">
                        <CheckCircle2 className="h-5 w-5 text-primary-600 mt-0.5 flex-shrink-0" />
                        <span className="text-neutral-700">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* How We Use Your Information */}
              <section id="use" className="scroll-mt-24">
                <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-primary-500 to-teal-600 rounded-xl">
                      <Database className="h-5 w-5 text-white" />
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold text-neutral-900">How We Use Your Information</h2>
                  </div>
                  <div className="space-y-3">
                    {[
                      "Provide core features like itinerary planning, bookings, and payments",
                      "Send confirmations, important updates, and support responses",
                      "Improve our services, fix bugs, and enhance user experience"
                    ].map((item, index) => (
                      <div key={index} className="flex items-center gap-4 p-4 bg-primary-50/60 rounded-xl border border-primary-100">
                        <div className="flex items-center justify-center w-8 h-8 bg-primary-100 rounded-lg">
                          <span className="text-primary-700 font-semibold text-xs">{index + 1}</span>
                        </div>
                        <span className="text-neutral-700 text-sm md:text-base">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Data Protection */}
              <section id="protect" className="scroll-mt-24">
                <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-primary-500 to-teal-600 rounded-xl">
                      <Lock className="h-5 w-5 text-white" />
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold text-neutral-900">How We Protect Your Data</h2>
                  </div>
                  <div className="grid md:grid-cols-3 gap-5">
                    {[
                      { title: "Secure Communication", desc: "All data transmitted over HTTPS encryption" },
                      { title: "Limited Access", desc: "Least-privilege access controls and monitoring" },
                      { title: "Validation & Monitoring", desc: "Server-side validation to prevent abuse" }
                    ].map((item, index) => (
                      <div key={index} className="text-center p-5 bg-gradient-to-b from-primary-50 to-white rounded-xl border border-primary-100">
                        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                          <Lock className="h-5 w-5 text-primary-600" />
                        </div>
                        <h3 className="font-semibold text-neutral-900 mb-1 text-sm md:text-base">{item.title}</h3>
                        <p className="text-xs md:text-sm text-neutral-600">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Cookies & Tracking */}
              <section id="cookies" className="scroll-mt-24">
                <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-primary-500 to-teal-600 rounded-xl">
                      <Cookie className="h-5 w-5 text-white" />
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold text-neutral-900">Cookies & Tracking</h2>
                  </div>
                  <div className="bg-primary-50 rounded-xl p-5 border border-primary-100">
                    <p className="text-neutral-700 text-sm md:text-base">
                      We use essential cookies for login and session management, and limited analytics to understand 
                      usage and improve the product. You can control cookies via your browser settings.
                    </p>
                  </div>
                </div>
              </section>

              {/* Sharing & Third Parties */}
              <section id="sharing" className="scroll-mt-24">
                <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-primary-500 to-teal-600 rounded-xl">
                      <Globe className="h-5 w-5 text-white" />
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold text-neutral-900">Sharing & Third Parties</h2>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-start gap-4 p-4 bg-primary-50 rounded-xl border border-primary-100">
                      <CheckCircle2 className="h-5 w-5 text-primary-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-neutral-700 font-medium mb-1">Trusted Payment Partners</p>
                        <p className="text-neutral-600 text-sm">Payments are handled by trusted providers (e.g., Chapa). We share only what is necessary to complete transactions.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4 p-4 bg-primary-50 rounded-xl border border-primary-100">
                      <CheckCircle2 className="h-5 w-5 text-primary-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-neutral-700 font-medium mb-1">No Data Selling</p>
                        <p className="text-neutral-600 text-sm">We do not sell your personal information to third parties.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Your Rights */}
              <section id="rights" className="scroll-mt-24">
                <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-primary-500 to-teal-600 rounded-xl">
                      <FileText className="h-5 w-5 text-white" />
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold text-neutral-900">Your Choices & Rights</h2>
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-4">
                    {[
                      { title: "Access & Update", desc: "Manage your profile in account settings" },
                      { title: "Data Deletion", desc: "Request account deletion anytime" },
                      // { title: "Communication Control", desc: "Unsubscribe from marketing emails" }
                    ].map((item, index) => (
                      <div key={index} className="text-center p-5 bg-primary-50 rounded-xl border border-primary-100">
                        <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                          <CheckCircle2 className="h-5 w-5 text-primary-600" />
                        </div>
                        <h3 className="font-semibold text-neutral-900 text-sm mb-1">{item.title}</h3>
                        <p className="text-xs text-neutral-600">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Contact
              <section id="contact" className="scroll-mt-24">
                <div className="bg-gradient-to-br from-slate-900 to-neutral-900 rounded-2xl p-8 text-white">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="flex items-center justify-center w-10 h-10 bg-white/10 rounded-xl backdrop-blur-sm">
                      <Mail className="h-5 w-5 text-white" />
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold text-white">Contact Us</h2>
                  </div>
                  <p className="text-neutral-300 text-base mb-5">
                    If you have questions about this policy or your data, we're here to help.
                  </p>
                  <div className="bg-white/10 rounded-xl p-5 backdrop-blur-sm border border-white/20">
                    <p className="text-white font-semibold text-base mb-2">Email Us</p>
                    <a 
                      href="mailto:hello@guzo.com" 
                      className="text-primary-300 hover:text-primary-200 text-lg font-medium transition-colors"
                    >
                      hello@guzo.com
                    </a>
                  </div>
                </div>
              </section> */}

              {/* Footer Note */}
              <div className="text-center">
                <div className="inline-flex items-center gap-3 px-6 py-4 bg-primary-50 rounded-2xl border border-primary-100 shadow-sm">
                  <CheckCircle2 className="h-5 w-5 text-primary-600" />
                  <span className="text-neutral-700 font-medium">We strive to keep this policy clear and simple to understand.</span>
                 <div className="flex items-center gap-4 text-sm text-neutral-500">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                Last updated: {new Date().toLocaleDateString()}
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary-400 rounded-full"></div>
                Regularly reviewed and updated
              </div>
            </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}