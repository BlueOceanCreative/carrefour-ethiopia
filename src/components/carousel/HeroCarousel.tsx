import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

export type HeroSlide = {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  caption: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
};

type Props = {
  slides: HeroSlide[];
  previousLabel: string;
  nextLabel: string;
  carouselLabel: string;
  dotLabel: string;
};

export function HeroCarousel({
  slides,
  previousLabel,
  nextLabel,
  carouselLabel,
  dotLabel,
}: Props) {
  const [reduceMotion, setReduceMotion] = useState(false);
  const [emblaRef, embla] = useEmblaCarousel({
    loop: false,
    duration: reduceMotion ? 0 : 25,
    watchDrag: true,
  });
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduceMotion(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => setIndex(embla.selectedScrollSnap());
    embla.on("select", onSelect);
    onSelect();
    return () => {
      embla.off("select", onSelect);
    };
  }, [embla]);

  if (slides.length === 0) return null;

  return (
    <section aria-roledescription="carousel" aria-label={carouselLabel} className="bg-white">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {slides.map((slide, slideIndex) => {
          const Title = slideIndex === index ? "h1" : "p";
          return (
            <div className="min-w-0 flex-[0_0_100%]" key={slide.title} role="group" aria-roledescription="slide" aria-label={`${slideIndex + 1} / ${slides.length}`} aria-hidden={slideIndex !== index}>
              <article className="grid lg:min-h-[640px] lg:grid-cols-2">
                <div className="order-2 flex items-center lg:order-1">
                  <div className="hero-copy w-full max-w-[760px] pb-6 pt-10 lg:py-20">
                    <p className="eyebrow">{slide.eyebrow}</p>
                    <Title className="hero-heading mt-4 max-w-[16ch] text-brand-ink">{slide.title}</Title>
                    <p className="mt-5 max-w-md text-lg text-brand-body">{slide.description}</p>
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                      <a className="btn btn-primary" href={slide.primaryHref} tabIndex={slideIndex === index ? 0 : -1}>
                        {slide.primaryLabel}
                      </a>
                      <a className="btn btn-outline" href={slide.secondaryHref} tabIndex={slideIndex === index ? 0 : -1}>
                        {slide.secondaryLabel}
                      </a>
                    </div>
                  </div>
                </div>
                <figure className="relative order-1 min-h-[320px] sm:min-h-[420px] lg:order-2">
                  <img
                    src={slide.image}
                    alt={slide.alt}
                    width={1600}
                    height={1066}
                    className="absolute inset-0 h-full w-full object-cover"
                    loading={slideIndex === 0 ? "eager" : "lazy"}
                    fetchPriority={slideIndex === 0 ? "high" : "auto"}
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-5 py-4 text-sm text-white">
                    {slide.caption}
                  </figcaption>
                </figure>
              </article>
            </div>
          );
        })}
        </div>
      </div>
      {slides.length > 1 ? (
        <div className="hero-copy flex items-center gap-3 pb-8">
          <button type="button" className="inline-flex size-11 items-center justify-center rounded-[10px] border border-brand-blue text-brand-blue" onClick={() => embla?.scrollPrev()} aria-label={previousLabel}>
            <ChevronLeft aria-hidden="true" size={20} />
          </button>
          <button type="button" className="inline-flex size-11 items-center justify-center rounded-[10px] border border-brand-blue text-brand-blue" onClick={() => embla?.scrollNext()} aria-label={nextLabel}>
            <ChevronRight aria-hidden="true" size={20} />
          </button>
          <div className="flex gap-2" role="tablist">
            {slides.map((dot, dotIndex) => (
              <button
                key={dot.title}
                type="button"
                role="tab"
                aria-selected={dotIndex === index}
                aria-label={`${dotLabel} ${dotIndex + 1}`}
                className={`h-2.5 rounded-full ${dotIndex === index ? "w-8 bg-brand-blue" : "w-2.5 bg-brand-border"}`}
                onClick={() => embla?.scrollTo(dotIndex)}
              />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
