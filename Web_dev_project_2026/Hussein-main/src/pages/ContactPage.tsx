import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle } from 'lucide-react';

const contactInfo = [
  {
    icon: MapPin,
    label: 'Location',
    value: 'Kigali, Rwanda',
    sub: 'KG 14 Avenue, Gacuriro, Kigali',
  },
  {
    icon: Phone,
    label: 'Phone',
    value: '+250 788 293 009',
    sub: 'Mon - Sun, 8am to 6pm',
  },
  {
    icon: Mail,
    label: 'Email',
    value: 'kigalifitnesshub@gmail.com',
    sub: 'We respond within 1 hours',
  },
  {
    icon: Clock,
    label: 'Hours',
    value: 'Mon - Sat: 8am - 6pm',
    sub: 'Sunday: 10am - 4pm',
  },
];

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1200);
  };

  return (
    <div className="pt-20 min-h-screen bg-zinc-950">
      <div className="bg-zinc-900 border-b border-zinc-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="section-subtitle">Get in Touch</p>
          <h1 className="heading-display text-5xl lg:text-6xl text-white mb-4">Contact Us</h1>
          <p className="text-zinc-400 max-w-xl mx-auto">
            Have a question about our products or need expert supplement advice? Our team is here to help.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <p className="section-subtitle">Contact Information</p>
              <h2 className="text-white font-bold text-2xl mb-2">Let's Talk</h2>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Whether you need product guidance, have a question about your order, or want to book a consultation — we're here for you.
              </p>
            </div>

            {contactInfo.map(({ icon: Icon, label, value, sub }) => (
              <div key={label} className="card p-5 flex items-start gap-4 hover:border-orange-500/30 transition-all duration-300">
                <div className="w-10 h-10 bg-orange-500/10 rounded-sm flex items-center justify-center shrink-0">
                  <Icon size={18} className="text-orange-500" />
                </div>
                <div>
                  <div className="text-zinc-500 text-xs uppercase tracking-wider mb-0.5">{label}</div>
                  <div className="text-white font-semibold text-sm">{value}</div>
                  <div className="text-zinc-500 text-xs mt-0.5">{sub}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-3">
            <div className="card p-8">
              {submitted ? (
                <div className="text-center py-16">
                  <CheckCircle size={56} className="text-green-500 mx-auto mb-4" />
                  <h3 className="text-white font-bold text-xl mb-2">Message Sent!</h3>
                  <p className="text-zinc-400">
                    Thank you for reaching out. Our team will get back to you within 24 hours.
                  </p>
                  <button
                    onClick={() => { setSubmitted(false); setForm({ name: '', email: '', subject: '', message: '' }); }}
                    className="btn-outline mt-6"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <p className="section-subtitle">Send a Message</p>
                    <h2 className="text-white font-bold text-xl">How can we help?</h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-zinc-400 text-xs uppercase tracking-wider mb-2">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                        placeholder="Your name"
                        className="w-full bg-zinc-800 border border-zinc-700 text-white placeholder-zinc-500 px-4 py-3 rounded-sm focus:outline-none focus:border-orange-500 transition-colors text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 text-xs uppercase tracking-wider mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                        placeholder="your@email.com"
                        className="w-full bg-zinc-800 border border-zinc-700 text-white placeholder-zinc-500 px-4 py-3 rounded-sm focus:outline-none focus:border-orange-500 transition-colors text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-zinc-400 text-xs uppercase tracking-wider mb-2">
                      Subject *
                    </label>
                    <select
                      name="subject"
                      value={form.subject}
                      onChange={handleChange}
                      required
                      className="w-full bg-zinc-800 border border-zinc-700 text-white placeholder-zinc-500 px-4 py-3 rounded-sm focus:outline-none focus:border-orange-500 transition-colors text-sm"
                    >
                      <option value="">Select a subject</option>
                      <option value="product-inquiry">Product Inquiry</option>
                      <option value="supplement-advice">Supplement Advice</option>
                      <option value="order-issue">Order Issue</option>
                      <option value="training-consultation">Training Consultation</option>
                      <option value="nutrition-consultation">Nutrition Consultation</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-zinc-400 text-xs uppercase tracking-wider mb-2">
                      Message *
                    </label>
                    <textarea
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      required
                      rows={5}
                      placeholder="Tell us what you need help with..."
                      className="w-full bg-zinc-800 border border-zinc-700 text-white placeholder-zinc-500 px-4 py-3 rounded-sm focus:outline-none focus:border-orange-500 transition-colors text-sm resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full justify-center py-4 text-base disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send size={18} />
                        Send Message
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
