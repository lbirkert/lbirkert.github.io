<script lang="ts">
  import { onMount } from "svelte";
  import { waveFillPath, waveLinePath, type WaveOptions } from "./wave";

  export let colors: string[] = ["#fff", "#fff", "#fff"];
  export let height = 90;
  export let speed = 1;
  export let intensity = 1;
  export let scrollResponsive = true;
  export let stroke: string | null = null;
  export let fullBleed = true;

  const viewWidth = 1200;
  const viewHeight = 120;

  let root: HTMLDivElement;
  let fillPaths: (SVGPathElement | null)[] = [];
  let linePath: SVGPathElement | null = null;

  const densityForWidth = () =>
    root ? Math.min(2.5, Math.max(0.5, root.clientWidth / 1250)) : 1;

  const options = (layer: number, time: number, density = 1): WaveOptions => ({
    layer,
    layers: colors.length,
    time,
    speed,
    density,
    width: viewWidth,
    height: viewHeight
  });

  onMount(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = (time: number, density: number) => {
      fillPaths.forEach((path, layer) => {
        if (path) path.setAttribute("d", waveFillPath(options(layer, time, density)));
      });
      if (linePath && stroke) {
        linePath.setAttribute(
          "d",
          waveLinePath(options(colors.length - 1, time, density))
        );
      }
    };

    if (reduced) {
      draw(0, densityForWidth());
      return;
    }

    let visible = false;
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
      },
      { rootMargin: "120px" }
    );
    if (root) observer.observe(root);

    let lastY = window.scrollY;
    let lastTime = performance.now();
    let boost = 0;
    let stopTimer: ReturnType<typeof setTimeout>;

    const onScroll = () => {
      const now = performance.now();
      const y = window.scrollY;
      const delta = y - lastY;
      const elapsed = Math.max(16, now - lastTime);
      const velocity = Math.abs(delta) / elapsed;

      boost = Math.min(1, velocity * 18);
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() => (boost = 0), 90);

      lastY = y;
      lastTime = now;
    };

    if (scrollResponsive) window.addEventListener("scroll", onScroll, { passive: true });

    let frame = 0;
    let timeCursor = 0;
    let lastFrame = performance.now();

    const tick = (now: number) => {
      const delta = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;

      timeCursor += delta * (1 + boost * intensity * 2.5);

      if (visible) draw(timeCursor, densityForWidth());

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(stopTimer);
      observer.disconnect();
      if (scrollResponsive) window.removeEventListener("scroll", onScroll);
    };
  });
</script>

<div
  class="wave"
  class:full-bleed={fullBleed}
  bind:this={root}
  style={`height: ${height}px; margin-top: -${height}px;`}
  aria-hidden="true"
>
  <svg viewBox={`0 0 ${viewWidth} ${viewHeight}`} preserveAspectRatio="none">
    {#each colors as color, i}
      <path
        bind:this={fillPaths[i]}
        fill={color}
        opacity={0.35 + (i / Math.max(1, colors.length - 1)) * 0.65}
        d={waveFillPath(options(i, 0, 1))}
      />
    {/each}

    {#if stroke}
      <path
        class="stroke"
        bind:this={linePath}
        stroke={stroke}
        d={waveLinePath(options(colors.length - 1, 0, 1))}
      />
    {/if}
  </svg>
</div>

<style>
  .wave {
    position: relative;
    width: 100%;
    overflow: hidden;
    pointer-events: none;
  }

  .wave.full-bleed {
    width: 100vw;
    margin-left: calc(50% - 50vw);
  }

  svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  .stroke {
    fill: none;
    stroke-width: 2;
    vector-effect: non-scaling-stroke;
  }
</style>
