// The peoples you can be, and what you can choose about yourself.
// height and width shape the body; features are the things only one people has.

const PEOPLES = {
  zirevi: { name: 'Zirevi', height: 1.1, width: 0.88, features: 'ears',
    skins: [0xf0dccd, 0xd9b49a, 0xb98a78, 0x8c6a6e], hairs: [0xf0cf80, 0xe8e4f4, 0x9b8fc4, 0x3b3452] },
  ruvaa: { name: 'Ruvaa', height: 1.13, width: 1.28, features: 'crest',
    skins: [0x9fb0a0, 0x7f9298, 0x8f9a7a, 0x5f7078], hairs: [0x2b2f45, 0x3fc2bc, 0xd99a45, 0xc9cfda] },
  ordro: { name: 'Ordro', height: 0.8, width: 1.2, features: null,
    skins: [0xc98f74, 0xa86b58, 0x7d5262, 0xd9ab8c], hairs: [0xb8653d, 0x4a2f5c, 0x221d2c, 0xd9d0cc] },
  menis: { name: 'Menis', height: 1, width: 0.92, features: 'fins',
    skins: [0xcfe4e2, 0x9fc9c6, 0xb9c6dc, 0x6f9a9e], hairs: [0x1f6f73, 0xc3ccd8, 0x2b3f66, 0x7ad0c0] },
  // Echoed are light. These are the remembered colours inside them.
  echoed: { name: 'Echoed',
    skins: [0x8fa4d8, 0xd8b98f, 0xb795d0, 0x8fc8b8], hairs: [0xdfe8ff, 0xffe2b0, 0xe4d0ff, 0xcff4e8] },
};

const BUILDS = [{ name: 'Slight', width: 0.86 }, { name: 'Middle', width: 1 }, { name: 'Broad', width: 1.18 }];
// The silhouette (half-widths of shoulders, waist and hips), and how others will speak of you.
const GENDERS = {
  woman: { name: 'Woman', shoulders: 0.205, waist: 0.15, hips: 0.25, longHair: true },
  man: { name: 'Man', shoulders: 0.29, waist: 0.215, hips: 0.2, longHair: false },
};
// Eye shape: width and height.
const FACES = [{ name: 'Open', eyes: [1, 1] }, { name: 'Narrow', eyes: [1.35, 0.55] }, { name: 'Wide', eyes: [1.35, 1.3] }];
const LIGHT_COLORS = [0xffe2b0, 0x9fd8ff, 0xc3a6ff, 0x9ff0c4, 0xffb4a8];
const CLOTHES = [0x4b4f74, 0x5f6b5a, 0x7a5a52, 0x3f5f6e, 0x6a5378];

// Choices are positions in the lists above. `life` is who an Echoed was.
const DEFAULT_CHARACTER = {
  name: '', gender: 'woman', people: 'zirevi', life: 'zirevi', build: 1, skin: 0, hair: 0, face: 0, light: 0, clothes: 0,
};
