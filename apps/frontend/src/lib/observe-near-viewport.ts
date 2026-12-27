export function observeNearViewport(
  element: Element,
  onEnter: () => void,
): () => void {
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    onEnter();
  };

  if (typeof IntersectionObserver === "undefined") {
    start();
    return () => undefined;
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) {
        observer.disconnect();
        start();
      }
    },
    { rootMargin: "200px" },
  );
  observer.observe(element);
  return () => observer.disconnect();
}
