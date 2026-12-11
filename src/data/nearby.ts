import records from "./nearbyPlaces.json";

interface VisitQuestion {
  question: string;
  answer: string;
}

interface NearbyPlace {
  slug: string;
  name: string;
  area: string;
  kind: string;
  summary: string;
  highlight: string;
  history?: string;
  tip: string;
  route: string;
  photo: string;
  source: string;
  photoSource: string;
  image: string;
  address: string;
  access: string;
  hours: string;
  price: string;
  parking: string;
  contact: string;
  operator?: string;
  operatorSource?: string;
  operatorRole?: string;
  visitSource?: string;
  coordinates?: string;
  gallery?: { image: string; source: string; alt: string }[];
  visitFaq?: VisitQuestion;
  guide?: {
    detail: string;
    walk: string[];
    faq: VisitQuestion;
  };
}

export const nearbyPlaces: NearbyPlace[] = records;
export const nearbyPath = (slug: string) => `/nearby/${slug}/`;
const googleMapsSearch = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export const mapPath = (place: NearbyPlace) =>
  googleMapsSearch(`${place.name} ${place.address || `新潟県十日町市 ${place.area}`}`);

export const coordinateMapPath = (place: NearbyPlace) =>
  place.coordinates ? googleMapsSearch(place.coordinates) : undefined;
