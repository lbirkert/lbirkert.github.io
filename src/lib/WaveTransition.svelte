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

  const options = (layer: number, time: number, boost: number, scrollOffset: number): WaveOptions => ({
    layer,
    layers: colors.length,
    time,
    boost,
    scrollOffset,
    speed,
    intensity,
    width: viewWidth,
    height: viewHeight
  });

  onMount(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = (time: number, boost: number, scrollOffset: number) => {
      fillPaths.forEach((path, layer) => {
        if (path) path.setAttribute("d", waveFillPath(options(layer, time, boost, scrollOffset)));
      });
      if (linePath && stroke) {
        linePath.setAttribute(
          "d",
          waveLinePath(options(colors.length - 1, time, boost, scrollOffset))
        );
      }
    };

    if (reduced) {
      draw(0, 0, 0);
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
    let targetBoost = 0;
    let boost = 0;

    const onScroll = () => {
      const now = performance.now();
      const y = window.scrollY;
      const delta = y - lastY;
      const elapsed = Math.max(16, now - lastTime);
      const velocity = Math.abs(delta) / elapsed;

      targetBoost =
        delta >= 0
          ? Math.min(1, velocity * 18)
          : -Math.min(0.5, velocity * 12);

      lastY = y;
      lastTime = now;
    };

    if (scrollResponsive) window.addEventListener("scroll", onScroll, { passive: true });

    let frame = 0;

    const tick = (now: number) => {
      targetBoost *= 0.94;
      boost += (targetBoost - boost) * 0.08;

      const scrollOffset = scrollResponsive ? window.scrollY * 0.0006 : 0;
      if (visible) draw(now / 1000, boost, scrollOffset);

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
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
        d={waveFillPath(options(i, 0, 0, 0))}
      />
    {/each}

    {#if stroke}
      <path
        class="stroke"
        bind:this={linePath}
        stroke={stroke}
        d={waveLinePath(options(colors.length - 1, 0, 0, 0))}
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
