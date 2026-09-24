// Journal / blog articles. Single source consumed by the /journal route and
// the homepage JournalPreview. (Content data — edit here, not in components.)
// Article covers use real product photos; atelier shots stay editorial.
const heroRing = "/img/uploads/hon-eternal-diamond-solitaire-0.jpg";
const emeraldRing = "/img/uploads/hon-royal-emerald-halo-0.jpg";
const hands = "/img/atelier-hands.jpg";
const workshop = "/img/atelier-workshop.jpg";
const feature = "/img/collection-feature.jpg";

export interface JournalPost {
  slug: string;
  title: string;
  category: string;
  date: string;
  read: string;
  excerpt: string;
  image: string;
  featured: boolean;
}

export const POSTS: JournalPost[] = [
  {
    slug: "how-to-choose-an-engagement-ring",
    title: "How to Choose an Engagement Ring",
    category: "Buying Guide",
    date: "May 12, 2026",
    read: "8 min read",
    excerpt:
      "The four Cs are just the beginning. We walk you through everything, from understanding cut quality to choosing a setting that suits her style, with advice from our master jeweler.",
    image: heroRing,
    featured: true,
  },
  {
    slug: "the-history-of-emeralds",
    title: "The History of Emeralds",
    category: "Gemstones",
    date: "April 28, 2026",
    read: "6 min read",
    excerpt:
      "From Cleopatra's mines in Egypt to the Muzo fields of Colombia, emeralds have captivated royalty and collectors for four thousand years. We trace their extraordinary journey.",
    image: emeraldRing,
    featured: false,
  },
  {
    slug: "caring-for-gold-jewelry",
    title: "The Right Way to Care for Gold Jewelry",
    category: "Care",
    date: "April 10, 2026",
    read: "4 min read",
    excerpt:
      "Gold is durable, but not indestructible. A few simple habits, and one or two things to avoid, will keep your pieces looking freshly polished for decades.",
    image: hands,
    featured: false,
  },
  {
    slug: "inside-the-atelier",
    title: "Inside the Atelier: 84 Hours from Sketch to Ring",
    category: "Craftsmanship",
    date: "March 22, 2026",
    read: "5 min read",
    excerpt:
      "We opened our workshop doors for a rare behind-the-scenes look at how a custom ring travels from a first consultation sketch to a finished piece in our Secunderabad atelier.",
    image: workshop,
    featured: false,
  },
  {
    slug: "diamonds-vs-lab-grown",
    title: "Natural vs Lab-Grown Diamonds: An Honest Guide",
    category: "Buying Guide",
    date: "March 5, 2026",
    read: "7 min read",
    excerpt:
      "Lab-grown diamonds are chemically identical to natural ones. But there are real differences in value, rarity, and meaning. We lay out both sides without bias.",
    image: feature,
    featured: false,
  },
];
