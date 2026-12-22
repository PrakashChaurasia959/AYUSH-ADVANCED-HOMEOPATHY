export type ImageAsset = {
  id: string;
  title: string;
  category: string;
  description: string;
  src: string;
};

export const imageAssets: ImageAsset[] = [
  {
    id: "brand-poster",
    title: "Homeopathy overview",
    category: "Practice poster",
    description: "An overview of the homeopathic care and practice.",
    src: "/images/homeopathy-overview.jpeg",
  },
  {
    id: "doctor-feature",
    title: "Meet Dr. Ayush",
    category: "Doctor",
    description: "Dr. Ayush Yadav, BHMS, featured in the supplied practice poster.",
    src: "/images/doctor-feature.jpeg",
  },
  {
    id: "doctor-profile",
    title: "Care with Dr. Ayush",
    category: "Doctor",
    description: "A supplied portrait poster featuring Dr. Ayush Yadav.",
    src: "/images/doctor-profile.jpeg",
  },
  {
    id: "doctor-portrait",
    title: "Dr. Ayush portrait",
    category: "Doctor",
    description: "A clean portrait crop of Dr. Ayush Yadav from the supplied practice image.",
    src: "/images/doctor-portrait.jpg",
  },
  {
    id: "digestive-health",
    title: "Digestive health",
    category: "Promotional poster",
    description: "Supplied educational poster about constipation and digestive health.",
    src: "/images/digestive-health.jpeg",
  },
  {
    id: "pcos-poster",
    title: "PCOS care",
    category: "Promotional poster",
    description: "Supplied PCOS care poster.",
    src: "/images/pcos-poster.jpeg",
  },
  {
    id: "cycles-poster",
    title: "Irregular periods",
    category: "Promotional poster",
    description: "Supplied educational illustration about irregular periods.",
    src: "/images/cycles-poster.jpeg",
  },
  {
    id: "care-poster",
    title: "Personalised care",
    category: "Promotional poster",
    description: "Supplied information poster about consultations and care.",
    src: "/images/care-poster.jpeg",
  },
  {
    id: "hair-poster",
    title: "Hair and scalp care",
    category: "Promotional poster",
    description: "Supplied hair and scalp care poster.",
    src: "/images/hair-poster.jpeg",
  },
  {
    id: "social-poster",
    title: "Care and consultations",
    category: "Promotional poster",
    description: "Supplied practice poster featuring contact and social details.",
    src: "/images/social-poster.jpeg",
  },
  {
    id: "botanical-hero",
    title: "Botanical garden",
    category: "Generated illustration",
    description: "Original illustrated botanical artwork created for this website.",
    src: "/images/botanical-hero.svg",
  },
  {
    id: "wellness-illustration",
    title: "Women's wellness",
    category: "Generated illustration",
    description: "Original illustrated women's wellness artwork created for this website.",
    src: "/images/womens-wellness.svg",
  },
  {
    id: "medicine-still-life",
    title: "Homeopathic apothecary",
    category: "Generated illustration",
    description: "Original illustrated homeopathic medicine artwork created for this website.",
    src: "/images/homeopathic-medicine.svg",
  },
];

export const defaultImageUrls = Object.fromEntries(
  imageAssets.map(({ id, src }) => [id, src]),
);

export function getImageUrl(id: string, overrides: Record<string, string>) {
  return overrides[id] ?? defaultImageUrls[id] ?? "";
}
