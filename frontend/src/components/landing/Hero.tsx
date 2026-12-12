import { ExternalLink } from 'lucide-react';
import { LinkButton } from '@/components/LinkButton';
import {
  SpatialBlock,
  SpatialCanvas,
  SpatialConnection,
} from '@/components/spatial/SpatialCanvas';

type HeroProps = {
  status: string;
  title: string;
  description: string;
  cta: { label: string; href: string };
};

export function Hero({ status, title, description, cta }: HeroProps) {
  return (
    <section
      aria-labelledby="home-title"
      className="relative px-6 py-12 sm:py-16 lg:py-20"
    >
      <SpatialCanvas
        movementBoundary="parent"
        className="mx-auto grid min-h-[34rem] w-full max-w-6xl content-center items-center gap-8 lg:grid-cols-[minmax(0,48rem)_minmax(3rem,1fr)_auto] lg:gap-0"
      >
        <SpatialConnection from="hero-introduction" to="hero-cta" />

        <SpatialBlock
          blockId="hero-introduction"
          className="w-full lg:col-start-1"
        >
          <div className="rounded-control bg-surface p-6 shadow-block sm:p-8 lg:p-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-surface-muted px-3 py-1.5 text-xs font-semibold text-content-secondary">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-accent"
              />
              <span>{status}</span>
            </div>

            <h1
              id="home-title"
              className="mt-6 max-w-2xl text-4xl font-bold leading-tight text-content sm:text-5xl lg:text-6xl"
            >
              {title}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-content-secondary sm:text-lg sm:leading-8">
              {description}
            </p>
          </div>
        </SpatialBlock>

        <SpatialBlock
          blockId="hero-cta"
          className="w-fit max-w-full lg:col-start-3"
        >
          <LinkButton
            href={cta.href}
            icon={<ExternalLink />}
            showPort={false}
            target="_blank"
          >
            {cta.label}
          </LinkButton>
        </SpatialBlock>
      </SpatialCanvas>
    </section>
  );
}
