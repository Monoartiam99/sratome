'use client';

import React, {useState} from 'react';
import {ArrowRight} from 'lucide-react';
import {PROJECTS, PROJECT_CATEGORIES, ProjectCategory} from '../data/projects';
import {ProjectCard} from '../components/ProjectCard';
import {SratoLogo} from '../components/SratoLogo';
import {LinkButton} from '../components/Button';
import {Reveal} from '../components/Reveal';

export function WorkPage() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');

  const filtered =
    activeCategory === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === activeCategory);

  return (
    <div className="bg-[#FAF6EC]">
      <section className="border-b border-[#141413]/10 py-16 md:py-24 bg-[#FAF6EC]">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex items-center">
                <SratoLogo variant="full" tone="light" drawOnMount waveFlag className="w-[210px] h-auto" />
              </div>
              <h1 className="font-display text-[clamp(2.4rem,4.6vw,3.9rem)] font-medium leading-[1.05] tracking-[-0.02em] text-[#141413]">
                Good ideas deserve exceptional execution.
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-[15px] leading-[1.7] text-[#5D5B54]">
                All entries currently presented here are fictional concept demonstrations created
                to illustrate visual craft, structure, and capability. No real clients or
                unverified outcomes are implied.
              </p>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Filter portfolio projects"
            className="mt-12 flex items-center gap-2 overflow-x-auto border-b border-[#141413]/10"
          >
            {PROJECT_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              const count =
                category === 'All'
                  ? PROJECTS.length
                  : PROJECTS.filter((p) => p.category === category).length;

              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-3 text-[13.5px] font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer min-h-[42px] inline-flex items-center gap-1.5 ${
                    active
                      ? 'border-[#EE5836] text-[#141413]'
                      : 'border-transparent text-[#5D5B54] hover:text-[#141413]'
                  }`}
                >
                  <span>{category}</span>
                  <span className="text-[12px] text-[#5D5B54] tabular-nums">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 border-b border-[#141413]/10 bg-white">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-x-8 gap-y-16">
            {filtered.map((project, index) => {
              const isWide = activeCategory === 'All' && project.featuredSpan === 'wide';
              return (
                <Reveal
                  key={project.id}
                  delayMs={index * 50}
                  className={isWide ? 'md:col-span-7' : activeCategory === 'All' ? 'md:col-span-5' : 'md:col-span-6'}
                >
                  <ProjectCard
                    project={project}
                    aspectClass={isWide ? 'aspect-[16/10]' : 'aspect-[4/3]'}
                  />
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-[#2644FF] border-y-2 border-[#141413]">
        <div className="max-w-[1240px] mx-auto px-6 md:px-10">
          <div className="bg-white border-2 border-[#141413] rounded-[18px] shadow-[0_10px_0_#141413] p-8 md:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-display text-[26px] md:text-[34px] font-extrabold tracking-[-0.035em] text-[#141413]">
                Have a project ready to stand out?
              </h2>
              <p className="text-[15.5px] text-[#5D5B54]">
                Share your brief and let&apos;s design something tailored to your real business goals.
              </p>
            </div>
            <LinkButton to="/contact" variant="dark" size="lg">
              Start a Project
              <ArrowRight className="w-4 h-4" />
            </LinkButton>
          </div>
        </div>
      </section>
    </div>
  );
}
