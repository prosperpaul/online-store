import Link from 'next/link';
import FooterSignup from './FooterSignup';
import { getSocialLinks } from '@/data/socials';

const Footer = () => {
  const socials = getSocialLinks();
  return (
    <footer className="bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-12">
        <div className={`grid grid-cols-1 sm:grid-cols-2 ${socials.length > 0 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'} gap-8 lg:gap-6`}>
          {/* Exclusive */}
          <div className="sm:col-span-2 lg:col-span-1">
            <h3 className="text-xl font-bold mb-4">Exclusive</h3>
            <FooterSignup />
          </div>

          {/* Support */}
          <div>
            <h3 className="font-medium mb-4">Support</h3>
            <ul className="space-y-3 text-gray-400 text-sm">
              <li>111 Bijoy sarani, Dhaka, DH 1515, Bangladesh.</li>
              <li>exclusive@gmail.com</li>
              <li>+88015-88888-9999</li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="font-medium mb-4">Account</h3>
            <ul className="space-y-3 text-gray-400 text-sm">
              <li><Link href="/login" className="hover:text-white transition">My Account</Link></li>
              <li><Link href="/login" className="hover:text-white transition">Login / Register</Link></li>
              <li><Link href="/cart" className="hover:text-white transition">Cart</Link></li>
              <li><Link href="/wishlist" className="hover:text-white transition">Wishlist</Link></li>
              <li><Link href="/products" className="hover:text-white transition">Shop</Link></li>
            </ul>
          </div>

          {/* Quick Link */}
          <div>
            <h3 className="font-medium mb-4">Quick Link</h3>
            <ul className="space-y-3 text-gray-400 text-sm">
              <li><Link href="/about" className="hover:text-white transition">Privacy Policy</Link></li>
              <li><Link href="/about" className="hover:text-white transition">Terms Of Use</Link></li>
              <li><Link href="/about" className="hover:text-white transition">FAQ</Link></li>
              <li><Link href="/contact" className="hover:text-white transition">Contact</Link></li>
            </ul>
          </div>

          {/* Follow us: only the store's real accounts, from src/data/socials.ts */}
          {socials.length > 0 && (
            <div className="sm:col-span-2 lg:col-span-1">
              <h3 className="font-medium mb-4">Follow Us</h3>
              <ul className="space-y-3 text-gray-400 text-sm">
                {socials.map(({ network, label, icon: Icon, href }) => (
                  <li key={network}>
                    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-white transition">
                      <Icon aria-hidden /> {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-gray-800">
        <p className="text-center text-gray-500 text-xs py-4">
          &copy; Copyright Exclusive {new Date().getFullYear()}. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
