/**
 * Campaign worlds (jeepney routes from Plaza Silip). `levelId` is null until
 * the world is built; such worlds show as "Darating pa!" in the terminal.
 */
export interface WorldInfo {
  id: string;
  number: number;
  name: string;
  region: string;
  blurb: string;
  lens: string;
  levelId: string | null;
  color: string;
  /** World that must be completed to unlock this one. */
  requires: string | null;
}

export const WORLDS: WorldInfo[] = [
  { id: 'pagsubok', number: 0, name: 'Pagsubok: Ang Tulay', region: 'Practice', blurb: 'Subukan ang kamera ni Lola! Gumawa ng tulay gamit ang litrato.', lens: 'Standard', levelId: 'test-plaza', color: '#7cc04b', requires: null },
  { id: 'intramuros', number: 1, name: 'Intramuros', region: 'Maynila', blurb: 'Tulungan ang tour guide na ibalik ang mga nawawalang landmark.', lens: 'Standard', levelId: 'intramuros', color: '#d99a6c', requires: null },
  { id: 'banaue', number: 2, name: 'Banaue Rice Terraces', region: 'Ifugao', blurb: 'Ayusin ang patubig ng mga magsasaka sa hagdan-hagdang palayan.', lens: 'Wide & Panorama', levelId: 'banaue', color: '#7cc04b', requires: 'intramuros' },
  { id: 'bohol', number: 3, name: 'Chocolate Hills', region: 'Bohol', blurb: 'Iligtas ang mga tarsier sa tahanan ni Tarsi!', lens: 'Zoom', levelId: 'bohol', color: '#a7825f', requires: 'banaue' },
  { id: 'vigan', number: 4, name: 'Vigan', region: 'Ilocos Sur', blurb: 'Ibalik ang lumang bayan para sa pista. Ingat sa Tikbalang Loop!', lens: 'Lumang Litrato', levelId: 'vigan', color: '#c8553d', requires: 'bohol' },
  { id: 'mayon', number: 5, name: 'Bulkang Mayon', region: 'Albay', blurb: 'Takbo! Gumawa ng ligtas na daan sa ibabaw ng lava. Tabi-tabi po!', lens: 'Standard + Tabi-tabi po', levelId: 'mayon', color: '#ff8a3d', requires: 'vigan' },
  { id: 'underground', number: 6, name: 'Underground River', region: 'Palawan', blurb: 'Madilim na kuweba, bangka, at ang puno ng Kapre.', lens: 'Flash / Liwanag', levelId: 'underground', color: '#2bc4b4', requires: 'mayon' },
  { id: 'boracay', number: 7, name: 'Boracay Sunset', region: 'Aklan', blurb: 'Ang litrato ng paglubog ng araw ay nagpapabago ng alon.', lens: 'Salamin', levelId: 'boracay', color: '#ff7aa8', requires: 'underground' },
  { id: 'manila', number: 8, name: 'Manila: Jeepney Rush', region: 'Maynila', blurb: 'Ang huling biyahe. Maglagay ng litrato habang umaandar ang jeep!', lens: 'Double Exposure', levelId: 'manila', color: '#e23b3b', requires: 'boracay' },
];
