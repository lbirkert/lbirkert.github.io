<script lang="ts">
  import { onMount, tick } from "svelte";
  import ProjectGallery from "$lib/ProjectGallery.svelte";

  const word = "LUCAS BIRKERT";
  let typed = 0;
  let phase: "waiting" | "typing" | "moving" | "selecting" = "waiting";
  let cursorX = 0;
  let selectionWidth = 0;
  let titleEl: HTMLHeadingElement;

  async function measure(index: number) {
    await tick();
    if (!titleEl) return;

    const node = Array.from(titleEl.childNodes).find(
      (child) => child.nodeType === 3 && child.textContent?.trim()
    ) as Text | undefined;
    if (!node) return;

    const range = document.createRange();
    const position = Math.min(index, node.textContent?.length ?? 0);
    range.setStart(node, position);
    range.collapse(true);

    const rect = range.getBoundingClientRect();
    cursorX = rect.left - titleEl.getBoundingClientRect().left;
  }

  onMount(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const hero = document.querySelector(".hero") as HTMLElement | null;

    const updateNav = () => {
      const inHero = hero ? hero.getBoundingClientRect().bottom > 0 : false;
      document.documentElement.style.setProperty(
        "--nav-bg",
        inHero ? "#fff66c" : "#fff"
      );
    };

    updateNav();
    window.addEventListener("scroll", updateNav, { passive: true });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      typed = word.length;
      phase = "selecting";
      measure(5).then(() => (selectionWidth = cursorX + 18));
    } else {
      measure(0);

      const type = async () => {
        typed += 1;
        await measure(typed);

        if (typed < word.length) {
          timers.push(setTimeout(type, 45 + Math.random() * 110));
        } else {
          timers.push(
            setTimeout(async () => {
              phase = "moving";
              await measure(5);
              timers.push(
                setTimeout(() => {
                  phase = "selecting";
                  selectionWidth = cursorX + 18;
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
      document.documentElement.style.removeProperty("--nav-bg");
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
        class:blink={phase === "waiting" || phase === "moving"}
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

  <div class="curve" aria-hidden="true">
    <svg viewBox="0 0 900 60" preserveAspectRatio="none">
      <path d="M0 30 C 150 2 300 58 450 30 S 750 2 900 30" />
    </svg>
  </div>

  <section id="about" class="about">
    <div class="big-head">
      <p class="command"><span>$</span> cat about.txt</p>
      <h2>about/</h2>
    </div>
    <div class="about-body">
      <img src="/lucas_1x.webp" alt="Lucas Birkert" />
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

  <div class="curve" aria-hidden="true">
    <svg viewBox="0 0 900 60" preserveAspectRatio="none">
      <path d="M0 30 C 150 58 300 2 450 30 S 750 58 900 30" />
    </svg>
  </div>

  <section id="projects" class="gallery">
    <ProjectGallery level={2} />
  </section>

  <div class="curve" aria-hidden="true">
    <svg viewBox="0 0 900 60" preserveAspectRatio="none">
      <path d="M0 30 C 150 2 300 58 450 30 S 750 2 900 30" />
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
      clamp(40px, 6vw, 70px);
    background: #fff66c;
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
    background: #fff66c;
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

  .curve {
    width: 100%;
    height: 56px;
    overflow: hidden;
  }

  .curve svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  .curve path {
    fill: none;
    stroke: var(--ink);
    stroke-width: 2;
    vector-effect: non-scaling-stroke;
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
    filter: grayscale(1) contrast(1.1);
  }

  .about-body p {
    font-size: 16px;
    line-height: 1.6;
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
