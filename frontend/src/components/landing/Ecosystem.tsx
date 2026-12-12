import { MessagesSquare, Store } from 'lucide-react';
import {
  SpatialBlock,
  SpatialCanvas,
  SpatialConnection,
} from '@/components/spatial/SpatialCanvas';

type EcosystemItem = {
  title: string;
  description: string;
};

type EcosystemProps = {
  eyebrow: string;
  title: string;
  description: string;
  platformTitle: string;
  items: readonly [EcosystemItem, EcosystemItem];
  status: string;
};

const itemIcons = [<Store key="marketplace" />, <MessagesSquare key="forum" />];

export function Ecosystem({
  eyebrow,
  title,
  description,
  platformTitle,
  items,
  status,
}: EcosystemProps) {
  return (
    <section aria-labelledby="ecosystem-title" className="px-6 py-16 sm:py-20">
      <SpatialCanvas
        movementBoundary="parent"
        className="mx-auto grid min-h-[28rem] w-full max-w-6xl content-center items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_6rem_minmax(0,1.1fr)] lg:gap-0"
      >
        <SpatialConnection
          from="ecosystem-introduction"
          to="ecosystem-preview"
        />

        <SpatialBlock blockId="ecosystem-introduction" className="w-full">
          <div className="rounded-control bg-surface p-6 shadow-block sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-wide text-content-muted">
              {eyebrow}
            </p>
            <h2
              id="ecosystem-title"
              className="mt-3 text-2xl font-semibold leading-tight text-content sm:text-3xl"
            >
              {title}
            </h2>
            <p className="mt-4 leading-7 text-content-secondary">
              {description}
            </p>
          </div>
        </SpatialBlock>

        <SpatialBlock
          blockId="ecosystem-preview"
          className="w-full lg:col-start-3"
        >
          <div className="rounded-control bg-surface p-4 shadow-block sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-semibold text-content">{platformTitle}</h3>
              <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-content-secondary">
                {status}
              </span>
            </div>

            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {items.map((item, index) => (
                <li
                  key={item.title}
                  className="rounded-control bg-surface-raised p-5"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-10 items-center justify-center rounded-control bg-accent text-content [&>svg]:size-5"
                  >
                    {itemIcons[index]}
                  </span>
                  <h4 className="mt-5 font-semibold text-content">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-sm leading-6 text-content-secondary">
                    {item.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </SpatialBlock>
      </SpatialCanvas>
    </section>
  );
}
