import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Maximize2,
  RefreshCw,
  X,
} from 'lucide-react';
import { Container, CtaBanner, IndustrialImage } from '../components/common';
import {
  PublicButton,
  PublicPageHero,
  PublicSectionHeading,
  Reveal,
} from '../components/public';
import usePublicResource from '../hooks/usePublicResource';
import { fetchPublicGallery } from '../services/publicApi';

function GallerySkeleton() {
  return (
    <div className="mt-10" aria-busy="true">
      <div className="flex flex-wrap gap-2.5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="ace-pub-skeleton h-11 w-32" />
        ))}
      </div>
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="border border-[#1e2023]/10 bg-white">
            <div className="ace-pub-skeleton aspect-[4/3] w-full" />
            <div className="space-y-3 p-5">
              <div className="ace-pub-skeleton h-5 w-3/4" />
              <div className="ace-pub-skeleton h-4 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function GalleryStateCard({ title, message, onRetry }) {
  return (
    <div className="mt-10 border border-[#1e2023]/10 bg-white p-8 text-center sm:p-14">
      <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#fd5f04]/25 bg-[#fff3ed] text-[#fd5f04]">
        <ImageIcon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="mt-6 text-xl font-bold text-[#1e2023] sm:text-2xl">{title}</h2>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#555555]">
        {message}
      </p>
      <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
        {onRetry && (
          <PublicButton
            variant="primary"
            icon={RefreshCw}
            iconPosition="left"
            onClick={onRetry}
          >
            Try Again
          </PublicButton>
        )}
        <PublicButton to="/contact" variant="outline" icon={ChevronRight}>
          Contact Us
        </PublicButton>
      </div>
    </div>
  );
}

