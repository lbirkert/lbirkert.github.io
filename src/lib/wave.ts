export type WaveOptions = {
  layer: number;
  layers: number;
  time: number;
  boost: number;
  scrollOffset: number;
  speed: number;
  intensity: number;
  width: number;
  height: number;
};

type Point = [number, number];

function curveSegments(options: WaveOptions): string {
  const { layer, layers, time, boost, scrollOffset, speed, intensity, width, height } = options;
  const phase = (layer / Math.max(1, layers)) * Math.PI * 2;
  const layerSpeed = speed * (0.55 + layer * 0.16);
  const amplitude =
    height * 0.2 * (0.8 + layer * 0.16) * (1 + boost * intensity * 0.8);
  const baseline =
    height * (0.34 + layer * 0.1) +
    Math.sin(time * layerSpeed * 0.6 + phase) * height * 0.07;

  const segments = 6;
  const points: Point[] = [];

  for (let i = 0; i <= segments; i += 1) {
    const x = (i / segments) * width;
    const primary = Math.sin(
      i * 0.85 + time * layerSpeed + phase + scrollOffset * (0.6 + layer * 0.12)
    );
    const secondary = Math.sin(i * 0.45 - time * layerSpeed * 0.55 + phase * 1.7);
    const y = baseline + (primary + secondary * 0.35) * amplitude;
    points.push([x, y]);
  }

  let path = `M ${points[0][0]} ${points[0][1]}`;

  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;

    path += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2[0]} ${p2[1]}`;
  }

  return path;
}

export function waveFillPath(options: WaveOptions): string {
  return `${curveSegments(options)} L ${options.width} ${options.height} L 0 ${options.height} Z`;
}

export function waveLinePath(options: WaveOptions): string {
  return curveSegments(options);
}
