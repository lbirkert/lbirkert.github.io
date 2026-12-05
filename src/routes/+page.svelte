<script lang="ts">
  import { onMount, tick } from "svelte";
  import ProjectGallery from "$lib/ProjectGallery.svelte";

  const word = "LUCAS BIRKERT";
  const waveA =
    "M-900 40 C -675 6 -450 74 -225 40 S 225 6 450 40 S 900 74 1125 40 S 1575 6 1800 40 L1800 80 L-900 80 Z";
  const waveB =
    "M-900 40 C -675 74 -450 6 -225 40 S 225 74 450 40 S 900 6 1125 40 S 1575 74 1800 40 L1800 80 L-900 80 Z";

  let typed = 0;
  let phase: "waiting" | "typing" | "back1" | "back2" | "selecting" = "waiting";
  let cursorX = 0;
  let selectionWidth = 0;
  let typedEl: HTMLSpanElement;
  let wavePaths: (SVGPathElement | null)[] = [];

  async function measure(index: number): Promise<number> {
    await tick();
    if (!typedEl) return 0;

    const node = typedEl.firstChild as Text | null;
    if (!node) return 0;

    const range = document.createRange();
    const position = Math.min(index, node.textContent?.length ?? 0);
    range.setStart(node, position);
    range.collapse(true);

    const rect = range.getBoundingClientRect();
    const bounds = typedEl.getBoundingClientRect();
    return rect.left - bounds.left;
  }

  onMount(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    root.style.setProperty("--footer-bg", "#000");
    root.style.setProperty("--footer-fg", "#fff");

    const sections = Array.from(
      document.querySelectorAll(".hero, #about, #projects, #contact")
    ) as HTMLElement[];

    const sectionColors: Record<string, [string, string, string]> = {
      ".hero": ["#ffff20", "#000", "none"],
      "#about": ["#000", "#fff", "invert(1)"],
      "#projects": ["#fff", "#000", "none"],
      "#contact": ["#000", "#fff", "invert(1)"]
    };

    const updateNav = () => {
      const marker = 70;
      const current = sections.find((section) => {
        const rect = section.getBoundingClientRect();
        return rect.top <= marker && rect.bottom > marker;
      });
      const key = current ? Object.keys(sectionColors).find((k) => current.matches(k)) : undefined;
      const [bg, fg, filter] = key ? sectionColors[key] : ["#fff", "#000", "none"];
      root.style.setProperty("--nav-bg", bg);
      root.style.setProperty("--nav-fg", fg);
      root.style.setProperty("--logo-filter", filter);
    };

    updateNav();
    window.addEventListener("scroll", updateNav, { passive: true });

    let frame = 0;
    let last = 0;
    const offsets = [0, 0];

    const animateWaves = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      const t = now / 1000;

      offsets[0] =
        (offsets[0] + dt * (20 + 10 * Math.sin(t * 0.42) + 5 * Math.sin(t * 0.13))) % 450;
      offsets[1] =
        (offsets[1] + dt * (-13 + 7 * Math.sin(t * 0.31 + 1.1) + 4 * Math.sin(t * 0.09))) % 450;

      wavePaths.forEach((path, i) => {
        if (path) path.style.transform = `translateX(${offsets[i % 2]}px)`;
      });

      frame = requestAnimationFrame(animateWaves);
    };

    if (!reduced) frame = requestAnimationFrame(animateWaves);

    if (reduced) {
      typed = word.length;
      phase = "selecting";
      measure(5).then((x) => (selectionWidth = x + 28));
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
                      selectionWidth = endOfLucas + 28;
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
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateNav);
      root.style.removeProperty("--nav-bg");
      root.style.removeProperty("--nav-fg");
      root.style.removeProperty("--logo-filter");
      root.style.removeProperty("--footer-bg");
      root.style.removeProperty("--footer-fg");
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
      aria-label="Lucas Birkert"
      style={`--selection-width: ${selectionWidth}px;`}
    >
      <span class="typed" bind:this={typedEl}>{word.slice(0, typed)}</span>
      <span
        class="cursor"
        class:blink={phase === "waiting"}
        class:hidden={phase === "selecting"}
        style={`left: ${cursorX}px;`}
        aria-hidden="true"
      ></span>
      <span class="selection" aria-hidden="true"></span>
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

  <div class="curve" style="--curve-color: #fff" aria-hidden="true">
    <svg viewBox="0 0 900 80" preserveAspectRatio="none">
      <path d={waveA} bind:this={wavePaths[0]} />
      <path d={waveB} bind:this={wavePaths[1]} />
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

  <div class="curve" style="--curve-color: #ffff20" aria-hidden="true">
    <svg viewBox="0 0 900 80" preserveAspectRatio="none">
      <path d={waveA} bind:this={wavePaths[2]} />
      <path d={waveB} bind:this={wavePaths[3]} />
    </svg>
  </div>

  <section id="projects" class="gallery">
    <ProjectGallery level={2} />
  </section>

  <div class="curve" style="--curve-color: #000" aria-hidden="true">
    <svg viewBox="0 0 900 80" preserveAspectRatio="none">
      <path d={waveA} bind:this={wavePaths[4]} />
      <path d={waveB} bind:this={wavePaths[5]} />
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
    position: relative;
    width: 100vw;
    margin-left: calc(50% - 50vw);
    min-height: clamp(300px, 42vw, 480px);
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    padding: clamp(60px, 10vw, 120px) calc((100vw - min(900px, 92vw)) / 2)
      clamp(120px, 16vw, 210px);
    background: #ffff20;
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

  .title::before {
    content: "LUCAS BIRKERT";
    visibility: hidden;
    display: block;
  }

  .typed {
    position: absolute;
    left: 0;
    top: 0;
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
    left: -10px;
    top: 0;
    width: 0;
    height: 100%;
    background: #ffff20;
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
    position: relative;
    width: 100vw;
    height: 90px;
    margin-top: -90px;
    margin-left: calc(50% - 50vw);
    overflow: hidden;
    pointer-events: none;
  }

  .curve svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  .curve path {
    fill: var(--curve-color);
    will-change: transform;
  }

  .about,
  .gallery,
  .contact {
    padding: 110px 0 130px;
  }

  .about,
  .contact {
    background: #000;
    color: #fff;
    width: 100vw;
    margin-left: calc(50% - 50vw);
    padding-left: calc((100vw - min(900px, 92vw)) / 2);
    padding-right: calc((100vw - min(900px, 92vw)) / 2);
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
    border: var(--line) solid currentColor;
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
