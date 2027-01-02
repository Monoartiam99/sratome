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
    <div className="divide-y divide-[#DDD6C5] border-y-[1.5px] border-[#141413]">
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
                className="w-full py-5 flex items-start justify-between gap-6 text-left cursor-pointer group min-h-[44px]"
              >
                <span className="font-display text-[17px] md:text-[19px] font-bold tracking-[-0.015em] text-[#141413] group-hover:text-[#EE5836] transition-colors leading-snug">
                  {item.question}
                </span>
                <span
                  aria-hidden="true"
                  className={`shrink-0 mt-0.5 w-7 h-7 flex items-center justify-center border-[1.5px] border-[#141413] transition-colors rounded-[7px] ${
                    isOpen
                      ? 'bg-[#EE5836] text-white'
                      : 'bg-white text-[#141413] group-hover:bg-[#F2C94C]'
                  }`}
                >
                  <span className="t-acc-chevron">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M4 6.5L8 10.5L12 6.5"
                        stroke="currentColor"
                        strokeWidth="1.75"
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
                <p className="pb-5 pr-12 text-[15px] leading-[1.68] text-[#5D5B54] max-w-[68ch]">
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
