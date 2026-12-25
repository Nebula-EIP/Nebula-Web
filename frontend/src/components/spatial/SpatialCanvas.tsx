'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type {
  CSSProperties,
  HTMLAttributes,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from 'react';
import { useSpatialProvider } from './SpatialProvider';

const SNAP_SIZE = 16;
const BASE_Z_INDEX = 1;

type MovementBoundary = 'canvas' | 'parent';

type Position = {
  x: number;
  y: number;
};

type SpatialBlockState = {
  position: Position;
  zIndex: number;
};

type SpatialCanvasValue = {
  canvasRef: React.RefObject<HTMLDivElement | null>;
  enabled: boolean;
  movementBoundary: MovementBoundary;
  supported: boolean;
  revision: number;
  getBlockElement: (id: string) => HTMLDivElement | undefined;
  getBlockState: (id: string) => SpatialBlockState;
  registerBlock: (id: string, element: HTMLDivElement) => () => void;
  moveBlock: (id: string, position: Position) => void;
  bringBlockToFront: (id: string) => void;
};

const SpatialCanvasContext = createContext<SpatialCanvasValue | null>(null);

export type SpatialCanvasProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  /** Element that constrains dragging. `parent` uses the canvas's immediate parent. */
  movementBoundary?: MovementBoundary;
};

export function SpatialCanvas({
  children,
  className = '',
  movementBoundary = 'canvas',
  ...props
}: SpatialCanvasProps) {
  const id = useId();
  const { enabled, registerCanvas, resetVersion, supported } =
    useSpatialProvider();

  useEffect(() => registerCanvas(id), [id, registerCanvas]);

  return (
    <SpatialCanvasState
      key={`${resetVersion}-${supported}`}
      enabled={enabled}
      movementBoundary={movementBoundary}
      supported={supported}
      className={className}
      {...props}
    >
      {children}
    </SpatialCanvasState>
  );
}

type SpatialCanvasStateProps = SpatialCanvasProps & {
  enabled: boolean;
  supported: boolean;
};

function SpatialCanvasState({
  children,
  enabled,
  movementBoundary = 'canvas',
  supported,
  className = '',
  ...props
}: SpatialCanvasStateProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const elementsRef = useRef(new Map<string, HTMLDivElement>());
  const highestZIndexRef = useRef(BASE_Z_INDEX);
  const [blocks, setBlocks] = useState<Record<string, SpatialBlockState>>({});
  const [revision, setRevision] = useState(0);

  const registerBlock = useCallback(
    (blockId: string, element: HTMLDivElement) => {
      elementsRef.current.set(blockId, element);
      setBlocks((current) => {
        if (current[blockId]) return current;

        highestZIndexRef.current += 1;
        return {
          ...current,
          [blockId]: {
            position: { x: 0, y: 0 },
            zIndex: highestZIndexRef.current,
          },
        };
      });
      setRevision((current) => current + 1);

      return () => {
        elementsRef.current.delete(blockId);
        setBlocks((current) => {
          const next = { ...current };
          delete next[blockId];
          return next;
        });
        setRevision((current) => current + 1);
      };
    },
    [],
  );

  const getBlockElement = useCallback(
    (blockId: string) => elementsRef.current.get(blockId),
    [],
  );

  const getBlockState = useCallback(
    (blockId: string): SpatialBlockState =>
      blocks[blockId] ?? {
        position: { x: 0, y: 0 },
        zIndex: BASE_Z_INDEX,
      },
    [blocks],
  );

  const moveBlock = useCallback((blockId: string, position: Position) => {
    setBlocks((current) => {
      const block = current[blockId];
      if (!block) return current;

      return { ...current, [blockId]: { ...block, position } };
    });
    setRevision((current) => current + 1);
  }, []);

  const bringBlockToFront = useCallback((blockId: string) => {
    highestZIndexRef.current += 1;
    const zIndex = highestZIndexRef.current;

    setBlocks((current) => {
      const block = current[blockId];
      if (!block) return current;

      return { ...current, [blockId]: { ...block, zIndex } };
    });
  }, []);

  const value = useMemo<SpatialCanvasValue>(
    () => ({
      canvasRef,
      enabled,
      movementBoundary,
      supported,
      revision,
      getBlockElement,
      getBlockState,
      registerBlock,
      moveBlock,
      bringBlockToFront,
    }),
    [
      bringBlockToFront,
      enabled,
      getBlockElement,
      getBlockState,
      movementBoundary,
      moveBlock,
      registerBlock,
      revision,
      supported,
    ],
  );

  return (
    <SpatialCanvasContext.Provider value={value}>
      <div
        ref={canvasRef}
        className={`relative isolate ${className}`}
        {...props}
      >
        {children}
      </div>
    </SpatialCanvasContext.Provider>
  );
}

