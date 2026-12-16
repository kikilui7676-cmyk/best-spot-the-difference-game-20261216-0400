// The Atlas catalogue: 12 regions × 8 scenes = 96 scenes. Each region owns a
// palette, a backdrop painter, and a pool of props (drawn by shapes.js). A
// scene is one region at one "hour" — the hour shifts the light, so the same
// harbour at dawn and at midnight are genuinely different pictures to search.

export const HOURS = [
  { id: 'dawn',   name: 'First Light', sky: ['#ffd9a0', '#fff3d6'], tint: 'rgba(255,183,92,0.10)', sun: 0.16 },
  { id: 'morning',name: 'Morning',     sky: ['#a8dcff', '#e8f7ff'], tint: 'rgba(120,200,255,0.05)', sun: 0.34 },
  { id: 'noon',   name: 'High Noon',   sky: ['#7ec8f7', '#dff4ff'], tint: 'rgba(255,255,255,0.00)', sun: 0.5 },
  { id: 'golden', name: 'Golden Hour', sky: ['#ffb26b', '#ffe6bd'], tint: 'rgba(255,140,60,0.12)', sun: 0.74 },
  { id: 'dusk',   name: 'Dusk',        sky: ['#7a5fa8', '#f2a65a'], tint: 'rgba(90,60,160,0.14)', sun: 0.88 },
  { id: 'night',  name: 'Nightfall',   sky: ['#1b2350', '#3a4478'], tint: 'rgba(20,26,70,0.22)', sun: -1 },
  { id: 'rain',   name: 'Rain Squall', sky: ['#7d93a8', '#c3d2dd'], tint: 'rgba(90,120,150,0.16)', sun: -2 },
  { id: 'festival',name: 'Festival',   sky: ['#2c2a72', '#7a4a9e'], tint: 'rgba(255,120,200,0.08)', sun: -1 },
];