export function Gallery() {
  const { data, loading, error, reload } = usePublicResource(fetchPublicGallery);
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedIndex, setSelectedIndex] = useState(null);
  const dialogRef = useRef(null);

  const galleryItems = useMemo(
    () => (Array.isArray(data?.items) ? data.items : []),
    [data]
  );
  const categories = useMemo(
    () => (Array.isArray(data?.categories) ? data.categories : []),
    [data]
  );

  const tiles = useMemo(() => {
    const list = [];
    galleryItems.forEach((item, itemIndex) => {
      const images = Array.isArray(item.images)
        ? item.images.filter((image) => image && image.url)
        : [];
      const baseTitle = item.title || 'Gallery Image';
      const baseAlt = item.alt || baseTitle;
      const category = typeof item.category === 'string' ? item.category.trim() : '';
      const description = item.description || '';

      if (images.length === 0) {
        list.push({
          key: `${item._id || itemIndex}-placeholder`,
          url: '',
          alt: baseAlt,
          title: baseTitle,
          description,
          category,
        });
        return;
      }

      images.forEach((image, imageIndex) => {
        list.push({
          key: `${item._id || itemIndex}-${imageIndex}`,
          url: image.url,
          alt:
            images.length > 1
              ? `${baseAlt} — Image ${imageIndex + 1}`
              : baseAlt,
          title: baseTitle,
          description,
          category,
        });
      });
    });
    return list;
  }, [galleryItems]);

  useEffect(() => {
    if (
      activeCategory !== 'all' &&
      !loading &&
      data &&
      !categories.includes(activeCategory)
    ) {
      setActiveCategory('all');
    }
  }, [activeCategory, categories, data, loading]);

  const filteredTiles = useMemo(
    () =>
      activeCategory === 'all'
        ? tiles
        : tiles.filter((tile) => tile.category === activeCategory),
    [activeCategory, tiles]
  );

  const categoryCounts = useMemo(() => {
    const map = new Map();
    tiles.forEach((tile) => {
      if (tile.category) {
        map.set(tile.category, (map.get(tile.category) || 0) + 1);
      }
    });
    return map;
  }, [tiles]);

  const selectedTile =
    selectedIndex !== null ? filteredTiles[selectedIndex] || null : null;

  const closeModal = useCallback(() => setSelectedIndex(null), []);

  const showPrev = useCallback(() => {
    if (filteredTiles.length <= 1) return;
    setSelectedIndex((prev) =>
      prev === null
        ? null
        : (prev - 1 + filteredTiles.length) % filteredTiles.length
    );
  }, [filteredTiles.length]);

  const showNext = useCallback(() => {
    if (filteredTiles.length <= 1) return;
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % filteredTiles.length
    );
  }, [filteredTiles.length]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedTile && !dialog.open) {
      dialog.showModal();
    } else if (!selectedTile && dialog.open) {
      dialog.close();
    }
  }, [selectedTile]);

  useEffect(() => {
    if (!selectedTile) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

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
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedTile, showPrev, showNext]);

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) {
      closeModal();
    }
  };

  const handleCancel = (event) => {
    event.preventDefault();
    closeModal();
  };

  const handleDialogClose = () => {
    if (selectedIndex !== null) setSelectedIndex(null);
  };

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    setSelectedIndex(null);
  };

  return (
    <div className="ace-pub">
      <PublicPageHero
        eyebrow="Equipment & Systems Showcase"
        title="Industrial Automation Gallery"
        subtitle="Explore CNC controllers, drives, motors, automation spares, and industrial interlock systems supplied and integrated by ACE ASSOCIATES."
        breadcrumbLabel="Gallery"
      />

      <section className="relative overflow-hidden bg-[#fffaf5] py-20 sm:py-24">
        <div
          className="pointer-events-none absolute -left-40 top-24 h-96 w-96 rounded-full bg-[#fd5f04]/5 blur-3xl"
          aria-hidden="true"
        />
        <Container className="relative">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <PublicSectionHeading
              eyebrow="Categories"
              title="Equipment & Automation Showcase"
              subtitle="Click any photograph to view it in full detail."
            />
            <div className="flex shrink-0 items-center gap-4 border-l-4 border-[#fd5f04] pl-5">
              <ImageIcon
                className="h-7 w-7 shrink-0 text-[#fd5f04]"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1">
                <span className="ace-pub-display text-3xl font-bold leading-none text-[#1e2023]">
                  {loading ? '—' : String(filteredTiles.length).padStart(2, '0')}
                </span>
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#555555]">
                  {activeCategory === 'all' ? 'Gallery Images' : 'In Category'}
                </span>
              </div>
            </div>
          </div>

          {loading ? (
            <GallerySkeleton />
          ) : error ? (
            <GalleryStateCard
              title="Unable to load the gallery"
              message={
                error ||
                'Our gallery could not be loaded right now. Please try again in a moment.'
              }
              onRetry={reload}
            />
          ) : tiles.length === 0 ? (
            <GalleryStateCard
              title="No gallery images available yet"
              message="Our equipment showcase is being updated. Please check back soon or contact us for more information."
              onRetry={reload}
            />
          ) : (
            <>
              <div
                role="group"
                aria-label="Filter gallery by category"
                className="mt-10 flex flex-wrap gap-2.5"
              >
                <button
                  type="button"
                  aria-pressed={activeCategory === 'all'}
                  onClick={() => handleCategoryChange('all')}
                  className="ace-pub-filter"
                >
                  All Images
                  <span className="ace-pub-filter__count">{tiles.length}</span>
                </button>
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={activeCategory === category}
                    onClick={() => handleCategoryChange(category)}
                    className="ace-pub-filter"
                  >
                    {category}
                    <span className="ace-pub-filter__count">
                      {categoryCounts.get(category) || 0}
                    </span>
                  </button>
                ))}
              </div>

              {filteredTiles.length === 0 ? (
                <div className="mt-8 border border-[#1e2023]/10 bg-white p-8 text-center sm:p-12">
                  <ImageIcon
                    className="mx-auto h-10 w-10 text-[#1e2023]/25"
                    aria-hidden="true"
                  />
                  <h2 className="mt-4 text-lg font-bold text-[#1e2023]">
                    No images in this category yet
                  </h2>
                  <p className="mt-2 text-sm text-[#555555]">
                    Explore the full collection of equipment and automation systems.
                  </p>
                  <div className="mt-6">
                    <PublicButton
                      variant="dark"
                      icon={ChevronRight}
                      onClick={() => handleCategoryChange('all')}
                    >
                      Show All Images
                    </PublicButton>
                  </div>
                </div>
              ) : (
                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredTiles.map((tile, index) => (
                    <Reveal key={tile.key} delay={(index % 3) * 90}>
                      <article className="ace-pub-gallery-card group h-full">
                        <button
                          type="button"
                          onClick={() => setSelectedIndex(index)}
                          aria-label={`View ${tile.title} in full size`}
                          className="block h-full w-full cursor-pointer text-left"
                        >
                          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f1f3f5]">
                            <IndustrialImage
                              src={tile.url || null}
                              alt={tile.alt}
                              loading={index < 3 ? 'eager' : 'lazy'}
                              className="h-full w-full object-cover"
                            />
                            <div
                              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a1119]/50 via-transparent to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100"
                              aria-hidden="true"
                            />
                            {tile.category && (
                              <span className="absolute left-4 top-4 z-10 bg-[#fd5f04] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                                {tile.category}
                              </span>
                            )}
                            <span
                              className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center border border-white/25 bg-[#0a1119]/75 text-white opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                              aria-hidden="true"
                            >
                              <Maximize2 className="h-4 w-4" />
                            </span>
                          </div>
                          <div className="p-5 sm:p-6">
                            <h2 className="text-lg font-bold leading-snug text-[#1e2023] transition-colors duration-300 group-hover:text-[#fd5f04]">
                              {tile.title}
                            </h2>
                            {tile.description && (
                              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#555555]">
                                {tile.description}
                              </p>
                            )}
                            <span className="mt-4 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#fd5f04]">
                              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                              View Full Size
                            </span>
                          </div>
                        </button>
                      </article>
                    </Reveal>
                  ))}
                </div>
              )}
            </>
          )}
        </Container>
      </section>

      <dialog
        ref={dialogRef}
        aria-labelledby="lightbox-title"
        onClick={handleBackdropClick}
        onCancel={handleCancel}
        onClose={handleDialogClose}
        className="ace-pub-lightbox"
      >
        {selectedTile && (
          <div className="flex max-h-[94dvh] flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                {selectedTile.category && (
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff792d]">
                    {selectedTile.category}
                  </p>
                )}
                <h2
                  id="lightbox-title"
                  className="mt-1 truncate text-base font-bold text-white sm:text-lg"
                >
                  {selectedTile.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close image lightbox"
                autoFocus
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-[#fd5f04] hover:bg-[#fd5f04] hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[#05080c] p-3 sm:p-5">
              {selectedTile.url ? (
                <img
                  key={selectedTile.key}
                  src={selectedTile.url}
                  alt={selectedTile.alt}
                  loading="eager"
                  className="ace-pub-lightbox__img max-h-[68dvh] w-full object-contain"
                />
              ) : (
                <IndustrialImage
                  key={selectedTile.key}
                  src={null}
                  alt={selectedTile.alt}
                  loading="eager"
                  className="ace-pub-lightbox__img h-[50dvh] w-full object-contain"
                />
              )}

              {filteredTiles.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label="Previous image"
                    className="ace-pub-lightbox__nav absolute left-3 top-1/2 z-10 -translate-y-1/2 sm:left-5"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next image"
                    className="ace-pub-lightbox__nav absolute right-3 top-1/2 z-10 -translate-y-1/2 sm:right-5"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 px-5 py-3.5 sm:px-6">
              <p className="max-w-3xl text-xs leading-relaxed text-white/65 sm:text-sm">
                {selectedTile.description}
              </p>
              <span className="shrink-0 text-xs font-bold tracking-[0.12em] text-white/75">
                {selectedIndex + 1} / {filteredTiles.length}
              </span>
            </div>
          </div>
        )}
      </dialog>

      <CtaBanner variant="light" headingColor="#FFFFFF" />
    </div>
  );
}

export default Gallery;
