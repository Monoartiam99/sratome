import React from 'react';
import {ServiceItem} from '../data/services';
import {
  MediaFrame,
  PerformanceMarketingArtwork,
  SocialMediaArtwork,
} from './MediaFrame';

interface ServiceVisualProps {
  service: ServiceItem;
  aspectClass?: string;
  className?: string;
}

export function ServiceVisual({
  service,
  aspectClass = 'aspect-[4/3]',
  className = '',
}: ServiceVisualProps) {
  if (service.visualType === 'graphic-marketing') {
    return (
      <div className={`relative overflow-hidden ${aspectClass} ${className}`}>
        <PerformanceMarketingArtwork className="w-full h-full" />
      </div>
    );
  }

  if (service.visualType === 'graphic-social') {
    return (
      <div className={`relative overflow-hidden ${aspectClass} ${className}`}>
        <SocialMediaArtwork className="w-full h-full" />
      </div>
    );
  }

  return (
    <MediaFrame
      src={service.imageSrc || ''}
      alt={service.imageAlt}
      aspectClass={aspectClass}
      className={className}
      fallbackLabel={service.title}
    />
  );
}
