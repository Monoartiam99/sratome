import React from 'react';
import Link from 'next/link';
import {ArrowLeft, ArrowRight, Check} from 'lucide-react';
import {PROJECTS, type ProjectItem} from '../data/projects';
import {MediaFrame, SocialMediaArtwork} from '../components/MediaFrame';
import {SratoLogo} from '../components/SratoLogo';
import {LinkButton} from '../components/Button';

export function ProjectDetailPage({project}: {project: ProjectItem}) {
  const currentIndex = PROJECTS.findIndex((p) => p.slug === project.slug);
  const nextProject = PROJECTS[(currentIndex + 1) % PROJECTS.length];

  return (
    <div className="bg-[#FAF6EC]">
      <section className="pt-12 pb-14 md:pt-16 md:pb-20 border-b border-[#141413]/10">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <Link
            href="/work"
            className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#5D5B54] hover:text-[#141413] transition-colors mb-10"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Our Work
          </Link>

          <div className="flex items-center mb-5">
            <SratoLogo variant="full" tone="light" drawOnMount waveFlag className="w-[190px] h-auto" />
          </div>

          <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-[13px] text-[#5D5B54] mb-4">
            <span className="font-semibold text-[#EE5836]">{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>{project.conceptLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{project.year}</span>
          </div>

          <h1 className="font-display text-[clamp(2.2rem,4.4vw,3.7rem)] font-medium leading-[1.06] tracking-[-0.02em] text-[#141413] max-w-4xl mb-6">
            {project.title}
          </h1>

          <p className="text-[17px] leading-[1.7] text-[#5D5B54] max-w-[64ch]">
            {project.overview}
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16 border-b border-[#141413]/10 bg-white">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="border border-[#141413]/10 rounded-[8px] bg-[#F5EFE2] overflow-hidden">
            {project.visualType === 'graphic-campaign' ? (
              <div className="aspect-[16/9]">
                <SocialMediaArtwork className="w-full h-full" />
              </div>
            ) : (
              <MediaFrame
                src={project.imageSrc || ''}
                alt={project.imageAlt}
                aspectClass="aspect-[16/9]"
                loading="eager"
                fallbackLabel={project.title}
              />
            )}
          </div>
          <p className="mt-3 text-[12.5px] text-[#5D5B54]">
            Visual showcase — {project.conceptLabel}.
          </p>
        </div>
      </section>

      <section className="py-20 md:py-24 border-b border-[#141413]/10 bg-[#FAF6EC]">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-8 space-y-12">
              <div className="space-y-3">
                <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-[#141413]">
                  Objective
                </h2>
                <p className="text-[15.5px] leading-[1.75] text-[#5D5B54] max-w-[66ch]">
                  {project.objective}
                </p>
              </div>

              <div className="space-y-3">
                <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-[#141413]">
                  Creative Direction
                </h2>
                <p className="text-[15.5px] leading-[1.75] text-[#5D5B54] max-w-[66ch]">
                  {project.creativeDirection}
                </p>
              </div>

              <div className="space-y-3">
                <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-[#141413]">
                  Solution
                </h2>
                <p className="text-[15.5px] leading-[1.75] text-[#5D5B54] max-w-[66ch]">
                  {project.solution}
                </p>
              </div>

              <div className="border border-dashed border-[#CCC4B2] bg-white rounded-[8px] p-7">
                <h2 className="font-display text-[14px] font-semibold text-[#141413] mb-2">
                  Results &amp; Disclosure
                </h2>
                <p className="text-[14.5px] leading-[1.65] text-[#5D5B54]">
                  {project.resultsNote}
                </p>
              </div>
            </div>

            <aside className="lg:col-span-4 space-y-8">
              <div className="bg-white border border-[#141413]/10 rounded-[8px] p-7">
                <h3 className="font-display text-[13px] font-semibold text-[#141413] mb-5">
                  Scope &amp; Deliverables
                </h3>
                <ul className="space-y-3">
                  {project.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[14.5px] text-[#141413]/90">
                      <Check className="w-4 h-4 text-[#EE5836] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border border-[#141413]/15 bg-[#F2C94C] rounded-[8px] p-7 space-y-4">
                <h3 className="font-display text-[19px] font-medium text-[#141413]">
                  Interested in a similar build?
                </h3>
                <p className="text-[14px] leading-relaxed text-[#141413]/80">
                  We tailor every engagement to your actual product, market, and audience.
                </p>
                <LinkButton to="/contact" variant="dark" size="md" className="w-full">
                  Discuss Your Project
                  <ArrowRight className="w-4 h-4" />
                </LinkButton>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="py-14 bg-[#141413] text-white">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <p className="text-[12.5px] text-[#F2C94C] mb-1">Next Concept Project</p>
            <p className="font-display text-[22px] font-semibold">{nextProject.title}</p>
          </div>
          <LinkButton to={`/work/${nextProject.slug}`} variant="gold" size="md">
            View Project
            <ArrowRight className="w-4 h-4" />
          </LinkButton>
        </div>
      </section>
    </div>
  );
}
