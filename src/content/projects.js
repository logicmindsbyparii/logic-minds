// Migrated from the original site's content/projects.ts. Names, taglines, industries,
// services, summaries, live URLs and screenshots are unchanged. Only these four are shown.
// kind: "Software" | "Website" | "Online store" | "Marketing"
export const projects = [
  {
    slug: "book-my-dream",
    name: "Book My Dream Travels",
    tagline: "Luxury tours and holiday packages",
    industry: "Travel",
    kind: "Website",
    services: ["Design", "Website"],
    summary: "Package listings and enquiry flows for a travel agency.",
    tone: "#1d6f85",
    liveUrl: "https://book-my-dream.com/",
    image: "/work/book-my-dream.jpg",
  },
  {
    slug: "amrit-mobiles",
    name: "Amrit Mobiles",
    tagline: "Authorised phone dealer in Surat",
    industry: "Electronics retail",
    kind: "Website",
    services: ["Design", "Website", "Local SEO"],
    summary: "A catalogue site that brings walk-in customers to the store.",
    tone: "#3b3f9a",
    liveUrl: "https://www.amritmobiles.in/",
    image: "/work/amrit-mobiles.jpg",
  },
  {
    slug: "roovanta",
    name: "Roovanta Consulting",
    tagline: "Business consulting",
    industry: "Consulting",
    kind: "Website",
    services: ["Design", "Website"],
    summary: "A credibility-first website for a consulting firm.",
    tone: "#3d5a6e",
    liveUrl: "https://www.roovanta.com/",
    image: "/work/roovanta.jpg",
  },
  {
    slug: "petite-theory",
    name: "Petite Theory",
    tagline: "Minimalist artisanal cakes",
    industry: "Food & bakery",
    kind: "Online store",
    services: ["Design", "Website", "Admin panel"],
    summary:
      "A quiet, image-led storefront for a bakery, with an admin to update the menu and orders.",
    tone: "#b0647a",
    liveUrl: "https://www.petitetheory.com/",
    image: "/work/petite-theory.jpg",
  },
];

export function getProject(slug) {
  return projects.find((p) => p.slug === slug);
}
