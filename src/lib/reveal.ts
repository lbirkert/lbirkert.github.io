export function reveal(node: HTMLElement) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const observed = new Set<Element>();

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

  const observeItems = () => {
    node.querySelectorAll("[data-reveal]").forEach((item) => {
      if (observed.has(item)) return;
      observed.add(item);

      if (reduced) {
        item.classList.add("revealed");
      } else {
        observer.observe(item);
      }
    });
  };

  const mutations = new MutationObserver(observeItems);
  mutations.observe(node, { childList: true, subtree: true });
  observeItems();

  return {
    destroy() {
      mutations.disconnect();
      observer.disconnect();
    }
  };
}
