<script lang="ts">
  import { onMount } from "svelte";
  import ProjectGallery from "$lib/ProjectGallery.svelte";
  import WaveTransition from "$lib/WaveTransition.svelte";
  import { reveal } from "$lib/reveal";

  const word = "LUCAS BIRKERT";

  let typed = 0;
  let phase: "waiting" | "typing" | "back1" | "back2" | "selecting" = "waiting";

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
    } else {
      const type = () => {
        typed += 1;

        if (typed < word.length) {
          timers.push(setTimeout(type, 45 + Math.random() * 110));
        } else {
          timers.push(
            setTimeout(() => {
              phase = "back1";
              timers.push(
                setTimeout(() => {
                  phase = "back2";
                  timers.push(setTimeout(() => (phase = "selecting"), 420));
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

  <header
    class="hero"
    class:typing-b={typed > 5}
    class:back1={phase === "back1"}
    class:back2={phase === "back2"}
    class:selecting={phase === "selecting"}
  >
    <h1 class="title" aria-label="Lucas Birkert" style={`--typed: ${typed};`}>
      <span class="word a">
        <span class="ghost">LUCAS</span>
        <span class="typed">{word.slice(0, Math.min(typed, 5))}</span>
      </span>
      <span class="word b">
        <span class="ghost">BIRKERT</span>
        <span class="typed">{typed > 5 ? word.slice(6, typed) : ""}</span>
      </span>
      <span class="selection" aria-hidden="true"></span>
      <span
        class="cursor"
        class:blink={phase === "waiting"}
        class:hidden={phase === "selecting"}
        aria-hidden="true"
      ></span>
    </h1>

    <div class="extras" class:visible={phase === "selecting"}>
      <p class="tagline">Designing Good Software Solutions</p>
      <div class="socials">
        <a href="/blog/">blog</a>
        <a href="https://github.com/lbirkert">github</a>
        <a href="https://de.linkedin.com/in/lbirkert">linkedin</a>
        <a href="mailto:lucasbirkert@gmail.com">email</a>
      </div>
    </div>
  </header>

  <WaveTransition
    colors={["#000", "#111", "#000"]}
    height={90}
    speed={0.7}
  />

  <section id="about" class="about" use:reveal>
    <div class="big-head">
      <h2 data-reveal>about/</h2>
    </div>
    <div class="about-body" data-reveal>
      <img src="/profile.webp" alt="Lucas Birkert" />
      <p>
        👋 Hi, I am Lucas and I love building stuff.<br />
        From designing web pages to writing low level programs that run on
        embedded systems. I like applying theory to things I can grasp. Whether
        it is building sensor networks for agriculture, designing clones of
        devices I can build myself or writing digital software tools and
        frameworks.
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

  <section id="projects" class="gallery" use:reveal>
    <ProjectGallery level={2} />
  </section>

  <WaveTransition
    colors={["#ffff20", "#f5e91c", "#ffff20"]}
    height={90}
    speed={0.8}
  />

  <section id="contact" class="contact" use:reveal>
    <div class="big-head">
      <h2 data-reveal>contact/</h2>
    </div>
    <p data-reveal>
      I love chatting about ergonomic software and efficiency.<br />
      Feel free to reach out in any way you like.
    </p>
    <p data-reveal><a href="mailto:lucasbirkert@gmail.com">lucasbirkert@gmail.com</a></p>
    <p data-reveal><a href="https://discord.com/invite/Cq2UpzeTnm">discord.com/invite/Cq2UpzeTnm</a></p>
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
    --cursor-width: 3px;
    --cursor-height: 0.9em;
    --advance: calc(1ch - 0.06em);

    position: relative;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0;
    width: 100%;
    margin: 0;
    color: var(--ink);
    font-family: var(--mono);
    font-size: 15cqw;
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
    left: calc(var(--typed) * var(--advance));
    top: 0;
    width: var(--cursor-width);
    height: var(--cursor-height);
    background: var(--ink);
    transition: left 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
      opacity 0.15s ease;
  }

  .typing-b .cursor {
    left: calc(100% - (13 - var(--typed)) * var(--advance));
  }

  .back1 .cursor {
    left: calc(100% - 7 * var(--advance));
  }

  .back2 .cursor {
    left: 0;
  }

  .cursor.blink {
    animation: blink 0.8s steps(1, end) infinite;
  }

  .cursor.hidden {
    opacity: 0;
  }

  .selecting .word.a .typed {
    color: #fff;
  }

  .selection {
    position: absolute;
    left: -0.35%;
    top: 3%;
    width: 0;
    height: 0.9em;
    background: var(--ink);
    z-index: 0;
    pointer-events: none;
    transition: width 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
  }

  .selecting .selection {
    width: calc(5 * var(--advance) + 10px);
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
      font-size: 25.5cqw;
    }

    .word.a,
    .word.b {
      width: 100%;
    }

    .typing-b .cursor {
      left: calc((var(--typed) - 6) * var(--advance));
    }

    .back1 .cursor,
    .back2 .cursor {
      left: 0;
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
