"use client";

import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, X, Images } from "lucide-react";

interface PropertyGalleryProps {
  images: string[];
  title: string;
}

export function PropertyGallery({ images, title }: PropertyGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const openLightbox = (index: number) => {
    setActiveIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
  }, []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, closeLightbox, showPrev, showNext]);

  const extraCount = images.length > 3 ? images.length - 3 : 0;

  return (
    <div className="space-y-3">
      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => openLightbox(0)}
          className="md:col-span-2 aspect-[16/10] overflow-hidden rounded-xl bg-muted relative group cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <img
            src={images[0]}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {images.length > 1 && (
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-black/70 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
              <Images className="h-3.5 w-3.5" />
              View all {images.length} photos
            </span>
          )}
        </button>

        <div className="grid grid-cols-2 md:grid-cols-1 gap-4">
          {images.slice(1, 3).map((url, idx) => {
            const actualIndex = idx + 1;
            const isLastVisible = idx === 1 && extraCount > 0;
            return (
              <button
                key={actualIndex}
                type="button"
                onClick={() => openLightbox(actualIndex)}
                className="aspect-[16/10] overflow-hidden rounded-xl bg-muted relative group cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <img
                  src={url}
                  alt={`${title} ${actualIndex + 1}`}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                {isLastVisible && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-white font-semibold text-base backdrop-blur-[1px] transition-colors group-hover:bg-black/65">
                    +{extraCount} more
                  </div>
                )}
              </button>
            );
          })}
          {images.length === 1 && (
            <div className="hidden md:flex items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 text-sm text-muted-foreground">
              No additional photos
            </div>
          )}
        </div>
      </div>

      {/* All Photos Thumbnail Strip */}
      {images.length > 3 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((url, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => openLightbox(idx)}
              className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-border bg-muted hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
            >
              <img
                src={url}
                alt={`${title} thumbnail ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4"
          onClick={closeLightbox}
        >
          <div
            className="relative flex w-full max-w-5xl items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close gallery"
              className="absolute -top-10 right-0 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {images.length > 1 && (
              <button
                type="button"
                onClick={showPrev}
                aria-label="Previous photo"
                className="absolute left-2 z-10 rounded-full bg-black/60 p-2.5 text-white hover:bg-black/80 cursor-pointer"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}

            <img
              src={images[activeIndex]}
              alt={`${title} ${activeIndex + 1}`}
              className="max-h-[75vh] w-auto max-w-full rounded-lg object-contain"
            />

            {images.length > 1 && (
              <button
                type="button"
                onClick={showNext}
                aria-label="Next photo"
                className="absolute right-2 z-10 rounded-full bg-black/60 p-2.5 text-white hover:bg-black/80 cursor-pointer"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}
          </div>

          {images.length > 1 && (
            <div
              className="mt-4 flex max-w-4xl items-center gap-2 overflow-x-auto pb-1"
              onClick={(e) => e.stopPropagation()}
            >
              {images.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`h-14 w-20 shrink-0 overflow-hidden rounded-md border-2 cursor-pointer transition-opacity ${
                    idx === activeIndex
                      ? "border-white opacity-100"
                      : "border-transparent opacity-55 hover:opacity-85"
                  }`}
                >
                  <img
                    src={url}
                    alt={`${title} ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <p className="mt-2 text-xs text-white/75">
            {activeIndex + 1} / {images.length}
          </p>
        </div>
      )}
    </div>
  );
}