export type SpatialBlockProps = Omit<HTMLAttributes<HTMLDivElement>, 'id'> & {
  blockId: string;
  children: ReactNode;
  elevateOnDrag?: boolean;
};

type DragState = {
  pointerId: number;
  origin: Position;
  pointer: Position;
  bounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
};

export function SpatialBlock({
  blockId,
  children,
  elevateOnDrag = true,
  className = '',
  style,
  ...props
}: SpatialBlockProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const [dragging, setDragging] = useState(false);
  const {
    canvasRef,
    enabled,
    movementBoundary,
    supported,
    getBlockState,
    registerBlock,
    moveBlock,
    bringBlockToFront,
  } = useSpatialCanvas();
  const block = getBlockState(blockId);

  useLayoutEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    return registerBlock(blockId, element);
  }, [blockId, registerBlock]);

  function startDragging(event: ReactPointerEvent<HTMLDivElement>) {
    if (!enabled || !event.isPrimary || event.button !== 0) return;
    if (isInteractiveTarget(event.target)) return;

    const element = elementRef.current;
    const canvas = canvasRef.current;
    if (!element || !canvas) return;

    const elementRect = element.getBoundingClientRect();
    const boundaryElement =
      movementBoundary === 'parent' ? canvas.parentElement : canvas;
    const boundaryRect = (boundaryElement ?? canvas).getBoundingClientRect();
    const origin = getBlockState(blockId).position;

    dragRef.current = {
      pointerId: event.pointerId,
      origin,
      pointer: { x: event.clientX, y: event.clientY },
      bounds: {
        minX: origin.x + boundaryRect.left - elementRect.left,
        maxX: origin.x + boundaryRect.right - elementRect.right,
        minY: origin.y + boundaryRect.top - elementRect.top,
        maxY: origin.y + boundaryRect.bottom - elementRect.bottom,
      },
    };

    bringBlockToFront(blockId);
    element.setPointerCapture(event.pointerId);
    setDragging(true);
    event.preventDefault();
  }

  function moveDragging(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const x = snap(drag.origin.x + event.clientX - drag.pointer.x);
    const y = snap(drag.origin.y + event.clientY - drag.pointer.y);

    moveBlock(blockId, {
      x: clamp(x, drag.bounds.minX, drag.bounds.maxX),
      y: clamp(y, drag.bounds.minY, drag.bounds.maxY),
    });
  }

  function stopDragging(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    dragRef.current = null;
    setDragging(false);
  }

  const transform = supported
    ? `translate3d(${block.position.x}px, ${block.position.y}px, 0)${
        dragging ? ' scale(1.01)' : ''
      }`
    : undefined;
  const spatialStyle: CSSProperties = {
    ...style,
    transform,
    zIndex: block.zIndex,
  };

  return (
    <div
      ref={elementRef}
      {...props}
      onPointerDown={startDragging}
      onPointerMove={moveDragging}
      onPointerUp={stopDragging}
      onPointerCancel={stopDragging}
      onLostPointerCapture={stopDragging}
      className={`relative max-w-full ${
        enabled
          ? dragging
            ? `cursor-grabbing ${elevateOnDrag ? 'shadow-drag' : ''}`
            : 'cursor-grab transition-[transform,box-shadow] duration-150'
          : ''
      } ${className}`}
      style={spatialStyle}
    >
      {children}
    </div>
  );
}

export type SpatialConnectionProps = {
  from: string;
  to: string;
  status?: 'connected' | 'error';
  fromSide?: ConnectionSide;
  toSide?: ConnectionSide;
  className?: string;
};

type ConnectionSide = 'top' | 'right' | 'bottom' | 'left';

type ConnectionGeometry = {
  path: string;
  from: Position;
  to: Position;
};

