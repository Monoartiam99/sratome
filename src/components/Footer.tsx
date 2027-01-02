'use client';

import React from 'react';
import Link from 'next/link';
import {ArrowUpRight, Download} from 'lucide-react';
import {SratoLogo} from './SratoLogo';
import {SERVICES} from '../data/services';
import {SITE_CONFIG} from '../data/siteConfig';
import {downloadAgencyBrochure} from '../utils/brochure';

export function Footer() {
  return (
    <footer className="bg-[#0E1324] text-white border-t border-[#1E2640]">
      <div className="max-w-[1280px] mx-auto px-6 md:px-10 py-16 md:py-20">
        <div className="pb-14 border-b border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" aria-label="Sratome Home" className="srato-header-logo inline-block">
              <SratoLogo
                variant="full"
                tone="dark"
                showTagline
                waveFlag
                className="w-[248px] h-auto"
              />
            </Link>
            <p className="text-[14px] leading-relaxed text-white/70 max-w-[300px]">
              {SITE_CONFIG.promise}
            </p>
            <button
              type="button"
              onClick={downloadAgencyBrochure}
              className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#F4B938] hover:text-white transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download Brochure
            </button>
          </div>

          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-10">
            <div className="space-y-4">
              <h3 className="font-display text-[13px] font-medium text-[#F4B938]">
                Company
              </h3>
              <ul className="space-y-2.5 text-[14px] text-white/75">
                <li>
                  <Link href="/" className="hover:text-white transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-white transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="hover:text-white transition-colors">
                    Services
                  </Link>
                </li>
                <li>
                  <Link href="/work" className="hover:text-white transition-colors">
                    Our Work
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="font-display text-[13px] font-medium text-[#F4B938]">
                Services
              </h3>
              <ul className="space-y-2.5 text-[14px] text-white/75">
                {SERVICES.map((service) => (
                  <li key={service.id}>
                    <Link
                      href={`/services/${service.slug}`}
                      className="hover:text-white transition-colors"
                    >
                      {service.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4 col-span-2 sm:col-span-1">
              <h3 className="font-display text-[13px] font-medium text-[#F4B938]">
                Contact
              </h3>
              <div className="space-y-2.5 text-[14px] text-white/75">
                <p>
                  <a
                    href={`mailto:${SITE_CONFIG.contact.email}`}
                    className="text-white hover:text-[#F4B938] transition-colors break-all"
                  >
                    {SITE_CONFIG.contact.email}
                  </a>
                </p>
                <p className="tabular-nums">{SITE_CONFIG.contact.phone}</p>
                <p>{SITE_CONFIG.contact.location}</p>
              </div>
              <div className="pt-2 flex flex-wrap gap-x-4 gap-y-2 text-[13px] text-white/65">
                {SITE_CONFIG.socials.map((social) =>
                  social.href ? (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-0.5 hover:text-[#F4B938] transition-colors whitespace-nowrap"
                    >
                      {social.label}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <Link
                      key={social.label}
                      href="/contact"
                      title={`${social.label} placeholder (${social.handle}) — configure in siteConfig.ts`}
                      className="inline-flex items-center gap-0.5 hover:text-[#F4B938] transition-colors whitespace-nowrap"
                    >
                      {social.label}
                    </Link>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-[13px] text-white/55">
          <p>© {SITE_CONFIG.copyrightYear} Sratome. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/admin" className="hover:text-[#F4B938] transition-colors">
              Admin
            </Link>
            <p>{SITE_CONFIG.tagline}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
