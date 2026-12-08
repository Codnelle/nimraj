/* ============================================================================
   THE REEL · all copy and event data lives here.
   Anything still to be confirmed is marked TODO (in a string) or null.
   null times / venues / km render as "TBC" on the site; "TODO:" strings render
   visibly so nobody ships them by accident.
   Mini-markup in titles: *word* = Bodoni italic emphasis.
   ========================================================================== */

const WEDDING = {
  couple: { a: 'Rajat', b: 'Nimisha' },
  families: { a: 'Dhiris', b: 'Jadhav' },
  location: 'Goa',
  dates: {
    short: '26–27 FEB 2027',
    long: '26 & 27 February 2027',
    month: 'February 2027',
  },
  // Take 1 = the first call time. Countdown runs to this.
  take1: '2027-02-26T10:00:00+05:30',

  // Whole page plays as a 4-minute reel at 24fps.
  runtime: { fps: 24, seconds: 240 },

  // Scene list: drives the HUD, the shot list and the anchors.
  // Scene list: drives the HUD, the shot list, the anchors and the evening.
  // slug = the screenplay heading. sky = the light the scene sits in:
  // late → golden → sunset → dusk → blue → night. The site plays as one evening.
  scenes: [
    { id: 'leader', no: '00', title: 'Slate' },
    { id: 'cold-open', no: '01', title: 'Cold open', slug: 'EXT. Palm path, Goa — late sun', sky: 'late' },
    { id: 'invitation', no: '02', title: 'The invitation', slug: 'EXT. The beach — late sun', sky: 'late', time: '5:10 PM' },
    { id: 'story', no: '03', title: 'The story', slug: 'INT. Memory — golden hour', sky: 'golden', time: '5:40 PM' },
    { id: 'haldi', no: '04', title: 'Haldi', slug: 'EXT. The lawn — full sun', sky: 'haldi', time: 'TBC' },
    { id: 'sangeet', no: '05', title: 'Sangeet', slug: 'EXT. Under the palms — night (flash forward)', sky: 'jewel', time: 'TBC' },
    { id: 'sundowner', no: '06', title: 'Sundowner', slug: 'EXT. The shore — sunset', sky: 'sunset', time: 'TBC' },
    { id: 'wedding', no: '07', title: 'The wedding', slug: 'EXT. The mandap — dusk', sky: 'dusk', time: 'TBC' },
    { id: 'location', no: '08', title: 'Finding the set', slug: 'EXT. Goa — blue hour', sky: 'blue', time: '7:05 PM' },
    { id: 'rsvp', no: '09', title: 'Call time', slug: 'INT. The verandah — night', sky: 'night', time: '8:30 PM' },
    { id: 'credits', no: '10', title: 'End credits', slug: 'EXT. The sea — late night', sky: 'night', time: '11:59 PM' },
  ],


  slate: [
    ['Producers', "Dhiris & Jadhav's"],
    ['Cast', 'Rajat {heart} Nimisha'],
    ['Location', 'Goa'],
    ['Date', '26–27 Feb 2027'],
  ],

  coldOpen: {
    titleCard: 'The Dhiris & Jadhav families present',
    dateline: '26 & 27 February 2027 · Goa',
  },

  invitation: {
    eyebrow: 'You are invited',
    title: 'Two days *by the sea*',
    // Each line reveals like a subtitle. Keep lines short.
    // Set as screenplay dialogue: the couple speaking to camera.
    cue: 'Rajat & Nimisha',
    parenthetical: '(to camera, a little nervous)',
    note: [
      'TODO: A short welcome note from Rajat and Nimisha,',
      'TODO: in their own words, two or three lines,',
      'TODO: signed off however they like.',
    ],
    countdownLabel: 'Until Take 1',
  },

  story: {
    title: 'How it *started*',
    intro: 'TODO: Two or three short lines about how Rajat and Nimisha met, in their own voice. Light and warm, never long.',
    // Photos are placeholders from the direction imagery until real ones arrive.
    frames: [
      { year: 'TODO 20XX', caption: 'TODO: The first hello', img: 'wave' },
      { year: 'TODO 20XX', caption: 'TODO: The first trip', img: 'light' },
      { year: 'TODO 20XX', caption: 'TODO: The question', img: 'hands' },
      { year: 'TODO 20XX', caption: 'TODO: The families meet', img: 'table' },
      { year: '2027', caption: 'And then, Goa.', img: 'couple' },
    ],
  },

  /* --------------------------------------------------------------------------
     Events. Order in this list = order on the site.
     TODO confirm: day, time, venue for each.
  -------------------------------------------------------------------------- */
  events: [
    {
      id: 'haldi',
      stage: { tall: true, wide: true }, // painted scenes with an open gap for the words (public/img/fest/haldi-tall-*, haldi-wide-*)
      art: 'A painted Haldi setting by the sea: carved pale-blue arches hung with marigold strings, blue-and-white urns of marigolds and brass bowls of turmeric on a carpet of petals',
      name: 'Haldi',
      kicker: 'Turmeric, marigolds and a lot of laughing',
      day: 1, // TODO confirm
      date: 'Fri 26 Feb 2027',
      callTime: null, // e.g. '10:00 AM'
      venue: null, // e.g. 'The Lawn, [Venue]'
      grade: 'haldi',
      img: 'hands',
      wardrobe: {
        line: 'Tropical and bright. Prints are welcome.',
        detail: 'Florals, leaves, anything sunny. Wear something you won’t mind getting a little turmeric on.',
        chips: [
          { name: 'Marigold', hex: '#E9A93A' },
          { name: 'Leaf', hex: '#6E8B4E' },
          { name: 'Hibiscus', hex: '#D9655B' },
          { name: 'Lagoon', hex: '#5F9C97' },
          { name: 'Print', hex: '#E9C46A', print: true },
        ],
      },
    },
    {
      id: 'sangeet',
      stage: { tall: true, wide: true }, // painted scenes with an open gap for the words (public/img/fest/sangeet-tall-*, sangeet-wide-*)
      art: 'A painted Sangeet night by the sea under a carved sandstone arch strung with tiny lights: the couple dancing in navy and silver at the centre, friends around them in emerald, ruby, plum and gold, a dhol and brass lamps',
      name: 'Sangeet',
      alias: 'Razzle Dazzle',
      kicker: 'Music, dancing and a little sparkle',
      day: 1, // TODO confirm
      date: 'Fri 26 Feb 2027',
      callTime: null,
      venue: null,
      grade: 'jewel',
      img: null,
      wardrobe: {
        line: 'Dark jewel tones with shimmer.',
        detail: 'Sequins, metallics, a bit of sparkle. Emerald, ruby, plum, gold, silver, black.',
        forbid: { name: 'Navy blue', hex: '#1F2A44', reason: 'The couple is wearing navy. Please choose any other colour.' },
        chips: [
          { name: 'Emerald', hex: '#1F5A45' },
          { name: 'Ruby', hex: '#7E1F2E' },
          { name: 'Plum', hex: '#4A2445' },
          { name: 'Gold', hex: '#C9A15B', metal: true },
          { name: 'Silver', hex: '#B9B6AE', metal: true },
          { name: 'Black', hex: '#141412', metal: true },
        ],
      },
    },
    {
      id: 'sundowner',
      stage: { tall: true, wide: true }, // painted scenes with an open gap for the words (public/img/fest/sundowner-tall-*, sundowner-wide-*)
      art: 'A painted sundowner on the sand under a carved golden arch strung with bulbs: guests in soft pastels with drinks around a candlelit table of roses, the sun setting into the sea',
      name: 'Sundowner',
      kicker: 'Drinks on the sand as the light goes gold',
      day: 2, // TODO confirm
      date: 'Sat 27 Feb 2027',
      callTime: null,
      venue: null,
      grade: 'pastel-warm',
      img: 'table',
      wardrobe: {
        line: 'Soft pastels in plain fabrics.',
        detail: 'No patterns and no prints, please. One soft colour, head to toe, is perfect.',
        chips: [
          { name: 'Blush', hex: '#E8C3C1' },
          { name: 'Butter', hex: '#EFDFA6' },
          { name: 'Peach', hex: '#EEC3A4' },
          { name: 'Mint', hex: '#C6DCC8' },
          { name: 'Lilac', hex: '#D3C6DE' },
        ],
      },
    },
    {
      id: 'wedding',
      stage: { tall: true, wide: true }, // painted scenes with an open gap for the words (public/img/fest/wedding-tall-*, wedding-wide-*)
      art: 'A painted wedding by the sea under a blush sandstone arch draped in chiffon: the couple hand in hand beneath a canopy of white roses and jasmine, guests in soft pastels either side',
      name: 'The Wedding',
      kicker: 'Vows by the sea',
      day: 2, // TODO confirm
      date: 'Sat 27 Feb 2027',
      callTime: '3:00 PM',
      venue: null,
      grade: 'pastel-cool',
      img: 'mandap',
      wardrobe: {
        line: 'Soft pastels in plain fabrics.',
        detail: 'No patterns and no prints, please. Light, breathable fabrics are kindest in the afternoon sun.',
        chips: [
          { name: 'Ivory', hex: '#F1EBDD' },
          { name: 'Sage', hex: '#C4CFB8' },
          { name: 'Powder', hex: '#C9D8DE' },
          { name: 'Rose', hex: '#E5C2C4' },
          { name: 'Lavender', hex: '#D6CFE3' },
        ],
      },
    },
    {
      id: 'baarat',
      stage: { tall: true, wide: true }, // painted scenes with an open gap for the words (public/img/fest/baarat-tall-*, baarat-wide-*)
      art: 'A painted Baarat on the beach under a carved palace arch hung with marigolds: the groom on a white horse beneath a gold umbrella, dhol drummers in front and family dancing around him in saffron, coral and teal',
      name: 'Baarat',
      kicker: 'The groom arrives, with the dhol',
      day: 2,
      date: 'Sat 27 Feb 2027',
      callTime: '1:00 PM',
      venue: null,
      wardrobe: null,
    },
    {
      id: 'hightea',
      stage: { tall: true, wide: true }, // painted scenes with an open gap for the words (public/img/fest/hightea-tall-*, hightea-wide-*)
      art: 'A painted high tea on a garden lawn by the sea at golden hour, under a carved arch hung with jasmine and roses: tiered stands of pastel sweets, brass chai kettles and porcelain cups, guests in soft pastels',
      name: 'High tea',
      kicker: 'Tea and something sweet after the vows',
      day: 2,
      date: 'Sat 27 Feb 2027',
      callTime: '6:00 PM',
      venue: null,
      wardrobe: null,
    },
  ],

  /* --------------------------------------------------------------------------
     The order of the days (the timeline). time: null renders "time to follow".
     Day two is from the couple's own schedule (27 Feb 2027).
     TODO: day one's times; where the Sundowner sits on day two.
  -------------------------------------------------------------------------- */
  days: [
    {
      n: 'Day one',
      date: 'Friday 26 February',
      iso: '2027-02-26',
      items: [
        { time: null, name: 'Haldi', event: 'haldi', key: true },
        { time: null, name: 'Sangeet', event: 'sangeet', key: true },
      ],
    },
    {
      n: 'Day two',
      date: 'Saturday 27 February',
      iso: '2027-02-27',
      items: [
        { time: '8:00 AM', name: 'Breakfast' },
        { time: '12:00 PM', name: 'Lunch' },
        { time: '1:00 PM', name: 'Baarat', event: 'baarat', key: true },
        { time: '3:00 PM', name: 'Wedding ceremony', event: 'wedding', key: true },
        { time: '6:00 PM', name: 'High tea', event: 'hightea', key: true },
        { time: null, name: 'Sundowner', event: 'sundowner' }, // TODO: confirm when (and whether) it runs on day two
        { time: '7:30 PM', name: 'Meet & greet' },
        { time: '9:30 PM', name: 'Dinner' },
      ],
    },
  ],

  /* --------------------------------------------------------------------------
     Location. km: null renders "km TBC".
  -------------------------------------------------------------------------- */
  venue: {
    name: 'Dallas Beach Resort',
    area: 'Ashvem, North Goa',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Dallas+Beach+Resort+Ashvem+Goa',
    stay: 'TODO: Hotel block details, booking code and the last date to book.',
    weather: 'Late February in Goa is dry and warm: about 32°C by day and 21°C after dark, with a sea breeze in the evening. Bring a light layer and sunscreen.',
  },
  // Road distances from OpenStreetMap routing (Dec 2026); drive times allow for
  // ordinary traffic. The lines on the map are drawn from the same routes (src/routes.js).
  airports: [
    {
      id: 'gox',
      code: 'GOX',
      name: 'Mopa',
      full: 'Manohar International Airport, Mopa',
      km: 33,
      time: 'about 45 min',
      via: 'NH 166S, then the Pernem road to the coast',
      directions: 'https://www.google.com/maps/dir/?api=1&origin=Manohar+International+Airport+Mopa+Goa&destination=Dallas+Beach+Resort+Ashvem+Goa',
    },
    {
      id: 'goi',
      code: 'GOI',
      name: 'Dabolim',
      full: 'Goa International Airport, Dabolim',
      km: 59,
      time: 'about 1½ hours',
      via: 'NH 66 over the Zuari and the Mandovi, then Siolim and the Chapora bridge',
      directions: 'https://www.google.com/maps/dir/?api=1&origin=Goa+International+Airport+Dabolim&destination=Dallas+Beach+Resort+Ashvem+Goa',
    },
  ],

  /* --------------------------------------------------------------------------
     RSVP
  -------------------------------------------------------------------------- */
  rsvp: {
    title: 'Confirm your *call time*',
    deadline: null, // TODO: e.g. '15 January 2027'
    maxGuests: 10,
    days: [
      { key: 'day1', label: 'Day 01', date: 'Fri 26', day: 'Friday 26 Feb', what: 'Haldi & Sangeet' },
      { key: 'day2', label: 'Day 02', date: 'Sat 27', day: 'Saturday 27 Feb', what: 'Baarat, wedding & sundowner' },
    ],
    food: [
      { value: 'vegetarian', label: 'Vegetarian' },
      { value: 'non-veg', label: 'Non-veg' },
      { value: 'Jain', label: 'Jain' },
    ],
    submit: 'Confirm your call time',
    wrap: 'That’s a wrap.',
    wrapSub: 'See you on set.',
  },

  credits: [
    { role: 'Starring', name: 'Rajat & Nimisha', big: true },
    { role: 'Produced by', name: 'The Dhiris & Jadhav families' },
    { role: 'On location', name: 'Goa, February 2027' },
    { role: 'And', name: 'You, for being in it', em: true },
  ],
  studio: 'A Sosh Media production',
};

if (typeof window !== 'undefined') window.WEDDING = WEDDING;
export default WEDDING;