export function SpatialConnection({
  from,
  to,
  status = 'connected',
  fromSide = 'right',
  toSide = 'left',
  className = '',
}: SpatialConnectionProps) {
  const { canvasRef, getBlockElement, revision, supported } =
    useSpatialCanvas();
  const [geometry, setGeometry] = useState<ConnectionGeometry | null>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const fromBlock = getBlockElement(from);
    const toBlock = getBlockElement(to);
    if (!canvas || !fromBlock || !toBlock) {
      setGeometry(null);
      return;
    }

    const observedCanvas: HTMLDivElement = canvas;
    const observedFrom = getConnectionAnchor(fromBlock, fromSide);
    const observedTo = getConnectionAnchor(toBlock, toSide);

    function measure() {
      const canvasRect = observedCanvas.getBoundingClientRect();
      const fromRect = observedFrom.getBoundingClientRect();
      const toRect = observedTo.getBoundingClientRect();
      const fromPoint = getConnectionPoint(fromRect, canvasRect, fromSide);
      const toPoint = getConnectionPoint(toRect, canvasRect, toSide);
      const path = createConnectionPath(fromPoint, toPoint, fromSide, toSide);

      setGeometry((current) => {
        if (
          current &&
          current.path === path &&
          current.from.x === fromPoint.x &&
          current.from.y === fromPoint.y &&
          current.to.x === toPoint.x &&
          current.to.y === toPoint.y
        ) {
          return current;
        }

        return {
          from: fromPoint,
          to: toPoint,
          path,
        };
      });
    }

    measure();
    const resizeObserver = new ResizeObserver(measure);
    const observedElements = new Set<Element>([
      observedCanvas,
      fromBlock,
      toBlock,
      observedFrom,
      observedTo,
      ...Array.from(observedCanvas.children),
    ]);

    for (const element of observedElements) {
      if (!element.hasAttribute('data-spatial-connection')) {
        resizeObserver.observe(element);
      }
    }

    const mutationObserver = new MutationObserver((records) => {
      const hasLayoutMutation = records.some(
        (record) =>
          !(
            record.target instanceof Element &&
            record.target.closest('[data-spatial-connection]')
          ),
      );

      if (hasLayoutMutation) {
        measure();
      }
    });
    mutationObserver.observe(observedCanvas, {
      childList: true,
      subtree: true,
    });

    window.addEventListener('resize', measure);

    return () => {
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [canvasRef, from, fromSide, getBlockElement, revision, to, toSide]);

  if (!supported || !geometry) return null;

  const colorClasses =
    status === 'error'
      ? 'fill-danger stroke-danger'
      : 'fill-accent stroke-accent';

  return (
    <svg
      aria-hidden="true"
      data-spatial-connection=""
      className={`pointer-events-none absolute inset-0 z-0 size-full overflow-visible ${colorClasses} ${className}`}
    >
      <path
        d={geometry.path}
        fill="none"
        strokeWidth="4"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx={geometry.from.x} cy={geometry.from.y} r="16" stroke="none" />
      <circle cx={geometry.to.x} cy={geometry.to.y} r="16" stroke="none" />
    </svg>
  );
}

function useSpatialCanvas(): SpatialCanvasValue {
  const value = useContext(SpatialCanvasContext);

  if (!value) {
    throw new Error('Spatial blocks must be inside SpatialCanvas.');
  }

  return value;
}

function isInteractiveTarget(target: EventTarget): boolean {
  if (!(target instanceof Element)) return false;

  if (
    target.closest(
      'a, button, input, label, select, textarea, summary, [contenteditable="true"], [data-no-drag]',
    )
  ) {
    return true;
  }

  if (target.closest('[data-spatial-drag-handle]')) return false;

  return Boolean(target.closest('h1, h2, h3, h4, h5, h6, p, span, img, svg'));
}

function snap(value: number): number {
  return Math.round(value / SNAP_SIZE) * SNAP_SIZE;
}

function clamp(value: number, minimum: number, maximum: number): number {
  if (minimum > maximum) return minimum;
  return Math.min(maximum, Math.max(minimum, value));
}

function getConnectionPoint(
  block: DOMRect,
  canvas: DOMRect,
  side: ConnectionSide,
): Position {
  const centerX = block.left - canvas.left + block.width / 2;
  const centerY = block.top - canvas.top + block.height / 2;

  switch (side) {
    case 'top':
      return { x: centerX, y: block.top - canvas.top };
    case 'right':
      return { x: block.right - canvas.left, y: centerY };
    case 'bottom':
      return { x: centerX, y: block.bottom - canvas.top };
    case 'left':
      return { x: block.left - canvas.left, y: centerY };
  }
}

function getConnectionAnchor(
  block: HTMLDivElement,
  side: ConnectionSide,
): HTMLElement {
  return (
    block.querySelector<HTMLElement>(`[data-spatial-anchor="${side}"]`) ?? block
  );
}

function createConnectionPath(
  from: Position,
  to: Position,
  fromSide: ConnectionSide,
  toSide: ConnectionSide,
): string {
  const horizontal =
    fromSide === 'left' ||
    fromSide === 'right' ||
    toSide === 'left' ||
    toSide === 'right';

  if (horizontal) {
    const distance = Math.max(48, Math.abs(to.x - from.x) * 0.45);
    const fromDirection = fromSide === 'left' ? -1 : 1;
    const toDirection = toSide === 'right' ? 1 : -1;
    return `M ${from.x} ${from.y} C ${from.x + distance * fromDirection} ${
      from.y
    }, ${to.x + distance * toDirection} ${to.y}, ${to.x} ${to.y}`;
  }

  const distance = Math.max(48, Math.abs(to.y - from.y) * 0.45);
  const fromDirection = fromSide === 'top' ? -1 : 1;
  const toDirection = toSide === 'bottom' ? 1 : -1;
  return `M ${from.x} ${from.y} C ${from.x} ${
    from.y + distance * fromDirection
  }, ${to.x} ${to.y + distance * toDirection}, ${to.x} ${to.y}`;
}
