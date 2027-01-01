import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useState } from "react";

export type HeroSlide = {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  imagePosition?: string;
  alt: string;
  caption: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
};

type Props = {
  slides: HeroSlide[];
  carouselLabel: string;
  dotLabel: string;
};

export function HeroCarousel({ slides, carouselLabel, dotLabel }: Props) {
  const [reduceMotion, setReduceMotion] = useState(false);
  const [emblaRef, embla] = useEmblaCarousel({
    loop: true,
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

  useEffect(() => {
    if (!embla || reduceMotion || slides.length < 2) return;
    let timer = window.setInterval(() => embla.scrollNext(), 5500);
    const stop = () => window.clearInterval(timer);
    const start = () => {
      stop();
      timer = window.setInterval(() => embla.scrollNext(), 5500);
    };
    const onHide = () => (document.hidden ? stop() : start());
    embla.on("pointerDown", stop);
    embla.on("pointerUp", start);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      stop();
      embla.off("pointerDown", stop);
      embla.off("pointerUp", start);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [embla, reduceMotion, slides.length]);

  if (slides.length === 0) return null;

  return (
    <section aria-roledescription="carousel" aria-label={carouselLabel} className="flex w-full max-w-full flex-col overflow-hidden bg-white">
      <div className="w-full min-w-0 overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {slides.map((slide, slideIndex) => {
          const Title = slideIndex === index ? "h1" : "p";
          return (
            <div className="min-w-0 flex-[0_0_100%]" key={slide.title} role="group" aria-roledescription="slide" aria-label={`${slideIndex + 1} / ${slides.length}`} aria-hidden={slideIndex !== index}>
              <article className="grid grid-rows-[16rem_auto] lg:grid-cols-[1.15fr_0.85fr] lg:grid-rows-1 lg:items-center xl:min-h-[460px]">
                <div className="order-2 flex lg:order-1">
                  <div className="hero-copy w-full max-w-[760px] py-4 lg:py-12">
                    <p className="eyebrow">{slide.eyebrow}</p>
                    <Title className="hero-heading mt-2 max-w-none text-brand-ink lg:mt-4 lg:max-w-[16ch]">{slide.title}</Title>
                    <p className="mt-2 max-w-md text-base text-brand-body lg:mt-5 lg:text-lg">{slide.description}</p>
                    <div className="mt-3 flex flex-wrap gap-2 lg:mt-8 lg:gap-3">
                      <a className="btn btn-primary" href={slide.primaryHref} tabIndex={slideIndex === index ? 0 : -1}>
                        {slide.primaryLabel}
                      </a>
                      <a className="btn btn-outline" href={slide.secondaryHref} tabIndex={slideIndex === index ? 0 : -1}>
                        {slide.secondaryLabel}
                      </a>
                    </div>
                  </div>
                </div>
                <figure className="relative order-1 h-64 overflow-hidden bg-brand-surface sm:h-72 lg:order-2 lg:h-[400px] xl:h-[440px]">
                  <img
                    src={slide.image}
                    alt={slide.alt}
                    width={960}
                    height={820}
                    style={slide.imagePosition ? { objectPosition: slide.imagePosition } : undefined}
                    className="absolute inset-0 h-full w-full object-cover"
                    loading="eager"
                    decoding={slideIndex === 0 ? "sync" : "async"}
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
        <div className="hero-copy flex shrink-0 items-center gap-2 py-2 xl:pb-8">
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
