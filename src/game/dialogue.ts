/**
 * Dialogue scripts (Taglish) + the dialogue runner store. A script is a list
 * of nodes; a node may offer choices that jump to another node or trigger an
 * action (open a panel, give an item...). Movement is frozen while talking.
 */
import { create } from 'zustand';
import { playerState } from '@/engine/playerState';
import { sfx } from '@/audio/sfx';
import { forTouch } from '@/ui/touchText';

export interface DialogueChoice {
  text: string;
  next?: string;
  action?: string;
}

export interface DialogueNode {
  id: string;
  speaker: string;
  text: string;
  choices?: DialogueChoice[];
  next?: string;
  /** Last node of a branch: closes the dialogue when advanced. */
  end?: boolean;
  /** Portrait accent color. */
  color?: string;
}

export interface DialogueScript {
  id: string;
  nodes: DialogueNode[];
}

const C = { lola: '#8e6ad8', nena: '#ff7aa8', kanor: '#e23b3b', jun: '#2b2b30', tarsi: '#a7825f', bing: '#ff8a3d' };

export const DIALOGUES: Record<string, DialogueScript> = {
  tomas: {
    id: 'tomas',
    nodes: [
      { id: 'a', speaker: 'Don Tomas', color: '#8a5a3a', text: 'Buenos días, iho! Ako si Don Tomas, escribano ng Ayuntamiento. Aba, nakapasok ka sa Puerta Real kahit wala nang tulay!' },
      { id: 'b', speaker: 'Don Tomas', color: '#8a5a3a', text: 'May problema tayo: nawala ang fuente sa gitna ng Plaza de Roma! May kapareho ito sa Plaza San Luis, sa tapat ng San Agustin. Kunan mo at ilagay dito sa pedestal.' },
      { id: 'c', speaker: 'Don Tomas', color: '#8a5a3a', text: 'Ang Liwanag Portal? Nasa ibabaw ng Baluarte de Santa Barbara, sa loob ng Fuerte de Santiago. Gumuho ang hagdan nito... pero kasing-taas nito ang hagdan ng tore sa tabi ng Puerta Real.' },
      { id: 'd', speaker: 'Don Tomas', color: '#8a5a3a', text: 'At kung may oras ka, sundan mo ang mga yapak ni Rizal mula sa Fuerte. Bawat lugar na dinaanan niya ay may kuwento.' },
    ],
  },
  'tomas-fuente': {
    id: 'tomas-fuente',
    nodes: [
      { id: 'a', speaker: 'Don Tomas', color: '#8a5a3a', text: 'Ang fuente, iho! Nasa Plaza San Luis ang kapareho, sa tapat ng San Agustin Church. Sundan mo lang ang ilaw.' },
      { id: 'b', speaker: 'Don Tomas', color: '#8a5a3a', text: 'Kunan mo nang buo, tapos humarap ka sa kumikinang na bilog sa pedestal at ilagay ang litrato.' },
    ],
  },
  'tomas-salamat': {
    id: 'tomas-salamat',
    nodes: [
      { id: 'a', speaker: 'Don Tomas', color: '#8a5a3a', text: '¡Magnífico! Bumalik ang fuente ng Plaza de Roma! Ang galing mo, iho. Salamat sa litrato!' },
      { id: 'b', speaker: 'Don Tomas', color: '#8a5a3a', text: 'Ngayon, ang Liwanag Portal: nasa ibabaw ng Baluarte de Santa Barbara sa Fort Santiago. Pero nawawala ang tulay papasok sa Fuerte! May lumang larawan nito sa dulo ng Calle de Santiago.' },
      { id: 'c', speaker: 'Don Tomas', color: '#8a5a3a', text: 'At tandaan: gumuho ang hagdan ng baluarte, pero kasing-taas nito ang Torre ng Puerta Real.' },
    ],
  },
  'tomas-tapos': {
    id: 'tomas-tapos',
    nodes: [{ id: 'a', speaker: 'Don Tomas', color: '#8a5a3a', text: 'Buhay na ulit ang Intramuros dahil sa iyo. Bumalik ka kahit kailan, iho. ¡Hasta luego!' }],
  },
  'tess-yapak': {
    id: 'tess-yapak',
    nodes: [
      { id: 'a', speaker: 'Ate Tess', color: '#2f6fdb', text: 'Mabuhay! Ako si Ate Tess, tour guide ng Intramuros. Gusto mo bang sundan ang Mga Yapak ni Rizal?' },
      { id: 'b', speaker: 'Ate Tess', color: '#2f6fdb', text: 'Ang mga gintong yapak sa lupa ang daang nilakad niya. May anim na hinto: Yapak 1 hanggang 6. Sa bawat hinto, may kuwento at may lugar na kukunan mo ng litrato.' },
      { id: 'c', speaker: 'Ate Tess', color: '#2f6fdb', text: 'Sa huling hinto sa silangang muralla, may lumang litrato ni Lola ng garita. Ibalik mo ang gumuhong garita, tapos bumalik ka sa akin!' },
    ],
  },
  'tess-salamat': {
    id: 'tess-salamat',
    nodes: [{ id: 'a', speaker: 'Ate Tess', color: '#2f6fdb', text: 'Ang galing mo! Nasundan mo ang lahat ng yapak at naibalik pa ang garita. Salamat sa mga litrato! Heto ang gantimpala mo.' }],
  },
  'yapak-1': { id: 'yapak-1', nodes: [{ id: 'a', speaker: 'Yapak 1/6 · Ang Selda ni Rizal', color: '#c9962e', text: 'Disyembre 1896: dito sa Fuerte de Santiago ikinulong si Dr. José Rizal. Dito niya isinulat ang Mi Último Adiós. Kunan ang Rizal Shrine.' }] },
  'yapak-2': { id: 'yapak-2', nodes: [{ id: 'a', speaker: 'Yapak 2/6 · Ang Pintuan ng Fuerte', color: '#c9962e', text: 'Disyembre 30, 1896, madaling-araw: lumabas si Rizal sa pintuang ito. Kunan ang Fort Santiago Gate.' }] },
  'yapak-3': { id: 'yapak-3', nodes: [{ id: 'a', speaker: 'Yapak 3/6 · Calle de Santiago', color: '#c9962e', text: 'Tahimik niyang nilakad ang mga kalye ng Intramuros, kasama ang mga bantay. Sundan ang yapak papunta sa Katedral.' }] },
  'yapak-4': { id: 'yapak-4', nodes: [{ id: 'a', speaker: 'Yapak 4/6 · Sa Harap ng Katedral', color: '#c9962e', text: 'Dumaan siya malapit sa Katedral ng Maynila, ang puso ng lumang lungsod. Kunan ang Manila Cathedral.' }] },
  'yapak-5': { id: 'yapak-5', nodes: [{ id: 'a', speaker: 'Yapak 5/6 · San Agustin', color: '#c9962e', text: 'Ang San Agustin, ang pinakamatandang simbahang bato sa Maynila, ay saksi sa kasaysayan ng bayan. Kunan ang San Agustin Church.' }] },
  'yapak-6': { id: 'yapak-6', nodes: [{ id: 'a', speaker: 'Yapak 6/6 · Ang Muralla sa Silangan', color: '#c9962e', text: 'Mula sa muralla, tanaw ang Bagumbayan, kung saan siya binaril at naging bayani. Kunin ang lumang litrato ng garita at ibalik ito.' }] },
  'ilo-tulay': {
    id: 'ilo-tulay',
    nodes: [
      { id: 'a', speaker: 'Manong Ilo', color: '#8a5a3a', text: 'Naku, apo! Gumuho ang tulay ng kalesa noong bagyo. Malakas ang agos, kaya hindi puwedeng lumangoy.' },
      { id: 'b', speaker: 'Manong Ilo', color: '#8a5a3a', text: 'Pero may lumang litrato ang Lola mo ng tulay noong 1958, nandiyan sa poster stand. Kunin mo (E).' },
      { id: 'c', speaker: 'Manong Ilo', color: '#8a5a3a', text: 'Lumang litrato iyan, kaya pindutin ang C para gamitin ang Lumang Litrato lens. Tumayo sa kumikinang na bilog at ilagay!' },
    ],
  },
  'bitoy-calle': {
    id: 'bitoy-calle',
    nodes: [
      { id: 'a', speaker: 'Ka Bitoy', color: '#5e3a24', text: 'Magandang hapon! Nakita mo ba? Isang Tikbalang ang naligaw dito kagabi, at sa galit niya, pinunit niya ang isang bahagi ng Calle Crisologo!' },
      { id: 'b', speaker: 'Ka Bitoy', color: '#5e3a24', text: 'Hindi ka makakadaan papuntang Plaza Salcedo. Pero heto: may lumang litrato ako ng kalye sa poster stand sa tapat ng tindahan ko.' },
      { id: 'c', speaker: 'Ka Bitoy', color: '#5e3a24', text: 'Ibalik mo ang kalye, at baka makauwi na rin ang Tikbalang sa bundok.' },
    ],
  },
  'kapitana-salamat': {
    id: 'kapitana-salamat',
    nodes: [
      { id: 'a', speaker: 'Kapitana Rosa', color: '#c8553d', text: 'Ang ganda ng litrato ng kalesa! Ipapa-print ko ito para sa poster ng pista. Salamat!' },
      { id: 'b', speaker: 'Kapitana Rosa', color: '#c8553d', text: 'Ang Liwanag Portal? Nasa tuktok ng burol ng Bantay, sa tabi ng kampanaryo. Pero gumuho ang gitna ng hagdan... Si Aling Cora sa paanan ng hagdan ay may postcard nito!' },
    ],
  },
  'cora-hagdan': {
    id: 'cora-hagdan',
    nodes: [
      { id: 'a', speaker: 'Aling Cora', color: '#2bb673', text: 'Gumuho ang gitna ng hagdan ng Bantay noong lindol. Pero tingnan mo ang postcard ko: kuha ito mula mismo sa hagdan, noong buo pa!' },
      { id: 'b', speaker: 'Aling Cora', color: '#2bb673', text: 'Kunin mo sa stand (E), umakyat hanggang sa may sira, humarap pataas at ilagay. Kapag naging berde ang frame, tama ang puwesto mo!' },
    ],
  },
  pedring: {
    id: 'pedring',
    nodes: [
      { id: 'a', speaker: 'Mang Pedring', color: '#8a5a3a', text: 'Ito ang Pagburnayan! Dito ginagawa ang burnay, ang mga bangang luwad ng Vigan, sa loob ng mahabang pugon na parang dragon.' },
      { id: 'b', speaker: 'Mang Pedring', color: '#8a5a3a', text: 'Puwede mo bang kunan ng litrato ang pugon at ang mga burnay? Ipakita mo sa akin ang litrato ng mga burnay, gusto kong itago!' },
    ],
  },
  'ambo-banaue': {
    id: 'ambo-banaue',
    nodes: [
      { id: 'a', speaker: 'Mang Ambo', color: '#7cc04b', text: 'Magandang araw, iho! Gumuho ang hanging bridge noong bagyo, kaya hindi kami makatawid sa palayan.' },
      { id: 'b', speaker: 'Mang Ambo', color: '#7cc04b', text: 'May lumang litrato ng tulay si Manong Lito sa stand niya. At kung makunan mo ang kalabaw kong si Bantay, ipakita mo sa akin!' },
    ],
  },
  'pining-palayan': {
    id: 'pining-palayan',
    nodes: [
      { id: 'a', speaker: 'Aling Pining', color: '#c8553d', text: 'Naku! Gumuho ang dalawang palayan at ang hagdan sa landslide. Hindi na tayo makaakyat!' },
      { id: 'b', speaker: 'Aling Pining', color: '#c8553d', text: 'Pero may lumang litrato ako ng palayan bago gumuho, nandiyan sa stand. Tumayo ka sa harap ng guho at ilagay ito!' },
    ],
  },
  'apo-patubig': {
    id: 'apo-patubig',
    nodes: [
      { id: 'a', speaker: 'Apo Dulnuan', color: '#c9362e', text: 'Mabuhay, apo. Nakarating ka sa pinakamataas na palayan. Ang patubig na ito ang nagdadala ng tubig mula sa bundok.' },
      { id: 'b', speaker: 'Apo Dulnuan', color: '#c9362e', text: 'Pero nasira ang isang bahagi ng daluyan sa gilid ng bangin, kaya hindi na rin madaanan papuntang nayon at portal.' },
      { id: 'c', speaker: 'Apo Dulnuan', color: '#c9362e', text: 'Heto ang lumang litrato ng patubig, nasa stand. Maglakad sa daluyan hanggang sa sira, humarap sa unahan at ilagay.' },
    ],
  },
  'liza-bohol': {
    id: 'liza-bohol',
    nodes: [
      { id: 'a', speaker: 'Ranger Liza', color: '#2fae66', text: 'Mabuhay! Ako si Ranger Liza. Dalawang batang tarsier ang naiwan sa kabila: isa sa gubat ng Tarsier Sanctuary, at isa sa viewing deck ng Chocolate Hills.' },
      { id: 'b', speaker: 'Ranger Liza', color: '#2fae66', text: 'Pero gumuho ang tulay sa ilog. Heto, ang laruan kong tulay sa mesa! Kunan mo gamit ang Zoom lens sa 3×, at ilagay sa pampang. Magiging higante ito!' },
    ],
  },
  tess: {
    id: 'tess',
    nodes: [
      { id: 'a', speaker: 'Ate Tess', color: '#2f6fdb', text: 'Mabuhay! Ako si Ate Tess, tour guide ng Intramuros. Pero naku, may problema tayo...' },
      { id: 'b', speaker: 'Ate Tess', color: '#2f6fdb', text: 'Nawala ang fuente sa gitna ng plaza! May kapareho nito sa Plaza Roma, sa kanang sulok. Kunan mo ng litrato at ilagay dito sa pedestal!' },
      { id: 'c', speaker: 'Ate Tess', color: '#2f6fdb', text: 'At ang Liwanag Portal? Nasa ibabaw ng balwarte. Wala nang hagdan doon... pero may hagdang bato sa kaliwang pader. Alam mo na ang gagawin!' },
    ],
  },
  ambo: {
    id: 'ambo',
    nodes: [
      { id: 'a', speaker: 'Mang Ambo', color: '#7cc04b', text: 'Magandang araw, iho! Nasira ang patubig sa ikalawang palayan, at gumuho ang hagdan sa ikatlo.' },
      { id: 'b', speaker: 'Mang Ambo', color: '#7cc04b', text: 'May ekstrang daluyan ng tubig sa unang palayan. At kung may litrato ka ng kalabaw ko, ipakita mo sa akin — gusto ko \'yang ipa-frame!' },
    ],
  },
  liza: {
    id: 'liza',
    nodes: [
      { id: 'a', speaker: 'Ranger Liza', color: '#2fae66', text: 'Salamat at dumating ka! Tatlong batang tarsier ang na-stranded: isa sa isla sa lawa, isa sa kuweba na natakpan ng bato, at isa sa mataas na bato.' },
      { id: 'b', speaker: 'Ranger Liza', color: '#2fae66', text: 'Gamitin mo ang Zoom lens (C). Mag-scroll habang nakataas ang kamera — ang maliit na bagay ay lalaki kapag inilagay mo! Subukan mo ang laruan kong tulay sa mesa.' },
    ],
  },
  kapitana: {
    id: 'kapitana',
    nodes: [
      { id: 'a', speaker: 'Kapitana Rosa', color: '#c8553d', text: 'Ay, salamat at nakarating ka! Ang pista ng Vigan ay mamayang gabi, pero kulang pa tayo ng kalesa para sa parada.' },
      { id: 'b', speaker: 'Kapitana Rosa', color: '#c8553d', text: 'Kung may litrato ka ng kalesa, hawakan mo at ipakita sa akin! Ipapa-print ko para sa poster ng pista.' },
    ],
  },
  celso: {
    id: 'celso',
    nodes: [
      { id: 'a', speaker: 'Kapitan Celso', color: '#ff8a3d', text: "Iho! Pumutok ang Mayon! Lahat kami ay papunta sa simbahan sa burol, ang evacuation center." },
      { id: 'b', speaker: 'Kapitan Celso', color: '#ff8a3d', text: "Pero tinangay ng lahar ang tulay, at tinabunan ng lava ang kalsada papuntang Cagsawa. May mga lumang litrato ng mga ito, sa mga stand sa tabi ng daan." },
      { id: 'c', speaker: 'Kapitan Celso', color: '#ff8a3d', text: "Ang kamera mo... kaya nitong ibalik ang nawala? Tumayo ka kung saan kinunan ang litrato at ilagay mo!" },
      { id: 'd', speaker: 'Kapitan Celso', color: '#ff8a3d', text: "At sa Cagsawa, may Nuno sa punso sa harap ng kampanaryo. Magpaalam ka muna (\"Tabi-tabi po!\") bago ka kumuha ng litrato doon." },
    ],
  },
  islaw: {
    id: 'islaw',
    nodes: [
      { id: 'a', speaker: 'Mang Islaw', color: '#2bc4b4', text: 'Magandang araw! Ako ang bangkero dito. Ihahatid kita sa loob ng ilog, hanggang sa silid ng balete.' },
      { id: 'b', speaker: 'Mang Islaw', color: '#2bc4b4', text: 'Pero sobrang dilim sa loob! Ang Flash lens mo — kumuha ka ng litrato habang maliwanag pa dito, kahit langit lang. Dadalhin nito ang sikat ng araw.' },
    ],
  },
  kapre: {
    id: 'kapre',
    nodes: [
      { id: 'a', speaker: 'Ang Kapre', color: '#4a6a3a', text: 'Hmmm... isang tao? Matagal na akong walang bisita sa ilalim ng lupa.' },
      { id: 'b', speaker: 'Ang Kapre', color: '#4a6a3a', text: 'Nakulong ako sa lumang litrato ng punong ito. Hindi ko na nakikita ang mga alitaptap na dati kong kasama tuwing gabi...' },
      { id: 'c', speaker: 'Ang Kapre', color: '#4a6a3a', text: 'May mga alitaptap daw sa kabila ng malalim na tubig. Kung maipapakita mo sila sa akin, hihilahin ko ang mga ugat na humaharang sa daan mo.' },
    ],
  },
  joy: {
    id: 'joy',
    nodes: [
      { id: 'a', speaker: 'Ate Joy', color: '#ff7aa8', text: 'Hello, suki! Ang ganda ng Boracay, ano? Pero high tide ngayon, kaya lubog ang sandbar papunta sa isla.' },
      { id: 'b', speaker: 'Ate Joy', color: '#ff7aa8', text: 'Tuwing paglubog ng araw, bumababa ang tubig. Kunin mo ang postcard ko ng sunset — sabi ng mga matatanda, nagdadala raw ito ng dapithapon!' },
    ],
  },
  'kanor-rush': {
    id: 'kanor-rush',
    nodes: [
      { id: 'a', speaker: 'Mang Kanor', color: C.kanor, text: "Boss! Huling biyahe na natin 'to: Plaza Liwanag! Hinihintay ka raw doon ni Lola." },
      { id: 'b', speaker: 'Mang Kanor', color: C.kanor, text: 'Pero sira ang tulay sa Pasig at grabe ang trapik. Habang umaandar tayo, gamitin mo ang kamera mo, ha? Ako na ang bahala sa manibela!' },
    ],
  },
  'lola-intro': {
    id: 'lola-intro',
    nodes: [
      { id: 'a', speaker: 'Lola Remy', color: C.lola, text: 'Apo! Nandito ka na rin. Halika, may ibibigay ako sa \'yo.' },
      { id: 'b', speaker: 'Lola Remy', color: C.lola, text: 'Ito ang kamera ko noong kabataan ko. Hindi ito ordinaryong kamera, apo — kapag inilagay mo ang litrato, nagiging totoo ang laman nito!' },
      { id: 'c', speaker: 'Lola Remy', color: C.lola, text: 'Pero nakakalat na ang mga litrato ko sa buong kapuluan... at may mga espiritung nakakulong sa ilan. Matutulungan mo ba ako?' },
      {
        id: 'd',
        speaker: 'Lola Remy',
        color: C.lola,
        text: 'Sumakay ka sa jeep ni Mang Kanor sa terminal. Si Tarsi ang sasama sa \'yo. Ano, handa ka na?',
        choices: [
          { text: 'Opo, Lola! Kaya ko \'to!', next: 'yes' },
          { text: 'Pwede po bang ikuwento ulit?', action: 'church' },
        ],
      },
      { id: 'yes', end: true, speaker: 'Tarsi', color: C.tarsi, text: 'Eeek! (Tumalon-talon si Tarsi sa balikat mo. Mukhang excited siya!)' },
    ],
  },
  'lola-again': {
    id: 'lola-again',
    nodes: [
      {
        id: 'a',
        speaker: 'Lola Remy',
        color: C.lola,
        text: 'O, apo! Kumusta ang paglalakbay? Ilang pahina na ng album ang naibalik mo?',
        choices: [
          { text: 'Tingnan ang kuwento at save', action: 'church' },
          { text: 'Mano po, Lola!', next: 'mano' },
          { text: 'Aalis na po ako', next: 'bye' },
        ],
      },
      { id: 'mano', end: true, speaker: 'Lola Remy', color: C.lola, text: 'Kaawaan ka ng Diyos, apo. Ingat ka palagi.' },
      { id: 'bye', end: true, speaker: 'Lola Remy', color: C.lola, text: 'Sige, ingat! Huwag kalimutang kumain, ha?' },
    ],
  },
  kanor: {
    id: 'kanor',
    nodes: [
      {
        id: 'a',
        speaker: 'Mang Kanor',
        color: C.kanor,
        text: 'Uy, boss! Biyaheng kapuluan tayo ngayon. Saan tayo?',
        choices: [
          { text: 'Sakay na po!', action: 'terminal' },
          { text: 'Mamaya na lang po', next: 'later' },
        ],
      },
      { id: 'later', end: true, speaker: 'Mang Kanor', color: C.kanor, text: 'Sige, dito lang ako. Huwag mong kalimutan ang bayad, ha! Hehe.' },
    ],
  },
  nena: {
    id: 'nena',
    nodes: [
      {
        id: 'a',
        speaker: 'Aling Nena',
        color: C.nena,
        text: 'Suki! Ano\'ng hanap mo? May film, may frame, may kendi... teka, may utang ka pa ba?',
        choices: [
          { text: 'Patingin po ng paninda', action: 'store' },
          { text: 'Wala po, salamat!', next: 'bye' },
        ],
      },
      { id: 'bye', end: true, speaker: 'Aling Nena', color: C.nena, text: 'Sige, balik ka ha! Ikaw pa, suki kita.' },
    ],
  },
  jun: {
    id: 'jun',
    nodes: [
      {
        id: 'a',
        speaker: 'Kuya Jun',
        color: C.jun,
        text: 'Pare! Ang ganda ng lighting ngayon. Gusto mo bang mag-ayos ng porma? Pati si Tarsi, may bagong damit!',
        choices: [
          { text: 'Sige, ayusin natin!', action: 'studio' },
          { text: 'Next time na lang', next: 'bye' },
        ],
      },
      { id: 'bye', end: true, speaker: 'Kuya Jun', color: C.jun, text: 'Okay! Smile ka palagi, ha? Lighting is everything.' },
    ],
  },
  bing: {
    id: 'bing',
    nodes: [
      {
        id: 'a',
        speaker: 'Ate Bing',
        color: C.bing,
        text: 'Welcome sa Album Gallery! Dito naka-display ang lahat ng litrato mo. Gusto mo bang tingnan?',
        choices: [
          { text: 'Tingnan ang album', action: 'album' },
          { text: 'Mamaya na po', next: 'bye' },
        ],
      },
      { id: 'bye', end: true, speaker: 'Ate Bing', color: C.bing, text: 'Sige! Bukas kami palagi.' },
    ],
  },
};

