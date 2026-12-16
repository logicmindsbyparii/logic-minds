// Single source for firm-wide details, migrated from the original site's content/site.ts.
// The original marked phone, WhatsApp and social links as TODO. Values that are still
// placeholders are detected below and hidden, so the site never shows a fake number.
export const site = {
  name: "Logic Minds",
  byline: "Logic Minds by Parii",
  description:
    "Logic Minds runs social media and digital marketing, and builds the CRMs, ERPs, hospital systems and apps businesses run on. One team in Surat, from first like to final invoice.",
  city: "Surat, Gujarat",
  email: "hello@logicminds.in",
  phone: "+91 00000 00000", // TODO: real number
  whatsapp: "910000000000", // TODO: real WhatsApp number, digits only with country code
  address: "Surat, Gujarat, India",
  mapUrl: "https://maps.google.com/?q=Surat,Gujarat",
  url: "https://logicminds.in",
  hours: { days: [1, 2, 3, 4, 5, 6], open: 10, close: 19, label: "Mon to Sat, 10 am to 7 pm" },
  // Only entries with a url are shown.
  social: [
    { label: "Instagram", url: "" },
    { label: "LinkedIn", url: "" },
    { label: "Facebook", url: "" },
  ],
};

function isPlaceholderNumber(value) {
  const local = String(value || "").replace(/\D/g, "").replace(/^91/, "");
  return !local || /^0+$/.test(local);
}

export const hasPhone = !isPlaceholderNumber(site.phone);
export const hasWhatsApp = !isPlaceholderNumber(site.whatsapp);
export const socialLinks = site.social.filter((s) => s.url);

export const nav = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "projects", label: "Projects" },
  { id: "process", label: "Process" },
  { id: "contact", label: "Contact" },
];
