<script lang="ts">
  import { onMount, tick } from "svelte";
  import ProjectGallery from "$lib/ProjectGallery.svelte";

  const word = "LUCAS BIRKERT";
  let typed = 0;
  let phase: "waiting" | "typing" | "back1" | "back2" | "selecting" = "waiting";
  let cursorX = 0;
  let selectionWidth = 0;
  let titleEl: HTMLHeadingElement;

  async function measure(index: number): Promise<number> {
    await tick();
    if (!titleEl) return 0;

    const node = Array.from(titleEl.childNodes).find(
      (child) => child.nodeType === 3
    ) as Text | undefined;
    if (!node) return 0;

    const range = document.createRange();
    const position = Math.min(index, node.textContent?.length ?? 0);
    range.setStart(node, position);
    range.collapse(true);

    const rect = range.getBoundingClientRect();
    return rect.left - titleEl.getBoundingClientRect().left;
  }

  onMount(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const sections = Array.from(
      document.querySelectorAll(".hero, #about, #projects, #contact")
    ) as HTMLElement[];
    const root = document.documentElement;

    root.style.setProperty("--footer-bg", "#ffff00");

    const updateNav = () => {
      const marker = 70;
      const current = sections.find((section) => {
        const rect = section.getBoundingClientRect();
        return rect.top <= marker && rect.bottom > marker;
      });
      const yellow = current?.matches(".hero, #contact") ?? false;
      root.style.setProperty("--nav-bg", yellow ? "#ffff00" : "#fff");
    };

    updateNav();
    window.addEventListener("scroll", updateNav, { passive: true });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      typed = word.length;
      phase = "selecting";
      measure(5).then((x) => (selectionWidth = x + 18));
    } else {
      measure(0).then((x) => (cursorX = x));

      const type = async () => {
        typed += 1;
        cursorX = await measure(typed);

        if (typed < word.length) {
          timers.push(setTimeout(type, 45 + Math.random() * 110));
        } else {
          timers.push(
            setTimeout(async () => {
              phase = "back1";
              cursorX = await measure(6);

              timers.push(
                setTimeout(async () => {
                  phase = "back2";
                  cursorX = await measure(0);
                  const endOfLucas = await measure(5);

                  timers.push(
                    setTimeout(() => {
                      phase = "selecting";
                      selectionWidth = endOfLucas + 18;
                    }, 420)
                  );
                }, 420)
              );
            }, 280)
          );
        }
      };

      timers.push(setTimeout(type, 550));
    }

    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("scroll", updateNav);
      root.style.removeProperty("--nav-bg");
      root.style.removeProperty("--footer-bg");
    };
  });
</script>

<svelte:head>
  <title>Lucas Birkert</title>
</svelte:head>

<main>
  <span id="top"></span>

  <header class="hero">
    <h1
      class="title"
      class:selecting={phase === "selecting"}
      bind:this={titleEl}
      aria-label="Lucas Birkert"
      style={`--selection-width: ${selectionWidth}px;`}
    >
      {word.slice(0, typed)}<span
        class="cursor"
        class:blink={phase === "waiting"}
        class:hidden={phase === "selecting"}
        style={`left: ${cursorX}px;`}
        aria-hidden="true"
      ></span><span class="selection" aria-hidden="true"></span>
    </h1>

    <div class="extras" class:visible={phase === "selecting"}>
      <p class="tagline">Design Good Software Solutions</p>
      <div class="socials">
        <a href="https://github.com/lbirkert">github</a>
        <a href="https://de.linkedin.com/in/lbirkert">linkedin</a>
        <a href="https://discord.gg/Cq2UpzeTnm">discord</a>
        <a href="mailto:lucasbirkert@gmail.com">email</a>
      </div>
    </div>
  </header>

  <div class="hero-curve" aria-hidden="true">
    <svg viewBox="0 0 900 80" preserveAspectRatio="none">
      <path d="M0 80 L0 38 C 180 4 360 72 540 38 S 780 4 900 30 L900 80 Z" />
    </svg>
  </div>

  <section id="about" class="about">
    <div class="big-head">
      <p class="command"><span>$</span> cat about.txt</p>
      <h2>about/</h2>
    </div>
    <div class="about-body">
      <img src="/profile.webp" alt="Lucas Birkert" />
      <p>
        Hi, I am Lucas and I love building stuff. My main focus is web
        development, but I keep drifting into embedded systems, robotics and low
        level code. I like projects that have to work outside a tutorial:
        sensors in a field, a game jam build, a small tool that fixes an
        annoyance. Most of what I make starts with a question and ends with
        something I can show.
      </p>
    </div>
  </section>

  <section id="projects" class="gallery">
    <ProjectGallery level={2} />
  </section>

  <div class="contact-curve" aria-hidden="true">
    <svg viewBox="0 0 900 80" preserveAspectRatio="none">
      <path d="M0 80 L0 34 C 180 72 360 4 540 34 S 780 72 900 42 L900 80 Z" />
    </svg>
  </div>

  <section id="contact" class="contact">
    <div class="big-head">
      <p class="command"><span>$</span> cat contact.txt</p>
      <h2>contact/</h2>
    </div>
    <p><a href="mailto:lucasbirkert@gmail.com">lucasbirkert@gmail.com</a></p>
    <p><a href="https://de.linkedin.com/in/lbirkert">linkedin.com/in/lbirkert</a></p>
    <p><a href="https://github.com/lbirkert">github.com/lbirkert</a></p>
  </section>
