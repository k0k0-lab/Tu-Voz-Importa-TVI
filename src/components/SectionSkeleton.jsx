import React from 'react';

export default function SectionSkeleton({ variant = 'cards' }) {
  return (
    <div className="section-skeleton-wrap" aria-busy="true" aria-label="Cargando sección...">
      {/* Header skeleton */}
      <div className="skeleton-header-block">
        <div className="skel skel-pill" />
        <div className="skel skel-title" />
        <div className="skel skel-subtitle" />
      </div>

      {variant === 'hero' && (
        <div className="skeleton-split-grid">
          <div className="skeleton-col">
            <div className="skel skel-h1" />
            <div className="skel skel-h1 short" />
            <div className="skel skel-line" />
            <div className="skel skel-line" />
            <div className="skel skel-line short" />
            <div className="skeleton-btn-row">
              <div className="skel skel-btn" />
              <div className="skel skel-btn" />
              <div className="skel skel-btn wide" />
            </div>
          </div>
          <div className="skel skel-hero-media" />
        </div>
      )}

      {variant === 'cards' && (
        <div className="skeleton-cards-grid-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="skeleton-card-box">
              <div className="skel skel-card-top" />
              <div className="skel skel-bar" />
              <div className="skel skel-line" />
              <div className="skel skel-line short" />
            </div>
          ))}
        </div>
      )}

      {variant === 'split' && (
        <div className="skeleton-split-grid">
          <div className="skeleton-card-box">
            <div className="skel skel-card-top" />
            <div className="skel skel-line" />
            <div className="skel skel-line" />
            <div className="skel skel-line short" />
          </div>
          <div className="skeleton-card-box">
            <div className="skel skel-card-top" />
            <div className="skel skel-line" />
            <div className="skel skel-line" />
            <div className="skel skel-btn wide" />
          </div>
        </div>
      )}

      {variant === 'wall' && (
        <div className="skeleton-wall-wrap">
          <div className="skeleton-card-box">
            <div className="skel skel-card-top" />
            <div className="skel skel-textarea" />
            <div className="skeleton-btn-row">
              <div className="skel skel-btn" />
              <div className="skel skel-btn" />
            </div>
          </div>
          <div className="skeleton-cards-grid-2">
            {[1, 2].map((n) => (
              <div key={n} className="skeleton-card-box">
                <div className="skel skel-card-top" />
                <div className="skel skel-line" />
                <div className="skel skel-line" />
                <div className="skel skel-line short" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

