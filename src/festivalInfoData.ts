import { Festival, FestivalCategory } from './types';

export interface FestivalGuide {
  id: string;
  title: string;
  category: FestivalCategory;
  subtitle: string;
  history: string;
  importance: string;
  traditions: string[];
  celebration: {
    timing: string;
    attireAndDecor: string;
    signatureFoods: string;
    activities: string;
  };
  funFact: string;
}

export const CATEGORY_GUIDES: Record<FestivalCategory, FestivalGuide> = {
  Cultural: {
    id: 'guide_cultural',
    title: 'Cultural Festivals',
    category: 'Cultural',
    subtitle: 'Celebrating creativity, unity, and student expression',
    history:
      'College cultural festivals grew out of campus arts societies and literary clubs during the mid-20th century. What began as small annual gatherings for drama, music, and debate evolved into vibrant multi-day celebrations uniting students across departments and neighboring institutions.',
    importance:
      'Cultural festivals foster friendship, teamwork, and confidence beyond the classroom. They give students a platform to showcase artistic talent, learn event leadership, celebrate diversity, and build lasting campus memories.',
    traditions: [
      'Opening parade featuring club banners, drummers, and student mascots',
      'Inter-departmental competitions in dance, theatre, debate, and fine arts',
      'Evening spotlight concerts and talent showcases at the amphitheatre',
      'Closing ceremony honoring volunteers, winners, and organizing teams',
    ],
    celebration: {
      timing: '1 to 3 days, usually in late winter or spring semester',
      attireAndDecor: 'Colorful ethnic-fusion outfits, fairy lights, hand-painted stage backdrops, and bunting',
      signatureFoods: 'Campus food alley snacks, mocktails, chaat, waffles, and shareable street food',
      activities: 'Lantern walks, battle of the bands, fashion shows, photo booths, and open-mic nights',
    },
    funFact:
      'Many student-run cultural fests manage dozens of clubs and thousands of attendees while raising funds for local charities and campus initiatives.',
  },
  Traditional: {
    id: 'guide_traditional',
    title: 'Traditional Festivals',
    category: 'Traditional',
    subtitle: 'Honoring timeless heritage, harvest gratitude, and classic arts',
    history:
      'Traditional festivals trace back centuries to seasonal cycles, harvests, and community milestones. Passed down across generations through elders, regional literature, and temple or village gatherings, they preserve living customs in the modern world.',
    importance:
      'Celebrating traditional festivals on campus keeps cultural roots alive, teaches gratitude for nature and farmers, and bridges generations. It invites students from all backgrounds to appreciate classic rituals, attire, music, and culinary heritage.',
    traditions: [
      'Drawing sunrise Kolam or Rangoli patterns with eco-friendly rice flour and flower petals',
      'Decorating doorways with fresh mango leaves, sugarcane stalks, and marigold garlands',
      'Cooking ceremonial harvest dishes like sweet Pongal in earthen clay pots',
      'Wearing traditional silk, cotton, or handloom attire and greeting elders',
    ],
    celebration: {
      timing: 'Morning to afternoon on auspicious harvest or festive dates',
      attireAndDecor: 'Classic regional attire, brass lamps, banana leaves, earthen pots, and fresh flowers',
      signatureFoods: 'Sweet Pongal, ven pongal, sugarcane, jaggery sweets, vadai, and festive banana-leaf meals',
      activities: 'Kolam contests, clay-pot cooking, traditional folk games, and classical music recitals',
    },
    funFact:
      'The word "Pongal" means "to boil over," symbolizing overflowing joy, abundance, and prosperity in the year ahead.',
  },
  Native: {
    id: 'guide_native',
    title: 'Native Festivals',
    category: 'Native',
    subtitle: 'Spotlighting indigenous crafts, folk rhythms, and living storytelling',
    history:
      'Native festivals originate from indigenous and regional communities whose customs are deeply connected to local land, forests, rivers, and seasonal rhythms. For generations, these gatherings preserved oral histories, handcrafts, medicinal wisdom, and ecological respect.',
    importance:
      'Honoring native festivals promotes cultural respect, supports local artisans, and highlights sustainable, earth-friendly living. For students, it offers firsthand learning about regional heritage, indigenous art forms, and community resilience.',
    traditions: [
      'Community percussion circles using handcrafted drums like Parai, Dhol, or Djembe',
      'Oral storytelling sessions sharing ancestral folktales, songs, and local history',
      'Exhibitions of handloom weaving, bamboo basketry, pottery, and terracotta art',
      'Eco-conscious celebrations using natural dyes, clayware, and zero-plastic decor',
    ],
    celebration: {
      timing: 'Daytime craft fairs transitioning into golden-hour drum & dance circles',
      attireAndDecor: 'Handwoven fabrics, earthy tones, bamboo arches, leaf banners, and natural art',
      signatureFoods: 'Millet snacks, herbal teas, roasted grains, honey-glazed treats, and regional flatbreads',
      activities: 'Pottery & weaving demos, folk dance workshops, acoustic circles, and artisan markets',
    },
    funFact:
      'Native celebrations traditionally rely on biodegradable materials—from leaf plates to natural earth pigments—long before modern sustainability movements.',
  },
  Music: {
    id: 'guide_music',
    title: 'Music Festivals',
    category: 'Music',
    subtitle: 'Live bands, acoustic sessions, and campus soundtracks',
    history:
      'Student music festivals began with informal courtyard jam sessions and college radio showcases, gradually expanding into full-scale open-air concerts featuring indie, rock, classical, and electronic student acts.',
    importance:
      'Music breaks barriers across languages and majors. Hosting live shows builds sound-engineering skills, encourages original songwriting, and brings high-energy joy to campus life.',
    traditions: [
      'Afternoon acoustic open-mic warming up the lawn crowd',
      'Soundcheck sessions where student bands support one another',
      'Headlining Battle of the Bands under open-air stage lights',
      'Audience sing-alongs and collaborative finale jams',
    ],
    celebration: {
      timing: 'Late afternoon through evening under twilight skies',
      attireAndDecor: 'Casual festival wear, glowing string lights, LED stage wash, and retro posters',
      signatureFoods: 'Finger foods, cold brews, lemonade pitchers, popcorn, and midnight noodles',
      activities: 'Band battles, beatboxing cyphers, vinyl DJ sets, and lyric-writing booths',
    },
    funFact:
      'Several acclaimed indie bands performed their very first live set at a college amphitheatre festival.',
  },
  Tech: {
    id: 'guide_tech',
    title: 'Tech Festivals',
    category: 'Tech',
    subtitle: 'Hackathons, maker showcases, and future-ready skills',
    history:
      'Tech fests rose alongside university computer science and engineering clubs in the late 1990s. Today, they welcome designers, coders, and builders from every stream to solve real campus and community problems.',
    importance:
      'Hands-on tech festivals turn theory into working prototypes, sharpen teamwork under deadlines, and connect students with faculty mentors and alumni innovators.',
    traditions: [
      'Kickoff reveal of real-world problem statements and judging rubrics',
      'Collaborative coding sprints and rapid UI/UX prototyping jams',
      'Mentor check-ins offering feedback and debugging support',
      'Live demo expo celebrating working builds and creative pivots',
    ],
    celebration: {
      timing: 'Full-day sprint or 24-hour weekend showcase',
      attireAndDecor: 'Club tees, team badges, neon accents, whiteboards, and demo booths',
      signatureFoods: 'Pizza slices, energy bites, sandwiches, coffee, and fruit cups',
      activities: 'Hackathons, robotics demos, design jams, lightning talks, and sticker swaps',
    },
    funFact:
      'Many everyday student tools—from timetable planners to campus maps—started as weekend hackathon projects.',
  },
  Sports: {
    id: 'guide_sports',
    title: 'Sports Festivals',
    category: 'Sports',
    subtitle: 'Fair play, campus spirit, and friendly rivalries',
    history:
      'Campus sports meets trace back to classic collegiate field days organized to balance academic study with physical wellness, camaraderie, and inter-hostel spirit.',
    importance:
      'Sports festivals encourage healthy habits, resilience, sportsmanship, and inclusive participation across beginners and varsity athletes alike.',
    traditions: [
      'Torch relay and athlete oath of fair play at the opening whistle',
      'House or department cheering squads with hand-painted banners',
      'Mixed-team knockout brackets welcoming newcomers',
      'Medal podium and sportsmanship award ceremony',
    ],
    celebration: {
      timing: 'Early morning matches and breezy late-afternoon finals',
      attireAndDecor: 'Team jerseys, bibs, pennant flags, chalk field lines, and scoreboard boards',
      signatureFoods: 'Electrolyte drinks, banana splits, energy bars, smoothies, and wraps',
      activities: '3v3 basketball, futsal, relay races, tug-of-war, and table tennis',
    },
    funFact:
      'Tug-of-war was once an official Olympic event and remains a favorite crowd-pleaser at college sports fests.',
  },
  Food: {
    id: 'guide_food',
    title: 'Food Festivals',
    category: 'Food',
    subtitle: 'Flavors, heritage recipes, and student-run pop-ups',
    history:
      'Campus food festivals evolved from multicultural potlucks and charity bake sales into bustling alleys where student teams share family recipes, street food twists, and regional delicacies.',
    importance:
      'Food brings everyone to one table. It teaches budgeting, hygiene, entrepreneurship, and cultural appreciation through shared flavors.',
    traditions: [
      'Student-designed stall menus spotlighting hometown specialties',
      'Blind taste tests and friendly cook-off judging rounds',
      'Zero-waste serving stations using leaf plates and reusable cups',
      'Sharing leftover packaged food with local community shelters',
    ],
    celebration: {
      timing: 'Midday lunch rush through breezy evening snacking',
      attireAndDecor: 'Aprons, chalkboard menus, checkered cloths, bunting, and warm lanterns',
      signatureFoods: 'Regional street snacks, homemade desserts, herbal coolers, and fusion bowls',
      activities: 'Cook-offs, plating contests, recipe wall swaps, and live tasting counters',
    },
    funFact:
      'Recipe cards collected at student food fests often turn into beloved hostel-community cookbooks.',
  },
};

export function getFestivalGuide(festival: Festival): FestivalGuide {
  const base = CATEGORY_GUIDES[festival.category];
  return {
    ...base,
    id: `guide_${festival.id}`,
    title: festival.name,
    subtitle: festival.tagline || base.subtitle,
  };
}
