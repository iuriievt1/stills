export type Example = {
  title: string;
  motion: string;
  src: string;
};

export const EXAMPLES = {
  lighthouse: {
    title: "Lighthouse",
    motion: "push in",
    src: "/examples/lighthouse.jpg",
  },
  fjord: { title: "Fjord", motion: "drone pass", src: "/examples/fjord.jpg" },
  jellyfish: {
    title: "Jellyfish",
    motion: "slow drift",
    src: "/examples/jellyfish.jpg",
  },
  cliffs: { title: "Cliffs", motion: "crane up", src: "/examples/cliffs.jpg" },
} satisfies Record<string, Example>;
