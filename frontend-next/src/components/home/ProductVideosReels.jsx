'use client';
import React, { useRef } from 'react';
import Link from 'next/link';
import { Play, ExternalLink, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { isVideoUrl } from '../../lib/mediaUtils';

function getYouTubeId(url) {
  if (!url || typeof url !== 'string') return null;
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

export default function ProductVideosReels({ initialProducts = [] }) {
  const scrollRef = useRef(null);

  const videoItems = (initialProducts || [])
    .map((p) => {
      const media = p.images || [];
      const firstVideo = media.find((item) => {
        const url = typeof item === 'string' ? item : item?.url;
        return isVideoUrl(url);
      });
      if (!firstVideo) return null;
      const videoUrl = typeof firstVideo === 'string' ? firstVideo : firstVideo?.url;
      return {
        ...p,
        videoUrl,
        ytId: getYouTubeId(videoUrl),
      };
    })
    .filter(Boolean);

  if (videoItems.length === 0) return null;

  const handleScroll = (direction) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -300 : 300,
      behavior: 'smooth',
    });
  };

  return (
    <section className="py-16 lg:py-20 bg-white relative font-sans overflow-hidden" id="video-reels">
      <div className="max-w-[95rem] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="w-8 h-[2px] bg-gradient-to-r from-transparent to-[#d4af37]" />
            <span className="text-[#d4af37] font-bold tracking-[0.25em] uppercase text-[12px] md:text-[13px]">
              VIDEO &amp; REELS
            </span>
            <span className="w-8 h-[2px] bg-gradient-to-l from-transparent to-[#d4af37]" />
          </div>
          <h2 className="text-[28px] md:text-[38px] lg:text-[42px] font-black text-[#0f172a] leading-[1.2] tracking-tight mb-3">
            See Our Products in Action
          </h2>
          <p className="text-[15px] text-gray-600 font-medium">
            Watch live demonstrations, quality checks, and real-world industrial performance.
          </p>
        </div>

        {/* Horizontal Carousel with Arrows */}
        <div className="relative">
          <button
            type="button"
            onClick={() => handleScroll('left')}
            aria-label="Scroll videos left"
            className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-white border border-gray-200 shadow-lg text-[#0f172a] hover:bg-[#1e3a8a] hover:text-white transition-all absolute -left-3 lg:-left-5 top-1/2 -translate-y-1/2 z-20"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div
            ref={scrollRef}
            className="flex flex-nowrap overflow-x-auto gap-6 pb-4 scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            {videoItems.map((item, idx) => {
              const prodHref = item.category?.slug
                ? `/products/${item.category.slug}/${item.slug}`
                : `/products/${item.slug}`;

              return (
                <div
                  key={item._id || item.id || idx}
                  className="flex-shrink-0 w-[250px] sm:w-[270px] h-[360px] rounded-2xl overflow-hidden relative group bg-slate-900 shadow-md border border-gray-200"
                >
                  {/* Video / Thumbnail */}
                  {item.ytId ? (
                    <img
                      src={`https://img.youtube.com/vi/${item.ytId}/hqdefault.jpg`}
                      alt={item.title || item.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <video
                      src={item.videoUrl}
                      className="w-full h-full object-cover"
                      muted
                      loop
                      playsInline
                      autoPlay
                    />
                  )}

                  {/* Play Badge (visible when not hovered) */}
                  <div className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center group-hover:opacity-0 transition-opacity">
                    <Play className="w-4 h-4 fill-white" />
                  </div>

                  {/* Bottom Title Gradient */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pt-10">
                    <p className="text-white font-bold text-sm line-clamp-2">
                      {item.title || item.name}
                    </p>
                  </div>

                  {/* Hover Overlay with 2 Buttons */}
                  <div className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-3 p-5">
                    <a
                      href={item.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      View Video
                    </a>
                    <Link
                      href={prodHref}
                      className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-[#1e3a8a] text-[#0f172a] hover:text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      See Product
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => handleScroll('right')}
            aria-label="Scroll videos right"
            className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-white border border-gray-200 shadow-lg text-[#0f172a] hover:bg-[#1e3a8a] hover:text-white transition-all absolute -right-3 lg:-right-5 top-1/2 -translate-y-1/2 z-20"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
