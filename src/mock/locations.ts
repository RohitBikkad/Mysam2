import type { Locality } from "./types";

export interface LocalityMeta {
  name: Locality;
  city: "Thane" | "Mumbai" | "Navi Mumbai";
  pincode: string;
  popularHubs: string[];
  mapX: number; // % coordinate for illustrative Thane-Mumbai map
  mapY: number;
}

export const LOCALITIES: LocalityMeta[] = [
  {
    name: "Thane West",
    city: "Thane",
    pincode: "400601",
    popularHubs: ["Upvan Lake", "Vartak Nagar", "Majiwada", "Wagle Estate"],
    mapX: 62,
    mapY: 22,
  },
  {
    name: "Ghodbunder Road",
    city: "Thane",
    pincode: "400615",
    popularHubs: ["Hiranandani Estate", "Kasarvadavali", "Manpada"],
    mapX: 54,
    mapY: 11,
  },
  {
    name: "Powai",
    city: "Mumbai",
    pincode: "400076",
    popularHubs: ["Hiranandani Gardens", "Chandivali", "IIT Main Gate"],
    mapX: 52,
    mapY: 42,
  },
  {
    name: "Andheri",
    city: "Mumbai",
    pincode: "400053",
    popularHubs: ["Lokhandwala", "Seven Bungalows", "Andheri East MIDC"],
    mapX: 30,
    mapY: 47,
  },
  {
    name: "Bandra",
    city: "Mumbai",
    pincode: "400050",
    popularHubs: ["Pali Hill", "Carter Road", "Bandra Kurla Complex"],
    mapX: 28,
    mapY: 66,
  },
  {
    name: "Dadar",
    city: "Mumbai",
    pincode: "400014",
    popularHubs: ["Shivaji Park", "Dadar TT", "Prabhadevi"],
    mapX: 33,
    mapY: 82,
  },
  {
    name: "Vashi",
    city: "Navi Mumbai",
    pincode: "400703",
    popularHubs: ["Sector 17", "Palm Beach Road", "Inorbit Hub"],
    mapX: 78,
    mapY: 68,
  },
];

