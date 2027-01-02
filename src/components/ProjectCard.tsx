import React from 'react';
import Link from 'next/link';
import {ArrowUpRight} from 'lucide-react';
import {ProjectItem} from '../data/projects';
import {MediaFrame, SocialMediaArtwork} from './MediaFrame';

interface ProjectCardProps {
  project: ProjectItem;
  aspectClass?: string;
}

export function ProjectCard({
  project,
  aspectClass = 'aspect-[16/10]',
}: ProjectCardProps) {
  return (
    <article className="group flex flex-col h-full bg-white border-[1.5px] border-[#141413] rounded-[14px] p-4 transition-[transform,box-shadow] duration-150 ease-[cubic-bezier(0.34,1.45,0.64,1)] hover:-translate-y-1 hover:shadow-[0_6px_0_#141413]">
      <Link
        href={`/work/${project.slug}`}
        className="block overflow-hidden border-[1.5px] border-[#141413] bg-[#FAF6EC] mb-4 rounded-[10px]"
      >
        {project.visualType === 'graphic-campaign' ? (
          <div className={`relative overflow-hidden ${aspectClass}`}>
            <SocialMediaArtwork className="w-full h-full" />
          </div>
        ) : (
          <MediaFrame
            src={project.imageSrc || ''}
            alt={project.imageAlt}
            aspectClass={aspectClass}
            fallbackLabel={project.title}
          />
        )}
      </Link>

      {/* Clean unboxed mono metadata row */}
      <div className="flex items-center flex-wrap gap-x-2 gap-y-1 font-mono text-[11.5px] text-[#5D5B54] mb-2">
        <span className="font-semibold text-[#EE5836]">{project.category}</span>
        <span aria-hidden="true">·</span>
        <span>Concept project</span>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">{project.year}</span>
      </div>

      <h3 className="font-display text-[20px] md:text-[22px] font-bold text-[#141413] mb-2 leading-snug tracking-[-0.02em]">
        <Link
          href={`/work/${project.slug}`}
          className="hover:text-[#2644FF] transition-colors"
        >
          {project.title}
        </Link>
      </h3>

      <p className="text-[14px] leading-[1.6] text-[#5D5B54] mb-5 max-w-[56ch]">
        {project.shortDescription}
      </p>

      <div className="mt-auto">
        <Link
          href={`/work/${project.slug}`}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#2644FF] group-hover:text-[#EE5836] transition-colors"
        >
          View Project
          <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </article>
  );
}