</main>

<style>
  main {
    width: min(900px, 92%);
    margin: 0 auto;
  }

  #top {
    display: block;
  }

  .hero {
    --content: min(900px, 92vw);
    position: relative;
    width: 100vw;
    margin-left: calc(50% - 50vw);
    min-height: clamp(280px, 36vw, 420px);
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    padding: clamp(60px, 10vw, 120px) calc((100vw - var(--content)) / 2)
      clamp(80px, 10vw, 130px);
    background: #ffff00;
  }

  .title {
    position: relative;
    display: block;
    width: 100%;
    margin: 0;
    color: var(--ink);
    font-family: var(--mono);
    font-size: clamp(52px, 10vw, 128px);
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.06em;
    white-space: nowrap;
  }

  .cursor {
    position: absolute;
    top: 0;
    width: 3px;
    height: 100%;
    background: var(--ink);
    transition: left 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.15s ease;
  }

  .cursor.blink {
    animation: blink 0.8s steps(1, end) infinite;
  }

  .cursor.hidden {
    opacity: 0;
  }

  .selection {
    position: absolute;
    left: 0;
    top: 0;
    width: 0;
    height: 100%;
    background: #ffff00;
    mix-blend-mode: difference;
    pointer-events: none;
    transition: width 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
  }

  .selecting .selection {
    width: var(--selection-width);
  }

  @keyframes blink {
    50% {
      opacity: 0;
    }
  }

  .extras {
    opacity: 0;
    transition: opacity 0.4s ease;
  }

  .extras.visible {
    opacity: 1;
  }

  .tagline {
    font-size: 14px;
    margin: 12px 0 18px;
  }

  .socials {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    font-size: 13px;
  }

  .hero-curve {
    position: relative;
    width: 100vw;
    height: 80px;
    margin-top: -80px;
    margin-left: calc(50% - 50vw);
    pointer-events: none;
  }

  .hero-curve svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  .hero-curve path {
    fill: var(--paper);
  }

  .contact-curve {
    position: relative;
    width: 100vw;
    height: 80px;
    margin-top: -80px;
    margin-left: calc(50% - 50vw);
    pointer-events: none;
  }

  .contact-curve svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  .contact-curve path {
    fill: #ffff00;
  }

  .about,
  .gallery,
  .contact {
    padding: 90px 0 110px;
  }

  .big-head {
    margin-bottom: 28px;
  }

  .command {
    font-size: 13px;
    font-weight: 700;
    margin-bottom: 10px;
  }

  .command span {
    margin-right: 6px;
  }

  .big-head h2 {
    font-size: clamp(44px, 9vw, 86px);
    letter-spacing: -0.06em;
  }

  .about-body {
    display: grid;
    grid-template-columns: 180px 1fr;
    gap: 28px;
    align-items: start;
  }

  .about-body img {
    width: 180px;
    height: 180px;
    object-fit: cover;
    border: var(--line) solid var(--ink);
  }

  .about-body p {
    font-size: 16px;
    line-height: 1.6;
  }

  .contact {
    position: relative;
    width: 100vw;
    margin-left: calc(50% - 50vw);
    padding-left: calc((100vw - min(900px, 92vw)) / 2);
    padding-right: calc((100vw - min(900px, 92vw)) / 2);
    background: #ffff00;
  }

  .contact p {
    font-size: 14px;
    margin-bottom: 6px;
  }

  @media (max-width: 640px) {
    .about-body {
      grid-template-columns: 1fr;
    }

    .about-body img {
      width: 140px;
      height: 140px;
    }
  }

  @media (prefers-reduced-motion) {
    .cursor,
    .selection,
    .extras {
      transition: none;
      animation: none;
    }
  }
</style>
