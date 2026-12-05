type RevealParams = {
  command: string;
};

export function typeReveal(node: HTMLElement, params: RevealParams) {
  const command = node.querySelector("[data-command-text]") as HTMLElement | null;
  const cursor = node.querySelector("[data-command-cursor]") as HTMLElement | null;
  const items = Array.from(node.querySelectorAll("[data-reveal]")) as HTMLElement[];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let timers: ReturnType<typeof setTimeout>[] = [];

  const showCommand = () => {
    if (command) command.textContent = params.command;
    if (cursor) cursor.style.opacity = "0";
  };

  const revealItems = () => {
    const sectionRect = node.getBoundingClientRect();
    const center = sectionRect.top + sectionRect.height / 2;

    items.forEach((item) => {
      const rect = item.getBoundingClientRect();
      const distance = Math.abs(rect.top + rect.height / 2 - center);
      const delay = Math.min(700, distance * 0.35);

      item.style.transition = `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`;
      item.style.opacity = "1";
      item.style.transform = "none";
    });
  };

  const prepare = () => {
    items.forEach((item) => {
      item.style.opacity = "0";
      item.style.transform = "translateY(14px)";
    });
  };

  if (reduced) {
    showCommand();
    return {};
  }

  prepare();

  let played = false;

  const play = () => {
    if (played) return;
    played = true;

    let index = 0;
    const type = () => {
      if (command) command.textContent = params.command.slice(0, index);
      index += 1;

      if (index <= params.command.length) {
        timers.push(setTimeout(type, 35 + Math.random() * 60));
      } else {
        timers.push(setTimeout(() => {
          if (cursor) cursor.style.opacity = "0";
          revealItems();
        }, 220));
      }
    };

    type();
  };

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        play();
        observer.disconnect();
      }
    },
    { threshold: 0.75 }
  );

  observer.observe(node);

  return {
    update(next: RevealParams) {
      params = next;
    },
    destroy() {
      timers.forEach(clearTimeout);
      observer.disconnect();
    }
  };
}
