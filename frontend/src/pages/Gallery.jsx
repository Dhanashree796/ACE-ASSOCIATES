import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon, Info, Maximize2, X } from 'lucide-react';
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

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedItem && !dialog.open) {
      dialog.showModal();
    } else if (!selectedItem && dialog.open) {
      dialog.close();
    }
  }, [selectedItem]);

  const closeModal = () => setSelectedIndex(null);

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) {
      closeModal();
    }
  };

  const handleCancel = (event) => {
    event.preventDefault();
    closeModal();
  };

  const showPrev = () => {
    if (filteredItems.length <= 1 || selectedIndex === null) return;
    setSelectedIndex(
      (selectedIndex - 1 + filteredItems.length) % filteredItems.length
    );
  };

  const showNext = () => {
    if (filteredItems.length <= 1 || selectedIndex === null) return;
    setSelectedIndex((selectedIndex + 1) % filteredItems.length);
  };

  return (
    <>
      <PageHero
        eyebrow="Visual Showcase"
        title="Project & Infrastructure Gallery"
        subtitle="Machinery, PLC & control installations, automation projects, and workshop infrastructure."
        breadcrumbLabel="Gallery"
      />

      <section className="py-16 sm:py-20 bg-charcoal-50">
        <Container>
          <div className="mb-8 flex items-start gap-3 rounded-lg border border-brand-200 bg-brand-50/70 p-4 text-sm text-charcoal-800">
            <Info
              className="mt-0.5 h-5 w-5 shrink-0 text-brand-600"
              aria-hidden="true"
            />
            <p>
              <strong>Temporary Imagery Notice:</strong> Sample industrial
              machinery and automation photographs are displayed below until
              official company photographs are supplied.
            </p>
          </div>

          <SectionHeading
            eyebrow="Categories"
            title="Filter Gallery"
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
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item, idx) => (
                <Card
                  key={item.id}
                  padding="none"
                  hoverable
                  className="overflow-hidden group"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    aria-label={`View ${item.title} in lightbox`}
                    className="block w-full text-left cursor-pointer"
                  >
                    <div className="relative h-56 w-full overflow-hidden bg-charcoal-900">
                      <IndustrialImage
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-md bg-charcoal-950/75 text-white opacity-90 transition-opacity group-hover:opacity-100">
                        <Maximize2 className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="p-5">
                      <Badge variant="orange">{item.categoryLabel}</Badge>
                      <h2 className="mt-2.5 text-base font-bold text-charcoal-950">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-xs text-charcoal-600">
                        {item.caption}
                      </p>
                    </div>
                  </button>
                </Card>
              ))}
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
        className="m-auto w-full max-w-4xl rounded-xl border border-charcoal-700 bg-charcoal-950 p-0 text-white shadow-2xl backdrop:bg-charcoal-950/80"
      >
        {selectedItem && (
          <div className="flex flex-col">
            <div className="flex items-center justify-between border-b border-charcoal-800 px-5 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-400">
                  {selectedItem.categoryLabel}
                </p>
                <h1 id="lightbox-title" className="text-lg font-bold text-white">
                  {selectedItem.title}
                </h1>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close image lightbox"
                autoFocus
                className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md text-charcoal-300 hover:bg-charcoal-800 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative bg-black">
              <IndustrialImage
                src={selectedItem.image}
                alt={selectedItem.title}
                loading="eager"
                className="max-h-[65dvh] w-full object-contain"
              />
              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-charcoal-950/80 text-white hover:bg-brand-600 cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-charcoal-950/80 text-white hover:bg-brand-600 cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-charcoal-800 px-5 py-3 text-xs text-charcoal-300">
              <p>{selectedItem.caption}</p>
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
