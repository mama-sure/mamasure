
import {
  useCallback,
  useSyncExternalStore,
  type RefObject,
} from "react";

/* ---------- shared types / helpers ---------- */

export type Setter = (
  value: number,
  duration?: number,
  ease?: string,
) => unknown;

export type AnimatableMap = Record<string, Setter>;

export const clamp = (n: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, n));

export const qsa = (root: ParentNode, selector: string): HTMLElement[] =>
  Array.from(root.querySelectorAll<HTMLElement>(selector));

/* ---------- prefers-reduced-motion (live, hydration-safe) ---------- */

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function getReducedSnapshot(): boolean {
  if (typeof window === "undefined") return false;

  return window.matchMedia(REDUCED_QUERY).matches;
}

function getReducedServerSnapshot(): boolean {
  return false;
}

function subscribeReduced(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const mediaQuery = window.matchMedia(REDUCED_QUERY);

  mediaQuery.addEventListener("change", callback);

  return () => {
    mediaQuery.removeEventListener("change", callback);
  };
}

/** Live `window.matchMedia("(prefers-reduced-motion: reduce)")` - hydration safe. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduced,
    getReducedSnapshot,
    getReducedServerSnapshot,
  );
}

/* ---------- IntersectionObserver, fire-once ---------- */

type InViewStore = {
  seen: boolean;
  listeners: Set<() => void>;
  observer: IntersectionObserver | null;
  timer: ReturnType<typeof setTimeout> | null;
};

const inViewStores = new WeakMap<Element, Map<number, InViewStore>>();

function getInViewStore(
  element: Element,
  threshold: number,
): InViewStore {
  let thresholdStores = inViewStores.get(element);

  if (!thresholdStores) {
    thresholdStores = new Map<number, InViewStore>();
    inViewStores.set(element, thresholdStores);
  }

  let store = thresholdStores.get(threshold);

  if (!store) {
    store = {
      seen: false,
      listeners: new Set(),
      observer: null,
      timer: null,
    };

    thresholdStores.set(threshold, store);
  }

  return store;
}

function notifyListeners(store: InViewStore): void {
  store.listeners.forEach((listener) => listener());
}

function markAsSeen(store: InViewStore): void {
  if (store.seen) return;

  store.seen = true;

  if (store.timer !== null) {
    clearTimeout(store.timer);
    store.timer = null;
  }

  store.observer?.disconnect();
  store.observer = null;

  notifyListeners(store);
}

function getInViewServerSnapshot(): boolean {
  return false;
}

/**
 * Becomes true the first time the referenced element reaches the
 * requested visibility threshold.
 *
 * The result remains true after the element leaves the viewport.
 */
export function useInViewOnce<T extends Element>(
  ref: RefObject<T | null>,
  threshold = 0.3,
): boolean {
  const subscribe = useCallback(
    (callback: () => void) => {
      const element = ref.current;

      if (!element) return () => {};

      const store = getInViewStore(element, threshold);

      store.listeners.add(callback);

      if (!store.seen && !store.observer && store.timer === null) {
        if (typeof IntersectionObserver === "undefined") {
          store.timer = setTimeout(() => {
            markAsSeen(store);
          }, 0);
        } else {
          store.observer = new IntersectionObserver(
            ([entry]) => {
              if (entry?.isIntersecting) {
                markAsSeen(store);
              }
            },
            { threshold },
          );

          store.observer.observe(element);
        }
      }

      return () => {
        store.listeners.delete(callback);

        if (store.listeners.size === 0 && !store.seen) {
          store.observer?.disconnect();
          store.observer = null;

          if (store.timer !== null) {
            clearTimeout(store.timer);
            store.timer = null;
          }

          const thresholdStores = inViewStores.get(element);

          thresholdStores?.delete(threshold);

          if (thresholdStores?.size === 0) {
            inViewStores.delete(element);
          }
        }
      };
    },
    [ref, threshold],
  );

  const getSnapshot = useCallback(() => {
    const element = ref.current;

    if (!element) return false;

    return getInViewStore(element, threshold).seen;
  }, [ref, threshold]);

  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    getInViewServerSnapshot,
  );
}