interface DialogueState {
  script: DialogueScript | null;
  nodeId: string | null;
  /** Called when a choice with an action is picked. */
  onAction: ((action: string) => void) | null;
  start: (id: string, onAction?: (action: string) => void) => void;
  advance: () => void;
  choose: (i: number) => void;
  close: () => void;
}

export const useDialogue = create<DialogueState>()((set, get) => ({
  script: null,
  nodeId: null,
  onAction: null,
  start: (id, onAction) => {
    const raw = DIALOGUES[id];
    if (!raw) return;
    // Phones: "Pindutin ang C..." becomes the matching on-screen button.
    const script = { ...raw, nodes: raw.nodes.map((n) => ({ ...n, text: forTouch(n.text), choices: n.choices?.map((c) => ({ ...c, text: forTouch(c.text) })) })) };
    playerState.frozen = true;
    set({ script, nodeId: script.nodes[0].id, onAction: onAction ?? null });
  },
  advance: () => {
    const { script, nodeId } = get();
    if (!script) return;
    const i = script.nodes.findIndex((n) => n.id === nodeId);
    const node = script.nodes[i];
    if (node.choices?.length) return;
    sfx.click();
    const next = node.end ? undefined : node.next ?? script.nodes[i + 1]?.id;
    if (!next) get().close();
    else set({ nodeId: next });
  },
  choose: (ci) => {
    const { script, nodeId, onAction } = get();
    const node = script?.nodes.find((n) => n.id === nodeId);
    const c = node?.choices?.[ci];
    if (!c) return;
    sfx.select();
    if (c.next) {
      set({ nodeId: c.next });
    } else {
      get().close();
      if (c.action) onAction?.(c.action);
    }
  },
  close: () => {
    playerState.frozen = false;
    set({ script: null, nodeId: null, onAction: null });
  },
}));
