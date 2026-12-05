<script lang="ts">
  import { onMount, tick } from "svelte";
  import ProjectGallery from "$lib/ProjectGallery.svelte";
  import WaveTransition from "$lib/WaveTransition.svelte";
  import { typeReveal } from "$lib/reveal";

  const word = "LUCAS BIRKERT";
  const titleGap = 0;

  let typed = 0;
  let phase: "waiting" | "typing" | "back1" | "back2" | "selecting" = "waiting";
  let cursorX = 0;
  let cursorY = 0;
  let cursorHeight = 0;
  let selectionWidth = 0;
  let selectionHeight = 0;
  let titleEl: HTMLHeadingElement;

  type Marker = { x: number; y: number; height: number };

  async function measure(index: number): Promise<Marker> {
    await tick();
    if (!titleEl) return { x: 0, y: 0, height: 0 };

    const inA = index <= 5;
    const word = titleEl.querySelector(inA ? ".word.a" : ".word.b") as HTMLElement | null;
    if (!word) return { x: 0, y: 0, height: 0 };

    const typed = word.querySelector(".typed") as HTMLElement | null;
    const titleRect = titleEl.getBoundingClientRect();
    const wordRect = word.getBoundingClientRect();
    const fontSize = parseFloat(getComputedStyle(titleEl).fontSize) || 100;
    const y = wordRect.top - titleRect.top;
    const height = wordRect.height || fontSize * 0.9;
    const base = wordRect.left - titleRect.left;
    const local = inA ? Math.min(index, 5) : Math.min(index - 6, 7);
    const node = typed?.firstChild as Text | null;

    if (!node || local === 0 || !node.textContent) {
      return { x: base, y, height };
    }

    const range = document.createRange();
    range.setStart(node, Math.min(local, node.textContent.length));
    range.collapse(true);

    const rect = range.getBoundingClientRect();
    return { x: rect.left - titleRect.left || base, y, height };
  }

  function placeCursor(marker: Marker) {
    cursorX = marker.x;
    cursorY = marker.y;
    cursorHeight = marker.height;
  }

  async function measureSelection() {
    await tick();
    const typed = titleEl.querySelector(".word.a .typed") as HTMLElement | null;
    if (!typed) return { width: 0, height: 0 };

    const node = typed.firstChild as Text | null;
    if (!node) return { width: 0, height: 0 };

    const range = document.createRange();
    range.selectNodeContents(node);
    const rect = range.getBoundingClientRect();
    const wordRect = typed.getBoundingClientRect();

    return { width: rect.width + 16, height: wordRect.height };
  }

  function setSelection(marker: { width: number; height: number }) {
    selectionWidth = marker.width;
    selectionHeight = marker.height;
  }

  async function fitTitle() {
    await tick();
    if (!titleEl) return;

    const a = titleEl.querySelector(".word.a .ghost") as HTMLElement | null;
    const b = titleEl.querySelector(".word.b .ghost") as HTMLElement | null;
    if (!a || !b) return;

    titleEl.style.fontSize = "100px";
    await tick();

    const stacked = window.matchMedia("(max-width: 640px)").matches;
    const aWidth = a.getBoundingClientRect().width;
    const bWidth = b.getBoundingClientRect().width;
    const total = stacked ? Math.max(aWidth, bWidth) : aWidth + bWidth + titleGap;
    const size = Math.max(32, ((100 * titleEl.clientWidth) / total) * 0.966);

    titleEl.style.fontSize = `${size}px`;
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

    const refreshMarkers = async () => {
      if (phase === "selecting") {
        setSelection(await measureSelection());
      } else {
        placeCursor(await measure(typed));
      }
    };

    const onResize = () => fitTitle().then(refreshMarkers);

    fitTitle().then(refreshMarkers);
    document.fonts?.ready.then(onResize);
    window.addEventListener("resize", onResize);

    if (reduced) {
      typed = word.length;
      phase = "selecting";
      measureSelection().then(setSelection);
    } else {
      measure(0).then(placeCursor);

      const type = async () => {
        typed += 1;
        placeCursor(await measure(typed));

        if (typed < word.length) {
          timers.push(setTimeout(type, 45 + Math.random() * 110));
        } else {
          timers.push(
            setTimeout(async () => {
              phase = "back1";
              placeCursor(await measure(6));

              timers.push(
                setTimeout(async () => {
                  phase = "back2";
                  placeCursor(await measure(0));

                  timers.push(
                    setTimeout(async () => {
                      phase = "selecting";
                      setSelection(await measureSelection());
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
      window.removeEventListener("resize", onResize);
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
    <h1 class="title" class:selecting={phase === "selecting"} bind:this={titleEl} aria-label="Lucas Birkert">
      <span class="word a">
        <span class="ghost">LUCAS</span>
        <span class="typed">{word.slice(0, Math.min(typed, 5))}</span>
      </span>
      <span class="word b">
        <span class="ghost">BIRKERT</span>
        <span class="typed">{typed > 5 ? word.slice(6, typed) : ""}</span>
      </span>
      <span
        class="cursor"
        class:blink={phase === "waiting"}
        class:hidden={phase === "selecting"}
        style={`left: ${cursorX}px; top: ${cursorY}px; height: ${cursorHeight}px;`}
        aria-hidden="true"
      ></span>
      <span
        class="selection"
        aria-hidden="true"
        style={`width: ${selectionWidth}px; height: ${selectionHeight}px;`}
      ></span>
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

  <WaveTransition
    colors={["#000", "#111", "#000"]}
    height={90}
    speed={0.7}
  />

  <section id="about" class="about" use:typeReveal={{ command: "cat about.txt" }}>
    <div class="big-head">
      <p class="command"><span class="command-prompt" data-command-prompt>$</span> <span data-command-text></span><span class="command-cursor" data-command-cursor aria-hidden="true"></span></p>
      <h2 data-reveal>about/</h2>
    </div>
    <div class="about-body" data-reveal>
      <img src="/profile.webp" alt="Lucas Birkert" />
      <p>
        Hi, I am Lucas and I love building stuff.<br />
        My main focus is web development, but I keep drifting into embedded
        systems, robotics and low level code. I like projects that have to work outside a tutorial:
        sensors in a field, a game jam build, a small tool that fixes an
        annoyance. Most of what I make starts with a question and ends with
        something I can show.
      </p>
    </div>

    <div class="cv" data-reveal>
      <h3>positions</h3>

      <div class="cv-item">
        <img class="cv-logo rosslight" src="/logos/rosslight-square.svg" alt="rosslight GmbH" />
        <div>
          <strong>Embedded Software Engineer <span class="badge">Current</span></strong>
          <p>rosslight GmbH · Part-time</p>
          <p>
            Focus on working with embedded software libraries responsible for
            reliable communication with IoT devices. Work on automation and code
            generation for quicker integration with specifications.
          </p>
          <p>Embedded Devices, C and +3 skills</p>
          <p>Sep 2025 - Present</p>
        </div>
      </div>

      <div class="cv-item">
        <img class="cv-logo wuerth" src="/logos/wuerth.svg" alt="Würth Group" />
        <div>
          <strong>Mobile Application Developer</strong>
          <p>Würth Group · Part-time</p>
          <p>
            Responsible for the design, development, and maintenance of mobile
            applications integrated with IoT devices, with a strong focus on
            Bluetooth Low Energy (BLE) communication.
          </p>
          <p>Flutter, Design and +3 skills</p>
          <p>Mar 2024 - Jun 2025</p>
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
        <img class="cv-logo ganerben" src="/logos/ganerben-square.jpg" alt="Ganerben Gymnasium Künzelsau" />
        <div>
          <strong>Ganerben Gymnasium Künzelsau</strong>
          <p>Abitur</p>
          <p>Aug 2018 - Jun 2026</p>
        </div>
      </div>
    </div>
  </section>

  <WaveTransition
    colors={["#fff", "#f4f4f4", "#fff"]}
    height={90}
    speed={0.9}
  />

  <section id="projects" class="gallery" use:typeReveal={{ command: "ls projects/" }}>
    <ProjectGallery level={2} />
  </section>

  <WaveTransition
    colors={["#ffff20", "#f5e91c", "#ffff20"]}
    height={90}
    speed={0.8}
  />

  <section id="contact" class="contact" use:typeReveal={{ command: "cat contact.txt" }}>
    <div class="big-head">
      <p class="command"><span class="command-prompt" data-command-prompt>$</span> <span data-command-text></span><span class="command-cursor" data-command-cursor aria-hidden="true"></span></p>
      <h2 data-reveal>contact/</h2>
    </div>
    <p data-reveal>
      I love chatting about ergonomic software and efficiency. Feel free to reach
      out in any way you like.
    </p>
    <p data-reveal><a href="mailto:lucasbirkert@gmail.com">lucasbirkert@gmail.com</a></p>
    <p data-reveal><a href="https://discord.gg/Cq2UpzeTnm">discord</a></p>
    <p data-reveal><a href="https://de.linkedin.com/in/lbirkert">linkedin.com/in/lbirkert</a></p>
    <p data-reveal><a href="https://github.com/lbirkert">github.com/lbirkert</a></p>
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
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0;
    width: 100%;
    margin: 0;
    color: var(--ink);
    font-family: var(--mono);
    font-size: 100px;
    font-weight: 700;
    line-height: 0.9;
    letter-spacing: -0.06em;
    white-space: nowrap;
  }

  .word {
    position: relative;
    z-index: 1;
    display: block;
  }

  .ghost {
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
    width: 3px;
    background: var(--ink);
    transition: left 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
      top 0.2s ease, opacity 0.15s ease;
  }

  .cursor.blink {
    animation: blink 0.8s steps(1, end) infinite;
  }

  .cursor.hidden {
    opacity: 0;
  }

  .selecting .word.a .typed {
    color: #ffff20;
  }

  .selection {
    position: absolute;
    left: -0.35%;
    top: 3%;
    width: 0;
    height: 100%;
    background: var(--ink);
    z-index: 0;
    pointer-events: none;
    transition: width 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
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
    gap: 28px;
    align-items: start;
    border-top: 1px solid currentColor;
    padding: 28px 0;
  }

  .cv-logo {
    display: block;
    width: 60px;
    height: 60px;
    object-fit: contain;
  }

  .cv-logo.wuerth,
  .cv-logo.ganerben {
    background: #fff;
    padding: 4px;
  }

  .cv-logo.rosslight {
    background: #3d475a;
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
    .title {
      flex-direction: column;
      gap: 0;
    }

    .word.a,
    .word.b {
      width: 100%;
    }

    .about-body {
      grid-template-columns: 1fr;
    }

    .cv-item {
      grid-template-columns: 1fr;
      gap: 14px;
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
