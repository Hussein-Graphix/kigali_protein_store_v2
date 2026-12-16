import { Link } from 'react-router-dom';
import { Instagram, Twitter, Facebook, Youtube, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-zinc-950 border-t border-zinc-800">
      <div className="px-4 py-16 max-w-7xl mx-auto sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="gap-2 mb-4 flex items-center">
              <img
                src="/logo_(2).png"
                alt="Me-Fit Logo"
                className="h-12 w-auto object-contain"
              />
              <span className="text-white font-bold text-2xl tracking-wider heading-display">
                KIGALI <span className="text-orange-500">PROTEIN </span>STORE
              </span>
            </Link>
            <p className="mb-6 text-zinc-400 text-sm leading-relaxed">
              Our purpose is to let everyone get fit. Premium supplements, expert coaching, and a community dedicated to your transformation.
            </p>
            <div className="gap-3 flex">
              {[
                { icon: Facebook, label: 'Facebook' },
                { icon: Instagram, label: 'Instagram' },
                { icon: Twitter, label: 'Twitter' },
                { icon: Youtube, label: 'Youtube' },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="https://wa.me/250788986444"
                  aria-label={label}
                  className="w-9 h-9 bg-zinc-800 text-zinc-400 rounded-sm justify-center hover:bg-orange-500 hover:text-white flex items-center transition-all duration-200"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-6 text-white font-bold text-sm uppercase tracking-wider">Quick Links</h3>
            <ul className="space-y-3">
              {[
                { to: '/', label: 'Home' },
                { to: '/products', label: 'Products' },
                { to: '/about', label: 'About Us' },
                { to: '/team', label: 'Our Team' },
                { to: '/contact', label: 'Contact' },
                { to: '/cart', label: 'Shopping Cart' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="gap-2 text-zinc-400 text-sm hover:text-orange-500 transition-colors duration-200 flex items-center"
                  >
                    <span className="w-1 h-1 bg-orange-500 rounded-full"></span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-6 text-white font-bold text-sm uppercase tracking-wider">Useful Links</h3>
            <ul className="space-y-3">
              {['Coupons & Deals', 'Blog Posts', 'Return Policy', 'Join Affiliate', 'Privacy Policy', 'Terms of Service'].map(
                (item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className="gap-2 text-zinc-400 text-sm hover:text-orange-500 transition-colors duration-200 flex items-center"
                    >
                      <span className="w-1 h-1 bg-orange-500 rounded-full"></span>
                      {item}
                    </a>
                  </li>
                )
              )}
            </ul>
          </div>

          <div>
            <h3 className="mb-6 text-white font-bold text-sm uppercase tracking-wider">Contact Us</h3>
            <ul className="space-y-4">
              <li className="gap-3 flex items-start">
                <MapPin size={16} className="mt-0.5 text-orange-500 shrink-0" />
                <span className="text-zinc-400 text-sm">Simba Center Gacuriro, Kigali, Rwanda</span>
              </li>
              <li className="gap-3 flex items-center">
                <Phone size={16} className="text-orange-500 shrink-0" />
                <span className="text-zinc-400 text-sm">+250 788 293 009</span>
              </li>
              <li className="gap-3 flex items-center">
                <Mail size={16} className="text-orange-500 shrink-0" />
                <span className="text-zinc-400 text-sm">kigalifitnesshub@gmail.com</span>
              </li>
            </ul>

            <div className="mt-8">
              <h4 className="mb-3 text-white font-semibold text-sm">Download our App</h4>
              <div className="flex-col gap-3 flex">
                <a href="#" className="block hover:opacity-80 transition-opacity">
                  <img
                    src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png"
                    alt="Get it on Google Play"
                    className="h-12 w-auto"
                  />
                </a>
                <a href="#" className="block hover:opacity-80 transition-opacity">
                  <img
                    src="https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg"
                    alt="Download on the App Store"
                    className="h-10 w-auto"
                  />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-col mt-12 pt-8 gap-4 border-t border-zinc-800 justify-between flex md:flex-row items-center">
          <p className="text-zinc-500 text-sm">
            Copyright 2026 &copy; Kigali Protein Store. All rights reserved.
          </p>
          <p className="text-zinc-600 text-xs">
            Built with passion for fitness and performance.
          </p>
        </div>
      </div>
    </footer>
  );
}
