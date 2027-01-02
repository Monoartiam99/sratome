'use client';

import React from 'react';
import Link from 'next/link';
import {ArrowUpRight, Download} from 'lucide-react';
import {SratoLogo} from './SratoLogo';
import {SERVICES} from '../data/services';
import {SITE_CONFIG} from '../data/siteConfig';
import {downloadAgencyBrochure} from '../utils/brochure';
import {ActionButton, LinkButton} from './Button';

export function Footer() {
  return (
    <footer className="bg-[#FAF6EC] text-[#141413] border-t border-[#DDD6C5]">
      <div className="max-w-[1240px] mx-auto px-6 md:px-10 pt-16 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start pb-12 border-b border-[#DDD6C5]">
          <div className="lg:col-span-5 space-y-5">
            <Link href="/" aria-label="Sratome Home" className="srato-header-logo inline-block">
              <SratoLogo
                variant="full"
                tone="light"
                showTagline
                waveFlag
                className="w-[248px] h-auto"
              />
            </Link>
            <p className="text-[14.5px] leading-relaxed text-[#5D5B54] max-w-[360px]">
              {SITE_CONFIG.promise}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <LinkButton to="/contact" variant="dark" size="sm">
                Start a Project
              </LinkButton>
              <ActionButton
                type="button"
                onClick={downloadAgencyBrochure}
                variant="secondary"
                size="sm"
              >
                <Download className="w-3.5 h-3.5" />
                Download Brochure
              </ActionButton>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div className="space-y-3">
              <span className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#141413] block">
                Studio
              </span>
              <ul className="space-y-2 text-[14px] text-[#5D5B54]">
                <li>
                  <Link href="/" className="hover:text-[#EE5836] transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[#EE5836] transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="hover:text-[#EE5836] transition-colors">
                    Services
                  </Link>
                </li>
                <li>
                  <Link href="/work" className="hover:text-[#EE5836] transition-colors">
                    Our Work
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#EE5836] transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <span className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#141413] block">
                Services
              </span>
              <ul className="space-y-2 text-[14px] text-[#5D5B54]">
                {SERVICES.map((service) => (
                  <li key={service.id}>
                    <Link
                      href={`/services/${service.slug}`}
                      className="hover:text-[#EE5836] transition-colors"
                    >
                      {service.shortTitle}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 col-span-2 sm:col-span-1">
              <span className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#141413] block">
                Contact
              </span>
              <div className="space-y-2 text-[14px] text-[#5D5B54]">
                <p>
                  <a
                    href={`mailto:${SITE_CONFIG.contact.email}`}
                    className="font-medium text-[#141413] hover:text-[#EE5836] transition-colors break-all"
                  >
                    {SITE_CONFIG.contact.email}
                  </a>
                </p>
                <p className="tabular-nums">{SITE_CONFIG.contact.phone}</p>
                <p>{SITE_CONFIG.contact.location}</p>
              </div>
              <div className="pt-1 flex flex-wrap gap-x-4 gap-y-2 text-[13px] font-medium text-[#5D5B54]">
                {SITE_CONFIG.socials.map((social) =>
                  social.href ? (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-0.5 hover:text-[#2644FF] transition-colors whitespace-nowrap"
                    >
                      {social.label}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <Link
                      key={social.label}
                      href="/contact"
                      title={`${social.label} placeholder (${social.handle}) — configure in siteConfig.ts`}
                      className="inline-flex items-center gap-0.5 hover:text-[#2644FF] transition-colors whitespace-nowrap"
                    >
                      {social.label}
                    </Link>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[13px] text-[#5D5B54] font-mono">
          <p>© {SITE_CONFIG.copyrightYear} Sratome. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/admin" className="hover:text-[#141413] transition-colors">
              Admin
            </Link>
            <span>{SITE_CONFIG.tagline}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
