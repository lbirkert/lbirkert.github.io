<script lang="ts">
  import { onMount, tick } from "svelte";
  import ProjectGallery from "$lib/ProjectGallery.svelte";

  const word = "LUCAS BIRKERT";

  let typed = 0;
  let phase: "waiting" | "typing" | "back1" | "back2" | "selecting" = "waiting";
  let cursorX = 0;
  let selectionWidth = 0;
  let typedEl: HTMLSpanElement;

  async function measure(index: number): Promise<number> {
    await tick();
    if (!typedEl) return 0;

    const node = typedEl.firstChild as Text | null;
    if (!node || index === 0 || !node.textContent) return 0;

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

    root.style.setProperty("--footer-bg", "#ffff20");
    root.style.setProperty("--footer-fg", "#000");

    const sections = Array.from(
      document.querySelectorAll(".hero, #about, #projects, #contact")
    ) as HTMLElement[];

    const sectionColors: Record<string, [string, string, string]> = {
      ".hero": ["#ffff20", "#000", "none"],
      "#about": ["#000", "#fff", "invert(1)"],
      "#projects": ["#fff", "#000", "none"],
      "#contact": ["#ffff20", "#000", "none"]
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
      <p class="tagline">Designing Good Software Solutions</p>
      <div class="socials">
        <a href="https://github.com/lbirkert">github</a>
        <a href="https://de.linkedin.com/in/lbirkert">linkedin</a>
        <a href="https://discord.gg/Cq2UpzeTnm">discord</a>
        <a href="mailto:lucasbirkert@gmail.com">email</a>
      </div>
    </div>
  </header>

  <div class="curve" style="--curve-color: #000" aria-hidden="true">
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

    <div class="cv">
      <h3>positions</h3>

      <div class="cv-item">
        <img class="cv-logo" src="/logos/rosslight-square.svg" alt="rosslight GmbH" />
        <div>
          <strong>Embedded Software Engineer <span class="badge">Current</span></strong>
          <p>rosslight GmbH · Part-time</p>
          <p>Sep 2025 - Present · 1 yr 4 mos · Germany</p>
          <p>
            Focus on working with embedded software libraries responsible for
            reliable communication with IoT devices. Work on automation and code
            generation for quicker integration with specifications.
          </p>
          <p>Embedded Devices, C and +3 skills</p>
        </div>
      </div>

      <div class="cv-item">
        <img class="cv-logo" src="/logos/wuerth-square.png" alt="Würth Group" />
        <div>
          <strong>Mobile Application Developer</strong>
          <p>Würth Group · Part-time</p>
          <p>Mar 2024 - Jun 2025 · 1 yr 4 mos · Germany · Hybrid</p>
          <p>
            Responsible for the design, development, and maintenance of mobile
            applications integrated with IoT devices, with a strong focus on
            Bluetooth Low Energy (BLE) communication.
          </p>
          <p>Flutter, Design and +3 skills</p>
        </div>
      </div>

      <div class="cv-item">
        <span class="cv-placeholder" aria-hidden="true"></span>
        <div>
          <strong>Web Developer</strong>
          <p>Freelance · Freelance</p>
          <p>Apr 2022 - Mar 2024 · 2 yrs · Germany</p>
          <p>Svelte, JavaScript and +3 skills</p>
        </div>
      </div>

      <h4>education</h4>

      <div class="cv-item">
        <img class="cv-logo" src="/logos/tud-square.svg" alt="Technische Universität Dresden" />
        <div>
          <strong>Technische Universität Dresden</strong>
          <p>Master's Degree, Computer Engineering</p>
          <p>Oct 2026 - Oct 2031</p>
        </div>
      </div>

      <div class="cv-item">
        <img class="cv-logo" src="/logos/ganerben-square.jpg" alt="Ganerben Gymnasium Künzelsau" />
        <div>
          <strong>Ganerben Gymnasium Künzelsau</strong>
          <p>Abitur</p>
          <p>Aug 2018 - Jun 2026</p>
        </div>
      </div>
    </div>
  </section>

  <div class="curve" style="--curve-color: #fff" aria-hidden="true">
    <svg viewBox="0 0 900 80" preserveAspectRatio="none">
      <path d="M0 80 L0 34 C 180 72 360 4 540 34 S 780 72 900 42 L900 80 Z" />
    </svg>
  </div>

  <section id="projects" class="gallery">
    <ProjectGallery level={2} />
  </section>

  <div class="curve" style="--curve-color: #ffff20" aria-hidden="true">
    <svg viewBox="0 0 900 80" preserveAspectRatio="none">
      <path d="M0 80 L0 38 C 180 4 360 72 540 38 S 780 4 900 30 L900 80 Z" />
      <path
        class="curve-stroke"
        d="M0 38 C 180 4 360 72 540 38 S 780 4 900 30"
      />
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
      clamp(200px, 22vw, 300px);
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

  .curve .curve-stroke {
    fill: none;
    stroke: var(--ink);
    stroke-width: 2;
    vector-effect: non-scaling-stroke;
  }

  .about,
  .gallery,
  .contact {
    padding: 110px 0 220px;
  }

  .about,
  .contact {
    width: 100vw;
    margin-left: calc(50% - 50vw);
    padding-left: calc((100vw - min(900px, 92vw)) / 2);
    padding-right: calc((100vw - min(900px, 92vw)) / 2);
  }

  .about {
    background: #000;
    color: #fff;
  }

  .contact {
    background: #ffff20;
    color: var(--ink);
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

  .about ::selection {
    background: #fff;
    color: #000;
  }

  .cv {
    margin-top: 64px;
  }

  .cv h3,
  .cv h4 {
    font-size: 22px;
    margin-bottom: 16px;
  }

  .cv h4 {
    margin-top: 48px;
  }

  .cv-item {
    display: grid;
    grid-template-columns: 60px 1fr;
    gap: 18px;
    align-items: start;
    border-top: 1px solid currentColor;
    padding: 20px 0;
  }

  .cv-logo,
  .cv-placeholder {
    display: block;
    width: 48px;
    height: 48px;
    object-fit: contain;
    border: 1px solid currentColor;
    padding: 5px;
    filter: brightness(0) invert(1);
  }

  .badge {
    display: inline-block;
    border: 1px solid currentColor;
    padding: 1px 5px;
    margin-left: 6px;
    font-size: 10px;
    line-height: 1.2;
    text-transform: uppercase;
    vertical-align: middle;
  }

  .cv-item strong {
    display: block;
    font-size: 15px;
    margin-bottom: 6px;
  }

  .cv-item p {
    font-size: 13px;
    line-height: 1.5;
    margin-bottom: 4px;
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
