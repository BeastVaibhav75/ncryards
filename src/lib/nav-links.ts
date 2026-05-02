/** Query-string URLs for property browse (categories match Mongoose enum). */

export const NAV_RENTAL_ITEMS = [
  { label: "PG", href: "/properties?listingType=RENT&category=PG" },
  { label: "Flat", href: "/properties?listingType=RENT&category=FLAT" },
  { label: "House", href: "/properties?listingType=RENT&category=HOUSE" },
  { label: "Land", href: "/properties?listingType=RENT&category=PLOT" },
  { label: "Commercials", href: "/properties?listingType=RENT&category=COMMERCIAL" },
] as const;

export const NAV_PURCHASE_ITEMS = [
  { label: "Flat", href: "/properties?listingType=BUY&category=FLAT" },
  { label: "House", href: "/properties?listingType=BUY&category=HOUSE" },
  { label: "Land", href: "/properties?listingType=BUY&category=PLOT" },
  { label: "Commercials", href: "/properties?listingType=BUY&category=COMMERCIAL" },
] as const;

export const NAV_FLATMATE_ITEMS = [
  { label: "Male", href: "/properties?listingType=RENT&category=PG&flatmate=male" },
  { label: "Female", href: "/properties?listingType=RENT&category=PG&flatmate=female" },
  { label: "Co-living", href: "/properties?listingType=RENT&category=PG&flatmate=coliving" },
] as const;
