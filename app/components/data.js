// Every photo below was checked by eye on a contact sheet (Unsplash IDs).
// Swap the ids for the salon's own photography before launch.
export const U = (id, w = 1400, h) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ""}&q=80`;

// A unisex pair: one women's look, one men's cut.
export const HERO_IMGS = [
  { id: "photo-1522337360788-8b13dee7a37e", alt: "Long glossy waves after a blow-dry" },
  { id: "photo-1593702275687-f8b402bf1fb5", alt: "Barber finishing a fresh skin fade with clippers" },
];

export const PILLS = {
  room: { id: "photo-1633681926035-ec1ac984418a", alt: "Salon floor with round mirrors and black styling chairs" },
  cut: { id: "photo-1599351431202-1e0f0137899a", alt: "Barber lining up a fade with a razor" },
  colour: { id: "photo-1607779097040-26e80aa78e66", alt: "Pastel pink and blue manicure" },
};

export const SERVICES = [
  {
    name: "Haircuts",
    desc: "Precision cuts for every length and texture, finished with a wash and style.",
    id: "photo-1622286342621-4bd786c2447c",
    alt: "Stylist cutting a client's curly hair",
  },
  {
    name: "Hair Styling",
    desc: "Blow-dries, texture and occasion styling, for short hair or long.",
    id: "photo-1605497788044-5a32c7078486",
    alt: "Barber blow-drying a client's hair",
  },
  {
    name: "Hair Colour",
    desc: "Global colour, highlights and balayage, mixed to suit your skin tone.",
    id: "photo-1492106087820-71f1a00d2b11",
    alt: "Lavender-toned wavy hair",
  },
  {
    name: "Hair Spa",
    desc: "Deep-conditioning rituals that bring dry or coloured hair back to life.",
    id: "photo-1634449571010-02389ed0f9b0",
    alt: "Hair being washed at a salon basin",
  },
  {
    name: "Beard Grooming",
    desc: "Shaping, line-ups and hot-towel shaves for a clean, sharp finish.",
    id: "photo-1503951914875-452162b0f3f1",
    alt: "Barber shaping a beard with a razor",
  },
  {
    name: "Beauty Treatments",
    desc: "Facials, clean-ups, nails and makeup for a fresh, rested look.",
    id: "photo-1616394584738-fc6e612e71b9",
    alt: "Client relaxing with a face mask during a facial",
  },
];

// Balanced: two women's looks, two men's grooming shots, three spaces/tools.
export const GALLERY = [
  { id: "photo-1633681926022-84c23e8cb2d6", alt: "Bright salon floor with marble and mirrors" },
  { id: "photo-1562322140-8baeececf3df", alt: "Stylist blow-drying a client's hair" },
  { id: "photo-1517832606299-7ae9b720a186", alt: "Barber trimming a beard with scissors" },
  { id: "photo-1519699047748-de8e457a634e", alt: "Voluminous natural curls" },
  { id: "photo-1621605815971-fbc98d665033", alt: "Clippers, shears and a comb laid out on the counter" },
  { id: "photo-1532710093739-9470acff878f", alt: "Shaving lather brushed onto a full beard" },
  { id: "photo-1595944024804-733665a112db", alt: "White salon interior with styling stations" },
];

export const CONTACT = {
  phone: "+91 91082 23098",
  tel: "+919108223098",
  address1: "4th Floor, Veer Vimal Complex",
  address2: "Neeladri Nagar, Electronic City Phase 1",
  city: "Bengaluru 560100",
  hours: "Open every day until 8 PM",
  instagram: "pinkkbluuelounge",
  maps:
    "https://www.google.com/maps/search/?api=1&query=Veer+Vimal+Complex+Neeladri+Nagar+Electronic+City+Phase+1+Bengaluru",
};

export const NAV_LINKS = [
  ["Home", "home"],
  ["About", "#about"],
  ["Services", "#services"],
  ["Gallery", "#gallery"],
  ["Contact", "#contact"],
];
