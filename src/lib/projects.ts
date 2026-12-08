export type Project = {
  title: string;
  date: string;
  category: string;
  summary: string;
  href: string;
  image?: string;
  featured?: boolean;
};

export const projects: Project[] = [
  {
    title: "The Alchemist Assistant",
    date: "2026-11-01",
    category: "Game dev",
    summary: "A Bevy game jam game about brewing potions and getting employee of the month back.",
    href: "/blog/posts/the-alchemists-assistant/",
    image: "/images/alchemists.webp",
    featured: true

  },
  {
    title: "Water-PICS - Dynamic Precision Irrigation without Batteries",
    date: "2026-05-24",
    category: "Embedded systems",
    summary: "Controlling irrigation valves with water pressure instead of batteries in the field.",
    href: "/blog/posts/water-pics/",
    image: "/images/water-pics.webp",
    featured: true,
  },
  {
    title: "DMEasy",
    date: "2026-05-12",
    category: "Embedded systems",
    summary: "A digital pager with encrypted infrared messages and a 3D printed case.",
    href: "/blog/posts/dmeasy/",
    image: "/images/dmeasy.webp",
    featured: true,
  },
  {
    title: "Ackerduino",
    date: "2025-07-01",
    category: "IoT",
    summary: "Cheap soil monitoring stations that share measurements over a mesh network.",
    href: "/blog/posts/ackerduino/",
    image: "/images/ackerduino.webp",
    featured: true,
  },
  {
    title: "digit-recognition",
    date: "2024-06-29",
    category: "Machine learning",
    summary: "A neural network digit classifier implemented from scratch with NumPy, covering forward propagation, backpropagation and gradient descent.",
    href: "/blog/posts/digit-recognition/",
    featured: true

  },
  {
    title: "Distributed Carrying System",
    date: "2024-02-29",
    category: "Robotics",
    summary: "Designing a robot that carries loads alone or coupled to another unit.",
    href: "/blog/posts/dcs/",
    image: "/images/dcs.webp",
    featured: true,
  },
  {
    title: "OpenChord",
    date: "2025-03-09",
    category: "Web app",
    summary: "An offline first app for importing PDF song sheets and transposing them.",
    href: "/blog/posts/openchord/",
    image: "/images/openchord.webp",

  },
  {
    title: "asyncino",
    date: "2023-09-30",
    category: "Arduino library",
    summary: "Exploring non-blocking delays, pulseIn and pin listeners for Arduino sketches.",
    href: "/blog/posts/asyncino/",

  },
  {
    title: "Scrumly",
    date: "2023-03-02",
    category: "Web app",
    summary: "A small self hostable SCRUM board for teams without a GitHub account.",
    href: "/blog/posts/scrumly/"
  },
  {
    title: "ZMC",
    date: "2023-02-05",
    category: "Systems",
    summary: "An asynchronous Minecraft reverse proxy in Zig for hosting several Minecraft servers behind a single IP address.",
    href: "/blog/posts/zmc/",

  },
  {
    title: "UnicodeExplorer",
    date: "2022-10-31",
    category: "Web toy",
    summary: "An almost infinite scroller through the Unicode spectrum.",
    href: "/blog/posts/unicodeexplorer/",
    image: "/images/unicodeexplorer.webp",

  },
  {
    title: "KekUpload Server",
    date: "2022-02-06",
    category: "Rust backend",
    summary: "A chunked HTTP upload backend in Rust with embeds, hashing and a small REST API.",
    href: "/blog/posts/kekupload-server/"
  },
  {
    title: "TVideo",
    date: "2021-11-06",
    category: "Systems",
    summary: "A video player that draws frames inside a terminal with ANSI colours.",
    href: "/blog/posts/tvideo/",
    image: "/images/tvideo.webp",

  }
];
