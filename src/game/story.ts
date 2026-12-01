/**
 * Story: each world's first clear restores a page of Lola Remy's album and
 * frees a spirit that was trapped in her scattered photos. Manila is the
 * finale; finishing it plays the ending.
 */
export interface StoryPage {
  levelId: string;
  title: string;
  spirit: string;
  text: string;
}

export const STORY_PAGES: StoryPage[] = [
  {
    levelId: 'intramuros',
    title: 'Pahina 1: Ang Lumang Lungsod',
    spirit: 'Ang Bantay ng Pader',
    text: 'Isang batang litratista sa Intramuros, si Lola noong 1962. Isang matandang espiritu ang nagbantay sa mga pader... at ngayon ay malaya na ulit siyang naglalakad sa mga kalye.',
  },
  {
    levelId: 'banaue',
    title: 'Pahina 2: Hagdan sa Langit',
    spirit: 'Ang Diwata ng Palay',
    text: 'Dumaloy ulit ang tubig sa mga palayan. Ang Diwata ng Palay, na nakulong sa isang lumang postcard, ay sumasayaw na sa hangin kasama ng mga uhay.',
  },
  {
    levelId: 'bohol',
    title: 'Pahina 3: Tahanan ni Tarsi',
    spirit: 'Ang Lola ng mga Tarsier',
    text: 'Dito nakilala ni Lola si Tarsi, isang maliit na tarsier na may malalaking mata. Ligtas na ang mga batang tarsier, at masayang-masaya si Tarsi.',
  },
  {
    levelId: 'vigan',
    title: 'Pahina 4: Ang Ligaw na Tikbalang',
    spirit: 'Ang Tikbalang ng Calle Crisologo',
    text: 'Hindi masama ang Tikbalang. Naligaw lang siya sa Calle Crisologo, at sa takot ay napunit niya ang kalye. Nang maibalik mo ito gamit ang lumang litrato, nakauwi na siya sa kabundukan.',
  },
  {
    levelId: 'mayon',
    title: 'Pahina 5: Ang Galit ng Bulkan',
    spirit: 'Ang Nuno sa Punso',
    text: 'Sa paanan ng Mayon, natutunan ni Lola na magpaalam: "Tabi-tabi po." Ang Nuno, na matagal nang nagtatampo, ay ngumiti rin sa wakas.',
  },
  {
    levelId: 'underground',
    title: 'Pahina 6: Ang Malungkot na Kapre',
    spirit: 'Ang Kapre ng Balete',
    text: 'Sa ilalim ng lupa, isang malungkot na Kapre ang naghintay nang napakatagal. Isang litrato lang ng mga alitaptap ang kailangan niya para maalala ang kanyang tahanan.',
  },
  {
    levelId: 'boracay',
    title: 'Pahina 7: Ang Paglubog ng Araw',
    spirit: 'Ang Diwata ng Alon',
    text: 'Paborito ni Lola ang paglubog ng araw sa puting buhangin. Sa bawat alon, naririnig niya ang tawa ng Diwata ng Alon na ngayon ay malaya nang naglalaro.',
  },
  {
    levelId: 'manila',
    title: 'Pahina 8: Ang Huling Biyahe',
    spirit: 'Ang Diwata ng Alaala',
    text: 'Ang nakaraan at ang kasalukuyan, sa iisang litrato. Napalaya mo ang huling espiritu, at buo na ulit ang album ni Lola Remy.',
  },
];

export const pageFor = (levelId: string) => STORY_PAGES.find((p) => p.levelId === levelId);

export const FINALE_LEVEL = 'manila';

export const ENDING_LINES = [
  { speaker: 'Lola Remy', text: 'Apo... buo na ulit ang album ko. Tingnan mo, bawat pahina ay may kuwento.' },
  { speaker: 'Lola Remy', text: 'Akala ko ang kamera ay para lang sa pag-alala sa nakaraan. Pero ikaw ang nagturo sa akin: ang litrato ay paraan din para makita ang ngayon.' },
  { speaker: 'Tarsi', text: 'Eeek! (Niyakap ni Tarsi ang kamera. Mukhang ayaw na niyang bitawan.)' },
  { speaker: 'Lola Remy', text: 'Sa iyo na ang kamera, apo. Marami pang lugar sa kapuluan na naghihintay ng iyong silip.' },
  { speaker: 'Mang Kanor', text: 'O, boss! Libre na ang pasahe mo habambuhay. Biyaheng kapuluan, kahit kailan mo gusto!' },
];
