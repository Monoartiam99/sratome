'use client';

import React, {useState} from 'react';
import {FaqItem} from '../data/siteConfig';

interface FaqAccordionProps {
  items: FaqItem[];
}

export function FaqAccordion({items}: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="divide-y divide-[#0E1324]/10 border-y border-[#0E1324]/10">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div
            key={item.id}
            className="t-acc"
            data-open={isOpen ? 'true' : 'false'}
          >
            <h3 className="m-0">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${item.id}`}
                id={`faq-trigger-${item.id}`}
                onClick={() => toggle(item.id)}
                className="w-full py-6 flex items-start justify-between gap-6 text-left cursor-pointer group min-h-[44px]"
              >
                <span className="font-display text-[17px] md:text-[19px] font-medium text-[#0E1324] group-hover:text-[#D9232E] transition-colors leading-snug">
                  {item.question}
                </span>
                <span
                  aria-hidden="true"
                  className={`shrink-0 mt-0.5 w-7 h-7 flex items-center justify-center border transition-colors rounded-[6px] ${
                    isOpen
                      ? 'border-[#D9232E] bg-[#D9232E] text-white'
                      : 'border-[#0E1324]/15 bg-white text-[#0E1324] group-hover:border-[#D9232E] group-hover:text-[#D9232E]'
                  }`}
                >
                  <span className="t-acc-chevron">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M4 6.5L8 10.5L12 6.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </span>
              </button>
            </h3>
            <div
              id={`faq-panel-${item.id}`}
              role="region"
              aria-labelledby={`faq-trigger-${item.id}`}
              className="t-acc-panel"
            >
              <div className="t-acc-panel-inner">
                <p className="pb-6 pr-12 text-[15px] leading-[1.7] text-[#555C6E] max-w-[68ch]">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
