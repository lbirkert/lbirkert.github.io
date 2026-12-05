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
    date: "2026-11-13",
    category: "Game dev",
    summary: "A Bevy game jam game about brewing potions and getting employee of the month back.",
    href: "/blog/posts/the-alchemists-assistant/",
    image: "/images/alchemists.webp",
    featured: true

  },
  {
    title: "Water-PICS",
    date: "2026-05-24",
    category: "Embedded systems",
    summary: "Pressure based irrigation valves that need no batteries out in the field.",
    href: "/blog/posts/water-pics/",
    image: "/images/water-pics.webp",
    featured: true,
  },
  {
    title: "OpenChord",
    date: "2026-05-20",
    category: "Web app",
    summary: "An offline first app for importing PDF song sheets and transposing them.",
    href: "/blog/posts/openchord/",
    featured: true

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
    title: "Scrumly",
    date: "2025-10-21",
    category: "Web app",
    summary: "A small self hostable SCRUM board for teams without a GitHub account.",
    href: "/blog/posts/scrumly/"
  },
  {
    title: "Ackerduino",
    date: "2025-07-01",
    category: "IoT",
    summary: "Soil monitoring stations that share readings over a low power mesh network.",
    href: "/blog/posts/ackerduino/",
    image: "/images/ackerduino.webp",
    featured: true,
  },
  {
    title: "digit-recognition",
    date: "2024-03-01",
    category: "Machine learning",
    summary: "A digit classifier trained with numpy and backpropagation, no ML framework.",
    href: "/blog/posts/digit-recognition/",
    featured: true

  },
  {
    title: "Distributed Carrying System",
    date: "2024-02-01",
    category: "Robotics",
    summary: "A school robot built to carry loads alone or coupled to another unit, with its own Arduino library.",
    href: "/blog/posts/dcs/",
    image: "/images/dcs.webp",
    featured: true,
  },
  {
    title: "Physik GFS: Coulomb Gesetz",
    date: "2024-01-01",
    category: "School project",
    summary: "A Manim starting point for a physics presentation about Coulomb's law.",
    href: "/blog/posts/physik-gfs-coulomb-gesetz/"
  },
  {
    title: "asyncino",
    date: "2023-10-02",
    category: "Arduino library",
    summary: "Non blocking delay, pulseIn and pin listeners for Arduino sketches.",
    href: "/blog/posts/asyncino/",
    featured: true

  },
  {
    title: "ZMC",
    date: "2023-06-26",
    category: "Systems",
    summary: "An asynchronous Minecraft reverse proxy in Zig for several servers on one IP.",
    href: "/blog/posts/zmc/",
    featured: true

  },
  {
    title: "TVideo",
    date: "2023-04-01",
    category: "Systems",
    summary: "A video player that draws frames inside a terminal with ANSI colours.",
    href: "/blog/posts/tvideo/",
    featured: true

  },
  {
    title: "UnicodeExplorer",
    date: "2023-01-01",
    category: "Web toy",
    summary: "An almost infinite scroller through every Unicode code point.",
    href: "/blog/posts/unicodeexplorer/",
    image: "/images/unicodeexplorer.webp",
    featured: true

  },
  {
    title: "KekUpload Server",
    date: "2022-02-19",
    category: "Rust backend",
    summary: "A chunked HTTP upload backend in Rust with embeds, hashing and a small REST API.",
    href: "/blog/posts/kekupload-server/"
  }
];
