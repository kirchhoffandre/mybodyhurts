import type { Group, Mesh, SphereGeometry, Texture } from 'three';

/** Everything that more than one file changes while the app runs. The values are described next to where they start out below. */
export interface State {
  lang: 'en' | 'de';
  nameIn: 'own' | 'la' | 'all';
  sex: 'm' | 'f';
  dirty: boolean;
  boneWas: number | null;
  trail: string;
  trailS: 'b' | 'l' | 'r';
  jointV: boolean;
  fascV: boolean;
  vessV: boolean;
  nervV: boolean;
  tendV: boolean;
  solo: Mesh | null;
  cutLater: number;
  move: object | null;
  hist: Record<'med' | 'alg' | 'ops', { items: { a: string; b: string }[]; none?: boolean }> | undefined;
  pins: object[];
  sel: object | null;
  isNew: boolean;
  pinGroup: Group | undefined;
  pinGeo: SphereGeometry | undefined;
  gen: object[];
  bak: number;
  haloTex: Texture | undefined;
  rimTex: Texture | undefined;
  lastTrail: string;
  tod: Record<string, number>;
  reading: string;
  pdfWait: ReturnType<typeof setTimeout> | undefined;
  shotUrl: string | undefined;
  queued: PointerEvent | null;
}

export const state: State = {
  // data/texts.js
  /** German for browsers set to German, else English, until the person chooses */
  lang: navigator.language.startsWith('de') ? 'de' : 'en',
  /** Names of body parts and conditions: in the language of the app, in Latin, or in all three */
  nameIn: 'own',

  // geometry/figure.js
  /** The model is built once, in the male shape. The female shape is a smooth change of that space, so skin, muscles, bones and
   ligaments keep fitting together. Pins are stored in the space the model was built in and therefore stay on the same spot. */
  sex: 'm',

  // scene/view.js
  /** the picture has to be drawn again */
  dirty: true,

  // scene/layers.js
  /** skeleton setting before a deep view switched it on */
  boneWas: null,
  /** one muscle chain alone with the skeleton as a faint guide; b both sides, or l / r, the side it starts on */
  trail: '',
  trailS: 'b',
  /** the skeleton with joint cartilage and see-through capsules */
  jointV: false,
  /** the fascia, see-through over the muscles */
  fascV: false,
  /** only the large blood vessels, on a faint skeleton */
  vessV: false,
  /** only the nerves, on a faint skeleton */
  nervV: false,
  /** only the tendons, without the flesh of the muscles */
  tendV: false,
  /** solo: one buried structure shown on its own, with the skeleton as a faint guide */
  solo: null,

  // scene/cut.js
  cutLater: 0,

  // scene/camera.js
  move: null,

  // pins/clean.js
  hist: undefined,

  // pins/store.js
  pins: [],
  sel: null,
  isNew: false,
  pinGroup: undefined,
  pinGeo: undefined,
  gen: [],
  bak: 0,

  // pins/markers.js
  haloTex: undefined,
  rimTex: undefined,

  // ui/panel.js
  lastTrail: 'back',

  // ui/trend.js
  /** "How is it today?": one value for every spot, saved together. */
  tod: {},

  // ui/injuries.js
  /** the suggestion whose explanation is unfolded */
  reading: '',

  // report/pdf.js
  pdfWait: undefined,

  // ui/files.js
  shotUrl: undefined,

  // ui/wire.js
  queued: null,
};

/** The language for names of body parts and conditions. */
export const nameLang = () => (state.nameIn === 'own' ? state.lang : state.nameIn);