// backdrop: which layered scenery painter scenes.js uses behind the props.
// props: the region's object pool (keys into shapes.js painters).
// ground: colour of the foreground band the props stand on.
export const REGIONS = [
  {
    id: 'harbour', name: 'Lantern Harbour', icon: '⚓', backdrop: 'sea', ground: '#2e6f8e',
    palette: ['#e4572e', '#f2b705', '#2a9d8f', '#f6f1e3', '#264653', '#e76f51'],
    props: ['boat', 'lighthouse', 'crate', 'barrel', 'buoy', 'gull', 'lamp', 'flag', 'anchor', 'fish', 'rope', 'sign'],
    blurb: 'Fishing boats, gulls and one very suspicious lighthouse keeper.',
  },
  {
    id: 'market', name: 'Night Market', icon: '🏮', backdrop: 'street', ground: '#5b4a68',
    palette: ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f78c6b', '#fff3e0'],
    props: ['stall', 'lantern', 'crate', 'jar', 'banner', 'stool', 'umbrella', 'sign', 'cat', 'lamp', 'basket', 'flag'],
    blurb: 'Stalls, steam and lanterns — and something moved in the spice row.',
  },
  {
    id: 'kitchen', name: 'Grandma’s Kitchen', icon: '🍳', backdrop: 'interior', ground: '#b08968',
    palette: ['#d62828', '#f77f00', '#fcbf49', '#eae2b7', '#386641', '#6a4c93'],
    props: ['pot', 'kettle', 'jar', 'mug', 'plate', 'clock', 'plant', 'cat', 'stool', 'lamp', 'basket', 'sign'],
    blurb: 'Every jar has its place. One of them is lying about it.',
  },
  {
    id: 'garden', name: 'Botanical Garden', icon: '🌻', backdrop: 'hills', ground: '#5a9367',
    palette: ['#ef476f', '#ffd166', '#8ac926', '#1982c4', '#ff9e6d', '#f6f1e3'],
    props: ['tree', 'flower', 'mushroom', 'butterfly', 'bee', 'fence', 'bench', 'fountain', 'bird', 'plant', 'rock', 'sign'],
    blurb: 'Ninety kinds of green, and one flower that was not there yesterday.',
  },
  {
    id: 'station', name: 'Clockwork Station', icon: '🚂', backdrop: 'street', ground: '#6c757d',
    palette: ['#343a40', '#e4572e', '#f2b705', '#8ecae6', '#606c38', '#f6f1e3'],
    props: ['train', 'clock', 'lamp', 'bench', 'suitcase', 'sign', 'flag', 'crate', 'barrel', 'bird', 'umbrella', 'poster'],
    blurb: 'The 7:42 is late again. So is one of its suitcases.',
  },
  {
    id: 'forest', name: 'Whispering Forest', icon: '🦉', backdrop: 'hills', ground: '#3d6b4f',
    palette: ['#2d6a4f', '#95d5b2', '#f4a261', '#e9c46a', '#264653', '#bc6c25'],
    props: ['pine', 'tree', 'mushroom', 'owl', 'fox', 'rock', 'flower', 'tent', 'campfire', 'bird', 'fence', 'sign'],
    blurb: 'The owls saw everything. They are not telling.',
  },
  {
    id: 'beach', name: 'Coral Beach', icon: '🐚', backdrop: 'sea', ground: '#f2d492',
    palette: ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#ff8fa3', '#fff3e0'],
    props: ['umbrella', 'boat', 'shell', 'crab', 'palm', 'bucket', 'ball', 'gull', 'starfish', 'towel', 'sign', 'fish'],
    blurb: 'Tide goes out, secrets stay. Count the starfish twice.',
  },
  {
    id: 'workshop', name: 'Tinker’s Workshop', icon: '🔧', backdrop: 'interior', ground: '#7f5539',
    palette: ['#e4572e', '#f2b705', '#2a9d8f', '#9b5de5', '#e0c097', '#343a40'],
    props: ['gear', 'wrench', 'jar', 'lamp', 'stool', 'crate', 'clock', 'robot', 'mug', 'poster', 'plant', 'sign'],
    blurb: 'Gears, gizmos, and a robot who swears he touched nothing.',
  },
  {
    id: 'village', name: 'Hilltop Village', icon: '🏡', backdrop: 'hills', ground: '#7fb069',
    palette: ['#e4572e', '#f2b705', '#2a9d8f', '#ef476f', '#f6f1e3', '#6c4ab6'],
    props: ['house', 'tree', 'fence', 'lamp', 'well', 'cart', 'bird', 'flower', 'flag', 'bench', 'cat', 'sign'],
    blurb: 'Twelve rooftops, one chimney smoking the wrong colour.',
  },
  {
    id: 'desert', name: 'Amber Desert', icon: '🐪', backdrop: 'dunes', ground: '#e9c46a',
    palette: ['#bc6c25', '#dda15e', '#606c38', '#283618', '#f4a261', '#fefae0'],
    props: ['cactus', 'camel', 'rock', 'tent', 'sun', 'bones', 'jar', 'flag', 'bird', 'sign', 'plant', 'campfire'],
    blurb: 'Heat shimmer hides a multitude of sins.',
  },
  {
    id: 'arctic', name: 'Aurora Arctic', icon: '🐧', backdrop: 'snow', ground: '#eaf6fb',
    palette: ['#118ab2', '#8ecae6', '#ef476f', '#ffd166', '#264653', '#ffffff'],
    props: ['penguin', 'igloo', 'pine', 'rock', 'flag', 'lamp', 'sled', 'fish', 'bird', 'sign', 'tent', 'star'],
    blurb: 'Under the aurora, even the penguins look alike. Almost.',
  },
  {
    id: 'orbit', name: 'Orbital Greenhouse', icon: '🛰', backdrop: 'space', ground: '#232946',
    palette: ['#eebbc3', '#b8c1ec', '#fffffe', '#f2b705', '#2a9d8f', '#ef476f'],
    props: ['rocket', 'planet', 'star', 'satellite', 'plant', 'robot', 'jar', 'lamp', 'flag', 'sign', 'mug', 'gear'],
    blurb: 'Zero gravity. The differences float, but they still count.',
  },
];

/** The full catalogue: 96 scene descriptors, region-major order. */
export function buildCatalogue() {
  const scenes = [];
  REGIONS.forEach((region, r) => {
    HOURS.forEach((hour, h) => {
      const index = r * HOURS.length + h;
      scenes.push({
        index,
        id: `${region.id}-${hour.id}`,
        region,
        hour,
        name: `${region.name} · ${hour.name}`,
        shortName: hour.name,
        // Difficulty ramps across the atlas: 6, then 7, then 8 differences.
        // 32 scenes of each = 672 differences in the whole catalogue.
        differences: 6 + Math.floor(index / 32),
        seed: 1000003 + index * 7919,
      });
    });
  });
  return scenes;
}

export const CATALOGUE = buildCatalogue();
export const TOTAL_SCENES = CATALOGUE.length; // 96
export const TOTAL_DIFFERENCES = CATALOGUE.reduce((s, sc) => s + sc.differences, 0); // 672

/** Difficulty label for a scene, shown on its map tile. */
export function difficultyLabel(scene) {
  const d = scene.differences;
  if (d <= 6) return 'Gentle · 6 to find';
  if (d <= 7) return 'Tricky · 7 to find';
  return 'Hawk · 8 to find';
}
