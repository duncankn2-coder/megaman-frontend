"use client";

import { useState, FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatusMsg({ type: 'err', text: 'Please enter a valid email address.' });
      return;
    }
    setEmail('');
    setStatusMsg({ type: 'ok', text: 'Thank you for subscribing to MEGAMAN® updates.' });
  };

  return (
    <footer className="bg-gray-50 border-t border-gray-200 py-16 px-6 md:px-12 relative z-10 w-full">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
        {/* Col 1: Megaman Corporate Info */}
        <div>
          <Link href="/">
            <Image 
              src="/MEGAMAN_Logo.png" 
              alt="Megaman Logo" 
              width={140} 
              height={45} 
              className="h-10 w-auto object-contain mb-6 mix-blend-multiply"
            />
          </Link>
          <p className="text-[11px] text-gray-500 font-light leading-relaxed max-w-xs">
            Pioneering energy-efficient architectural and smart home LED lighting systems worldwide since 1994.
          </p>
        </div>

        {/* Col 2: Quick Links */}
        <div>
          <h4 className="text-xs tracking-widest text-[#005288] font-bold mb-4 font-sans">PRODUCTS</h4>
          <ul className="flex flex-col gap-2.5 text-xs text-gray-500 font-light font-sans">
            <li><Link href="/products?category=Lamps" className="hover:text-[#005288] transition-colors">LED Lamps & Classic Bulbs</Link></li>
            <li><Link href="/products?category=Indoor%20Lighting" className="hover:text-[#005288] transition-colors">Architectural Downlights</Link></li>
            <li><Link href="/products?category=Outdoor%20Lighting" className="hover:text-[#005288] transition-colors">Outdoor Battens & Floodlights</Link></li>
            <li><Link href="/light-management/ingenium-matter" className="hover:text-[#005288] transition-colors">INGENIUM® Matter</Link></li>
            <li><Link href="/light-management/infinite-iot-lighting" className="hover:text-[#005288] transition-colors">Infinite IoT Lighting</Link></li>
          </ul>
        </div>

        {/* Col 3: Support */}
        <div>
          <h4 className="text-xs tracking-widest text-[#005288] font-bold mb-4 font-sans">RESOURCES</h4>
          <ul className="flex flex-col gap-2.5 text-xs text-gray-500 font-light font-sans">
            <li><Link href="/resources/downloads" className="hover:text-[#005288] transition-colors">Technical Download Center</Link></li>
            <li><Link href="/batteries" className="hover:text-[#005288] transition-colors">Battery Information</Link></li>
            <li><Link href="/xchange" className="hover:text-[#005288] transition-colors">Xchange Info</Link></li>
            <li><Link href="/company/news-and-press" className="hover:text-[#005288] transition-colors">Latest News & Press</Link></li>
            <li><Link href="/company/quality" className="hover:text-[#005288] transition-colors">Quality Assurance Standards</Link></li>
            <li><Link href="/resources/videos" className="hover:text-[#005288] transition-colors">Tutorials & Case Videos</Link></li>
          </ul>
        </div>

        {/* Col 4: Newsletter */}
        <div>
          <h4 className="text-xs tracking-widest text-[#005288] font-bold mb-4 font-sans font-semibold">NEWSLETTER</h4>
          <p className="text-[11px] text-gray-500 font-light mb-4 leading-relaxed font-sans">
            Sign up for professional specifications updates, DIALux models release, and design releases.
          </p>
          <form onSubmit={handleSubscribe} className="flex border border-gray-300 bg-white shadow-sm">
            <input 
              type="email" 
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (statusMsg) setStatusMsg(null);
              }}
              placeholder="YOUR EMAIL" 
              aria-label="Email address for newsletter"
              className="bg-transparent text-xs p-3 flex-1 focus:outline-none placeholder:text-gray-400 text-gray-700 font-mono"
            />
            <button 
              type="submit"
              className="bg-[#005288] text-white text-xs px-4 font-bold hover:bg-[#003c64] transition-colors cursor-pointer font-sans"
            >
              JOIN
            </button>
          </form>
          {statusMsg && (
            <p className={`mt-2 text-[11px] font-sans ${statusMsg.type === 'ok' ? 'text-emerald-700' : 'text-red-600'}`}>
              {statusMsg.text}
            </p>
          )}
        </div>
      </div>

      {/* Copy / Legals row */}
      <div className="max-w-7xl mx-auto border-t border-gray-200 pt-8 flex flex-col md:flex-row justify-between items-center text-[10px] text-gray-400 font-light gap-4">
        <p>&copy; {new Date().getFullYear()} MEGAMAN<sup>®</sup>. ALL RIGHTS RESERVED. POWERED BY ARCHITECTURAL STANDARDS.</p>
        <div className="flex gap-6 tracking-wider font-mono">
          <span>Privacy Policy</span>
          <span>Terms of Use</span>
          <span>Cookies Config</span>
        </div>
      </div>
    </footer>
  );
}
