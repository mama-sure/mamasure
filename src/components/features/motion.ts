
import {
  useCallback,
  useEffect,
  useSyncExternalStore,
  type RefObject,
} from "react";
import { createScope, createTimeline, stagger } from "animejs";

/* ---------- shared helpers ---------- */

export const qsa = (root: ParentNode, selector: string): HTMLElement[] =>
  Array.from(root.querySelectorAll<HTMLElement>(selector));

/** Hidden until revealed; `motion-reduce` keeps it visible without JS. */
export const REVEAL = "opacity-0 will-change-transform motion-reduce:opacity-100";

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

function notifyInViewListeners(store: InViewStore): void {
  store.listeners.forEach((listener) => listener());
}

function markInView(store: InViewStore): void {
  if (store.seen) return;

  store.seen = true;

  if (store.timer !== null) {
    clearTimeout(store.timer);
    store.timer = null;
  }

  store.observer?.disconnect();
  store.observer = null;

  notifyInViewListeners(store);
}

function getInViewServerSnapshot(): boolean {
  return false;
}

/**
 * Returns true once the referenced element enters the viewport.
 *
 * Uses an external store instead of React state updates inside effects.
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
            markInView(store);
          }, 0);
        } else {
          store.observer = new IntersectionObserver(
            ([entry]) => {
              if (entry?.isIntersecting) {
                markInView(store);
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

/* ---------- staggered slide-up for every [data-reveal] in `ref` ---------- */

export function useStaggerReveal(
  ref: RefObject<HTMLElement | null>,
  reduced: boolean,
  { threshold = 0.2, offset = 30, gap = 100 } = {},
): void {
  useEffect(() => {
    const root = ref.current;

    if (!root) return;

    const items = qsa(root, "[data-reveal]");

    if (reduced) {
      items.forEach((element) => {
        element.style.opacity = "1";
        element.style.transform = "none";
      });

      return () => {
        items.forEach((element) => {
          element.style.opacity = "";
          element.style.transform = "";
        });
      };
    }

    if (typeof IntersectionObserver === "undefined") {
      items.forEach((element) => {
        element.style.opacity = "1";
        element.style.transform = "none";
        element.style.willChange = "auto";
      });

      return;
    }

    const scope = createScope({ root });
    let played = false;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || played) return;

        played = true;
        observer.disconnect();

        scope.add(() => {
          const timeline = createTimeline({
            defaults: { ease: "outCubic" },
            onComplete: () => {
              items.forEach((element) => {
                element.style.willChange = "auto";
              });
            },
          });

          timeline.add(
            items,
            {
              opacity: [0, 1],
              translateY: [offset, 0],
              duration: 800,
              delay: stagger(gap),
            },
            0,
          );
        });
      },
      { threshold },
    );

    observer.observe(root);

    return () => {
      observer.disconnect();
      scope.revert();
    };
  }, [ref, reduced, threshold, offset, gap]);
}
