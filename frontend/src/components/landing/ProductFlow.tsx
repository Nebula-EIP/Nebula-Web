import { Braces, Cable, Puzzle } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  SpatialBlock,
  SpatialCanvas,
  SpatialConnection,
} from '@/components/spatial/SpatialCanvas';

type ProductStep = {
  number: string;
  title: string;
  description: string;
};

type ProductFlowProps = {
  steps: readonly [ProductStep, ProductStep, ProductStep];
};

const stepIcons: readonly ReactNode[] = [
  <Cable key="design" />,
  <Braces key="generate" />,
  <Puzzle key="extend" />,
];

const stepColumnClasses = [
  'lg:col-start-1',
  'lg:col-start-3',
  'lg:col-start-5',
] as const;

export function ProductFlow({ steps }: ProductFlowProps) {
  return (
    <section aria-labelledby="experience-title" className="px-6 py-12 sm:py-16">
      <h2 id="experience-title" className="sr-only">
        How Nebula works
      </h2>

      <SpatialCanvas
        movementBoundary="parent"
        className="mx-auto grid min-h-[24rem] w-full max-w-6xl content-center gap-6 lg:grid-cols-[minmax(0,1fr)_6rem_minmax(0,1fr)_6rem_minmax(0,1fr)] lg:gap-0"
      >
        <SpatialConnection from="product-step-0" to="product-step-1" />
        <SpatialConnection from="product-step-1" to="product-step-2" />

        {steps.map((step, index) => (
          <SpatialBlock
            key={step.number}
            blockId={`product-step-${index}`}
            className={`h-full w-full ${stepColumnClasses[index] ?? ''}`}
          >
            <article className="flex h-full min-h-64 flex-col rounded-control bg-surface p-6 shadow-block">
              <div className="flex items-start justify-between gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-12 items-center justify-center rounded-control bg-accent text-content [&>svg]:size-6"
                >
                  {stepIcons[index]}
                </span>
                <span className="text-sm font-semibold text-content-muted">
                  {step.number}
                </span>
              </div>
              <h3 className="mt-8 text-xl font-semibold text-content">
                {step.title}
              </h3>
              <p className="mt-3 leading-7 text-content-secondary">
                {step.description}
              </p>
            </article>
          </SpatialBlock>
        ))}
      </SpatialCanvas>
    </section>
  );
}
