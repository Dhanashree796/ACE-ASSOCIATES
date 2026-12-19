import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Maximize2,
  X,
} from 'lucide-react';
import {
  Badge,
  Card,
  Container,
  CtaBanner,
  IndustrialImage,
  PageHero,
  SectionHeading,
} from '../components/common';
import { GALLERY_CATEGORIES, GALLERY_ITEMS } from '../data/siteData';

export function Gallery() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedIndex, setSelectedIndex] = useState(null);
  const dialogRef = useRef(null);

  const filteredItems =
    activeCategory === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  const selectedItem =
    selectedIndex !== null ? filteredItems[selectedIndex] || null : null;

  const closeModal = useCallback(() => setSelectedIndex(null), []);

  const showPrev = useCallback(() => {
    if (filteredItems.length <= 1) return;
    setSelectedIndex((prev) =>
      prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
    );
  }, [filteredItems.length]);

  const showNext = useCallback(() => {
    if (filteredItems.length <= 1) return;
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % filteredItems.length
    );
  }, [filteredItems.length]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedItem && !dialog.open) {
      dialog.showModal();
    } else if (!selectedItem && dialog.open) {
      dialog.close();
    }
  }, [selectedItem]);

  useEffect(() => {
    if (!selectedItem) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        showNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItem, showPrev, showNext]);

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) {
      closeModal();
    }
  };

  const handleCancel = (event) => {
    event.preventDefault();
    closeModal();
  };

  return (
    <>
      <PageHero
        eyebrow="Equipment & Systems Showcase"
        title="Industrial Automation Gallery"
        subtitle="Explore CNC controllers, drives, motors, automation spares, and industrial interlock systems supplied and integrated by ACE ASSOCIATES."
        breadcrumbLabel="Gallery"
      />

      <section className="py-16 sm:py-20 bg-charcoal-50">
        <Container>
          <SectionHeading
            eyebrow="Categories"
            title="Equipment & Automation Showcase"
            subtitle="Click any photograph to view it in full detail."
          />

          <div
            role="group"
            aria-label="Filter gallery by category"
            className="mt-6 flex flex-wrap gap-2"
          >
            {GALLERY_CATEGORIES.map((category) => {
              const isSelected = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setActiveCategory(category.id);
                    setSelectedIndex(null);
                  }}
                  className={`min-h-10 rounded-md px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-brand-600 text-white shadow-xs'
                      : 'border border-charcoal-300 bg-white text-charcoal-700 hover:border-brand-500 hover:text-brand-700'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>

          {filteredItems.length === 0 ? (
            <Card padding="lg" className="mt-10 text-center">
              <ImageIcon
                className="mx-auto h-10 w-10 text-charcoal-400"
                aria-hidden="true"
              />
              <h2 className="mt-3 text-lg font-bold text-charcoal-950">
                No images in this category yet
              </h2>
            </Card>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
              {filteredItems.map((item, idx) => {
                const spanClass =
                  filteredItems.length === 1
                    ? 'lg:col-span-10 lg:col-start-2'
                    : item.orientation === 'landscape'
                      ? 'lg:col-span-7'
                      : 'lg:col-span-5';

                const aspectClass =
                  item.orientation === 'landscape'
                    ? 'aspect-[3/2]'
                    : 'aspect-[3/4]';

                return (
                  <Card
                    key={item.id}
                    padding="none"
                    hoverable
                    className={`overflow-hidden group ${spanClass}`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedIndex(idx)}
                      aria-label={`View ${item.title} in lightbox`}
                      className="block w-full text-left cursor-pointer"
                    >
                      <div
                        className={`relative w-full overflow-hidden border-b border-charcoal-200 bg-white p-3 sm:p-4 ${aspectClass}`}
                      >
                        <IndustrialImage
                          src={item.image}
                          alt={item.alt || item.title}
                          loading={idx === 0 ? 'eager' : 'lazy'}
                          className="h-full w-full object-contain"
                        />
                        <span className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-md bg-charcoal-950/80 text-white opacity-90 transition-opacity group-hover:opacity-100">
                          <Maximize2 className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>
                      <div className="p-5 sm:p-6">
                        <Badge variant="orange">{item.categoryLabel}</Badge>
                        <h2 className="mt-2.5 text-lg font-bold text-charcoal-950">
                          {item.title}
                        </h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-charcoal-600">
                          {item.caption}
                        </p>
                      </div>
                    </button>
                  </Card>
                );
              })}
            </div>
          )}
        </Container>
      </section>

      {/* Accessible Modal Lightbox */}
      <dialog
        ref={dialogRef}
        aria-labelledby="lightbox-title"
        onClick={handleBackdropClick}
        onCancel={handleCancel}
        className="m-auto w-full max-w-5xl rounded-xl border border-charcoal-700 bg-charcoal-950 p-0 text-white shadow-2xl backdrop:bg-charcoal-950/85"
      >
        {selectedItem && (
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-charcoal-800 px-5 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-400">
                  {selectedItem.categoryLabel}
                </p>
                <h1 id="lightbox-title" className="text-base sm:text-lg font-bold text-white">
                  {selectedItem.title}
                </h1>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close image lightbox"
                autoFocus
                className="inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-md text-charcoal-300 hover:bg-charcoal-800 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative bg-white p-2 sm:p-4">
              <IndustrialImage
                src={selectedItem.image}
                alt={selectedItem.alt || selectedItem.title}
                loading="eager"
                className="max-h-[72dvh] w-full object-contain"
              />
              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-charcoal-950/80 text-white shadow-md hover:bg-brand-600 cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-charcoal-950/80 text-white shadow-md hover:bg-brand-600 cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-charcoal-800 px-5 py-3 text-xs text-charcoal-300">
              <p className="max-w-3xl">{selectedItem.caption}</p>
              <span className="shrink-0 font-semibold text-charcoal-400">
                {selectedIndex + 1} / {filteredItems.length}
              </span>
            </div>
          </div>
        )}
      </dialog>

      <CtaBanner />
    </>
  );
}

export default Gallery;
