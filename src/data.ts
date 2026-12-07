export type Signal = {
  id: string
  name: string
  descriptor: string
  genres: string[]
  color: string
  tint: string
  artwork: string
  now: string
  host: string
  next: string
  listeners: string
  about: string
}

export const signals: Signal[] = [
  {
    id: '01', name: 'DEEP', descriptor: 'For the spaces between.',
    genres: ['Deep house', 'Minimal', 'Dub techno', 'Downtempo'],
    color: '#9be4d7', tint: 'rgba(104, 223, 205, .18)', artwork: '/images/01-deep.svg',
    now: 'Low Light Frequencies', host: 'MIRA', next: 'Soft Focus — guest mix', listeners: '128',
    about: 'Long-form journeys, soft edges and low-lit selections. A place for deep listening and patient movement.'
  },
  {
    id: '02', name: 'GROOVE', descriptor: 'Built for the body.',
    genres: ['House', 'Afro house', 'UK garage', 'Disco'],
    color: '#ffbd80', tint: 'rgba(255, 166, 94, .18)', artwork: '/images/02-groove.svg',
    now: 'Body Language Radio', host: 'YAS', next: 'Club Culture — with K-Low', listeners: '246',
    about: 'The rhythm section. Warm basslines, swung drums and records that keep a room in motion.'
  },
  {
    id: '03', name: 'TECHNO', descriptor: 'No soft edges.',
    genres: ['Hypnotic', 'Hardgroove', 'Industrial', 'Peak-time'],
    color: '#ff8aa5', tint: 'rgba(255, 94, 137, .18)', artwork: '/images/03-techno.svg',
    now: 'Pressure Systems', host: 'NØR', next: 'Concrete Pulse — live set', listeners: '184',
    about: 'Repetition as release. From stripped-back hypnosis to high-pressure warehouse energy.'
  },
  {
    id: '04', name: 'ALTERNATIVE', descriptor: 'Outside the grid.',
    genres: ['Electro', 'IDM', 'Breaks', 'Experimental'],
    color: '#b7a8ff', tint: 'rgba(147, 125, 255, .18)', artwork: '/images/04-alt.svg',
    now: 'Other Frequencies', host: 'AMAL', next: 'Signal Drift — live electronics', listeners: '76',
    about: 'A home for the unusual: broken rhythms, strange textures, left-field club music and new ideas.'
  },
  {
    id: '05', name: 'ORIGIN', descriptor: 'Local roots. Open horizons.',
    genres: ['Moroccan electronic', 'Organic', 'Fusion', 'Global club'],
    color: '#e0b991', tint: 'rgba(203, 157, 112, .18)', artwork: '/images/05-origin.svg',
    now: 'Atlas Frequencies', host: 'SAF', next: 'From the Source — guest selector', listeners: '211',
    about: 'Electronic music in conversation with place: Moroccan sounds, North African influences and global perspectives.'
  },
]

export type Show = {
  id: string; title: string; host: string; signal: string; time: string; duration: string;
  kind: 'Radio show' | 'Guest mix' | 'Live session' | 'Editorial'; description: string; artwork: string; day: string
}

export const shows: Show[] = [
  { id: 's1', title: 'Low Light Frequencies', host: 'MIRA', signal: '01', time: '10:00', duration: '60 min', kind: 'Radio show', description: 'An hour for the slow burners, deep cuts and soft-focus electronics.', artwork: '/images/01-deep.svg', day: 'MON' },
  { id: 's2', title: 'Body Language Radio', host: 'YAS', signal: '02', time: '12:00', duration: '90 min', kind: 'Radio show', description: 'House music with a pulse. No filler, just movement.', artwork: '/images/02-groove.svg', day: 'MON' },
  { id: 's3', title: 'Pressure Systems', host: 'NØR', signal: '03', time: '16:00', duration: '60 min', kind: 'Guest mix', description: 'A harder-edged journey through new and familiar techno.', artwork: '/images/03-techno.svg', day: 'MON' },
  { id: 's4', title: 'Other Frequencies', host: 'AMAL', signal: '04', time: '18:00', duration: '75 min', kind: 'Radio show', description: 'A left-field selection for curious ears.', artwork: '/images/04-alt.svg', day: 'MON' },
  { id: 's5', title: 'Atlas Frequencies', host: 'SAF', signal: '05', time: '20:00', duration: '60 min', kind: 'Editorial', description: 'Exploring the space between electronic production and Moroccan sonic memory.', artwork: '/images/05-origin.svg', day: 'MON' },
  { id: 's6', title: 'Room Tone', host: 'K-Low', signal: '01', time: '22:00', duration: '90 min', kind: 'Guest mix', description: 'A guest selector takes the long way around.', artwork: '/images/01-deep.svg', day: 'TUE' },
  { id: 's7', title: 'Concrete Pulse', host: 'NØR', signal: '03', time: '23:00', duration: '60 min', kind: 'Live session', description: 'A raw, recorded-in-the-room performance.', artwork: '/images/03-techno.svg', day: 'WED' },
]

