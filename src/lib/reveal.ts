type RevealParams = {
  command: string;
};

export function typeReveal(node: HTMLElement, params: RevealParams) {
  const command = node.querySelector("[data-command-text]") as HTMLElement | null;
  const prompt = node.querySelector("[data-command-prompt]") as HTMLElement | null;
  const cursor = node.querySelector("[data-command-cursor]") as HTMLElement | null;
  const items = Array.from(node.querySelectorAll("[data-reveal]")) as HTMLElement[];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let timers: ReturnType<typeof setTimeout>[] = [];

  const ordered = [...items].sort((a, b) => {
    const aRect = a.getBoundingClientRect();
    const bRect = b.getBoundingClientRect();
    return aRect.top + aRect.height / 2 - (bRect.top + bRect.height / 2);
  });

  ordered.forEach((item, index) => {
    item.style.setProperty("--reveal-index", String(index));
  });

  const showCommand = () => {
    if (command) command.textContent = params.command;
    if (prompt) prompt.classList.add("visible");
    if (cursor) cursor.classList.remove("visible");
  };

  if (reduced) {
    showCommand();
    items.forEach((item) => item.classList.add("revealed"));
    return {};
  }

  const itemObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("revealed");
        itemObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.2 }
  );

  items.forEach((item) => itemObserver.observe(item));

  let played = false;

  const play = () => {
    if (played) return;
    played = true;
    if (prompt) prompt.classList.add("visible");
    if (cursor) cursor.classList.add("visible");

    let index = 0;
    const type = () => {
      if (command) command.textContent = params.command.slice(0, index);
      index += 1;

      if (index <= params.command.length) {
        timers.push(setTimeout(type, 20 + Math.random() * 35));
      } else {
        timers.push(setTimeout(() => {
          if (cursor) cursor.classList.remove("visible");
        }, 220));
      }
    };

    type();
  };

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry || !entry.isIntersecting || played) return;

      const viewportHeight = window.innerHeight;
      const visibleHeight = Math.min(entry.intersectionRect.height, viewportHeight);
      const ready =
        entry.intersectionRatio >= 0.75 ||
        visibleHeight >= viewportHeight * 0.75;

      if (ready) {
        play();
        sectionObserver.disconnect();
      }
    },
    { threshold: Array.from({ length: 101 }, (_, index) => index / 100) }
  );

  sectionObserver.observe(node);

  return {
    update(next: RevealParams) {
      params = next;
    },
    destroy() {
      timers.forEach(clearTimeout);
      itemObserver.disconnect();
      sectionObserver.disconnect();
    }
  };
}
