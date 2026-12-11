import records from "./nearbyPlaces.json";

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
  visitSource?: string;
  coordinates?: string;
}

export const nearbyPlaces: NearbyPlace[] = records;
export const nearbyPath = (slug: string) => `/nearby/${slug}/`;
export const mapPath = (place: NearbyPlace) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.coordinates || `${place.name} ${place.address || `新潟県十日町市 ${place.area}`}`)}`;
