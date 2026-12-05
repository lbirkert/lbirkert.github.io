export function reveal(node: HTMLElement) {
  const items = Array.from(node.querySelectorAll("[data-reveal]")) as HTMLElement[];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduced) {
    items.forEach((item) => item.classList.add("revealed"));
    return {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("revealed");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0 }
  );

  items.forEach((item) => observer.observe(item));

  return {
    destroy() {
      observer.disconnect();
    }
  };
}