export type Episode = {
  id: string; title: string; host: string; signal: string; date: string; duration: string;
  type: 'Audio' | 'Video'; image: string; plays: string; tags: string[]
}

export const episodes: Episode[] = [
  { id: 'e1', title: 'MIRA — Low Light Frequencies 014', host: 'MIRA', signal: '01', date: '07 DEC 2026', duration: '58:42', type: 'Audio', image: '/images/01-deep.svg', plays: '2.4k', tags: ['Deep house', 'Minimal'] },
  { id: 'e2', title: 'YAS — Body Language 006', host: 'YAS', signal: '02', date: '05 DEC 2026', duration: '1:12:06', type: 'Video', image: '/images/02-groove.svg', plays: '3.1k', tags: ['House', 'Afro house'] },
  { id: 'e3', title: 'NØR — Concrete Studies', host: 'NØR', signal: '03', date: '02 DEC 2026', duration: '46:18', type: 'Video', image: '/images/03-techno.svg', plays: '1.8k', tags: ['Techno', 'Hardgroove'] },
  { id: 'e4', title: 'AMAL — A Different Shape', host: 'AMAL', signal: '04', date: '29 NOV 2026', duration: '1:04:31', type: 'Audio', image: '/images/04-alt.svg', plays: '980', tags: ['Electro', 'Breaks'] },
  { id: 'e5', title: 'SAF — Atlas Frequencies 003', host: 'SAF', signal: '05', date: '26 NOV 2026', duration: '52:09', type: 'Audio', image: '/images/05-origin.svg', plays: '2.7k', tags: ['Moroccan electronic', 'Organic'] },
  { id: 'e6', title: 'K-Low — Room Tone Guest Mix', host: 'K-Low', signal: '01', date: '22 NOV 2026', duration: '1:21:14', type: 'Audio', image: '/images/01-deep.svg', plays: '1.1k', tags: ['Dub techno', 'Downtempo'] },
]

export type Release = { id: string; title: string; artist: string; label: string; signal: string; artwork: string; date: string; format: string }
export const releases: Release[] = [
  { id: 'r1', title: 'Aït Melloul', artist: 'Nadir K.', label: 'Dune Tapes', signal: '05', artwork: '/images/05-origin.svg', date: '06 DEC 2026', format: 'EP · 4 tracks' },
  { id: 'r2', title: 'Soft Angles', artist: 'MIRA', label: 'Still Forms', signal: '01', artwork: '/images/01-deep.svg', date: '03 DEC 2026', format: 'EP · 3 tracks' },
  { id: 'r3', title: 'No Exit Pattern', artist: 'NØR', label: 'Concrete Index', signal: '03', artwork: '/images/03-techno.svg', date: '28 NOV 2026', format: 'Single' },
  { id: 'r4', title: 'Sideways Motion', artist: 'AMAL', label: 'Other People', signal: '04', artwork: '/images/04-alt.svg', date: '24 NOV 2026', format: 'EP · 5 tracks' },
  { id: 'r5', title: 'Heat Index', artist: 'YAS', label: 'Common Ground', signal: '02', artwork: '/images/02-groove.svg', date: '19 NOV 2026', format: 'Single' },
]

export type Artist = { id: string; name: string; city: string; signal: string; role: string; image: string; bio: string }
export const artists: Artist[] = [
  { id: 'a1', name: 'MIRA', city: 'Casablanca', signal: '01', role: 'DJ / Selector', image: '/images/artist1.svg', bio: 'Patient selections and deep, spacious journeys.' },
  { id: 'a2', name: 'YAS', city: 'Rabat', signal: '02', role: 'DJ / Producer', image: '/images/artist2.svg', bio: 'Warm grooves, percussive house and club energy.' },
  { id: 'a3', name: 'NØR', city: 'Marrakech', signal: '03', role: 'DJ / Producer', image: '/images/artist3.svg', bio: 'Hypnotic techno and high-pressure rhythms.' },
  { id: 'a4', name: 'AMAL', city: 'Tangier', signal: '04', role: 'Live electronics', image: '/images/artist4.svg', bio: 'Experimental textures and broken-beat explorations.' },
  { id: 'a5', name: 'SAF', city: 'Agadir', signal: '05', role: 'DJ / Researcher', image: '/images/05-origin.svg', bio: 'Connecting electronic production with local sound histories.' },
]

export const signalById = (id: string) => signals.find((signal) => signal.id === id) ?? signals[0]
