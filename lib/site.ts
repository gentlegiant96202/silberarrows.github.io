export const googleBusiness = {
  name: "SilberArrows - Mercedes-Benz Service Centre",
  cid: "11611903972070946457",
  placeId: "ChIJF3QahH1pXz4RmXY83SPFJaE",
};

export const showroomBusiness = {
  name: "SilberArrows - Mercedes-Benz Showroom & Leasing",
  cid: "5134195628213967468",
  placeId: "ChIJC6KlzbppXz4RbJoOw7hTQEc",
  geo: { lat: 25.1458245, lng: 55.2299576 },
  url: "https://www.silberarrows.com",
};

export const WHATSAPP_PREFILL_EN =
  "Hello SilberArrows, I have an enquiry regarding my Mercedes-Benz.";

const WHATSAPP_PREFILL_URL_EN =
  "https://wa.me/97143805515?text=" + encodeURIComponent(WHATSAPP_PREFILL_EN);

export const site = {
  name: "SilberArrows",
  fullName: "SilberArrows Mercedes-Benz Service",
  tagline: "Exclusive Automotive Excellence",
  url: "https://mercedes-benz.silberarrows.com",
  established: 2011,
  address: {
    line1: "Al Manara Street",
    line2: "Al Quoz, Dubai",
    country: "United Arab Emirates",
    short: "Al Manara St, Al Quoz, Dubai",
  },
  phone: "+971 4 380 5515",
  phoneTel: "tel:+97143805515",
  whatsapp: WHATSAPP_PREFILL_URL_EN,
  /** Contact modal's direct WhatsApp button — shares the same clean enquiry message. */
  whatsappDirect: WHATSAPP_PREFILL_URL_EN,
  hours: "Monday to Saturday: 8:00 AM - 6:00 PM · Sunday: Closed",
  reviews: {
    rating: "4.8",
    count: "534",
    url: "https://www.google.com/search?q=silberarrows+dubai+reviews",
  },
  geo: { lat: 25.1460083, lng: 55.2301848 },
  googleMaps: {
    profile: `https://maps.google.com/?cid=${googleBusiness.cid}`,
    placeUrl: `https://www.google.com/maps/place/?q=place_id:${googleBusiness.placeId}`,
    directions: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(googleBusiness.name)}&destination_place_id=${googleBusiness.placeId}`,
    /** Only the CID form resolves to the business card; `q=place_id:` renders a blank map. */
    embed: `https://www.google.com/maps?cid=${googleBusiness.cid}&output=embed`,
    locatorPlusApiKey: "AIzaSyAUJ4m4SbslffwgnN6dAPGk4Ecq-1g2Rtw",
    locatorPlusIframe:
      "https://storage.googleapis.com/maps-solutions-q08c7tkayj/locator-plus/z0nb/locator-plus.html",
  },
  stats: [
    { value: "15+", label: "Years Experience" },
    { value: "10,000+", label: "Vehicles Serviced" },
    { value: "100%", label: "Genuine Parts" },
  ],
  badges: [
    "12 Month Warranty on Parts & Labour",
    "Free Collection & Delivery",
  ],
};

export type NavLink = {
  href: string;
  label: string;
};

export type NavItem = NavLink & {
  /** Draws a small pulsing silver dot after the label (promotional entries). */
  highlight?: boolean;
  /**
   * Second-level links. On desktop they open in a dropdown under the parent
   * (the parent itself stays a link); on mobile they render nested beneath it.
   */
  children?: NavLink[];
};

export const nav: NavItem[] = [
  { href: "/", label: "Home" },
  {
    href: "/services",
    label: "Services",
    children: [
      { href: "/service-pricing", label: "Service Pricing" },
      { href: "/service-contracts", label: "Service Contracts" },
      { href: "/extended-warranty", label: "Extended Warranty" },
      {
        href: "/services/pre-purchase-inspection",
        label: "Pre-Purchase Inspections",
      },
    ],
  },
  { href: "/offers", label: "Offers", highlight: true },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

/** Every nav link in reading order, children directly after their parent. */
export function flattenNav(items: NavItem[] = nav): NavLink[] {
  return items.flatMap(({ href, label, children }) => [
    { href, label },
    ...(children ?? []),
  ]);
}
