import { EventCategory, FestivalCategory } from './types';

export interface TraditionalGame {
  id: string;
  title: string;
  category: FestivalCategory;
  eventCategory: EventCategory;
  players: string;
  duration: string;
  difficulty: 'Easy' | 'Medium' | 'Lively';
  summary: string;
  howToPlay: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  fact: string;
}

export interface CelebrationIdea {
  id: string;
  title: string;
  theme: 'Eco Decor' | 'Heritage' | 'Food & Stalls' | 'Stage & Finale';
  budgetTier: 'Low Cost' | 'Medium';
  description: string;
}

export const TRADITIONAL_GAMES: TraditionalGame[] = [
  {
    id: 'game_uriyadi',
    title: 'Uriyadi (Pot Breaking)',
    category: 'Traditional',
    eventCategory: 'Traditional',
    players: '1 at a time (Teams)',
    duration: '45 mins',
    difficulty: 'Lively',
    summary: 'Blindfolded players guided by teammates try to tap a hanging painted clay pot.',
    howToPlay:
      'Hang a clay pot safely on a rope over soft ground. Each player gets 60 seconds while friends cheer directions from the sidelines.',
  },
  {
    id: 'game_pallanguzhi',
    title: 'Pallanguzhi Championship',
    category: 'Traditional',
    eventCategory: 'Traditional',
    players: '2 per board',
    duration: '30 mins',
    difficulty: 'Easy',
    summary: 'Classic South Indian strategy board game played with shells or tamarind seeds.',
    howToPlay:
      'Players take turns scooping seeds from a pit and dropping them one by one around the board. Whoever collects the most seeds wins!',
  },
  {
    id: 'game_kolam',
    title: 'Sunrise Kolam Speed Art',
    category: 'Traditional',
    eventCategory: 'Traditional',
    players: 'Teams of 2–3',
    duration: '60 mins',
    difficulty: 'Medium',
    summary: 'Symmetrical eco-friendly rice flour and flower petal courtyard patterns.',
    howToPlay:
      'Give teams equal portions of natural rice flour and marigold petals. Judge on symmetry, neatness, creativity, and heritage theme.',
  },
  {
    id: 'game_drum_circle',
    title: 'Native Percussion Rhythm Circle',
    category: 'Native',
    eventCategory: 'Native',
    players: '10–30 students',
    duration: '40 mins',
    difficulty: 'Lively',
    summary: 'Interactive circle introducing traditional folk beats with Parai, Dhol, or Djembe.',
    howToPlay:
      'A student or guest leader taps a 4-beat pattern and the whole circle echoes it back, layering faster folk rhythms together.',
  },
  {
    id: 'game_pottery',
    title: 'Terracotta & Bamboo Craft Corner',
    category: 'Native',
    eventCategory: 'Native',
    players: 'Open walk-in',
    duration: '90 mins',
    difficulty: 'Easy',
    summary: 'Hands-on mini craft workshop celebrating indigenous earthen art.',
    howToPlay:
      'Set up shaded tables with air-dry clay, natural pigments, and bamboo coasters. Every student takes home a handmade keepsake.',
  },
  {
    id: 'game_tug',
    title: 'Grand Tug-of-War Showdown',
    category: 'Cultural',
    eventCategory: 'Sports',
    players: '8 vs 8 teams',
    duration: '45 mins',
    difficulty: 'Lively',
    summary: 'High-energy inter-department rope pull bringing the loudest campus cheers.',
    howToPlay:
      'Tie a ribbon at center rope over a chalk line. Best 2 out of 3 pulls wins the round—knockout bracket until the finals!',
  },
  {
    id: 'game_spoon',
    title: 'Lemon-and-Spoon Relay',
    category: 'Cultural',
    eventCategory: 'Sports',
    players: 'Teams of 4',
    duration: '25 mins',
    difficulty: 'Easy',
    summary: 'Nostalgic campus relay race testing balance and laughter under pressure.',
    howToPlay:
      'Pass the spoon between teammates without using hands to touch the lemon. Drop it and restart at your line!',
  },
  {
    id: 'game_storytelling',
    title: 'Folk Tales & Heritage Open-Mic',
    category: 'Native',
    eventCategory: 'Cultural',
    players: 'Solo / Duo',
    duration: '50 mins',
    difficulty: 'Medium',
    summary: 'Cozy storytelling circle sharing regional legends, poems, and family traditions.',
    howToPlay:
      'Give each speaker 4 minutes under warm lanterns to share a favorite native myth, humorous village tale, or folk song.',
  },
];

export const FESTIVAL_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'What does the word "Pongal" literally symbolize in harvest celebrations?',
    options: [
      'To boil over in abundance',
      'To plant seeds at midnight',
      'To light sky lanterns',
      'To march with drums',
    ],
    correctIndex: 0,
    fact: 'When sweet rice milk boils over the clay pot, families cheer "Pongalo Pongal!" to welcome prosperity and joy.',
  },
  {
    id: 'q2',
    question: 'Which eco-friendly material is traditionally used to draw Kolam patterns?',
    options: [
      'Synthetic glitter powder',
      'Acrylic floor paint',
      'Rice flour & flower petals',
      'Plastic confetti strips',
    ],
    correctIndex: 2,
    fact: 'Traditional rice-flour Kolams are biodegradable and even feed ants and small birds outside the home.',
  },
  {
    id: 'q3',
    question: 'What is Pallanguzhi?',
    options: [
      'A hanging clay pot game',
      'A traditional strategy board game with seeds or shells',
      'A type of silk festival shawl',
      'A harvest bonfire dance',
    ],
    correctIndex: 1,
    fact: 'Pallanguzhi builds counting and strategic thinking skills and has been played across generations in South India.',
  },
  {
    id: 'q4',
    question: 'Why are fresh mango leaves tied across doorways during traditional festivals?',
    options: [
      'To keep away rain clouds',
      'To mark parking zones',
      'To symbolize freshness, welcome, and good fortune',
      'To store dried spices',
    ],
    correctIndex: 2,
    fact: 'Mango leaf torans stay green for days and naturally welcome guests with festive fragrance and beauty.',
  },
  {
    id: 'q5',
    question: 'Which approach best reflects native and indigenous festival traditions?',
    options: [
      'Single-use plastic banners',
      'Natural clayware, leaf plates, and handcrafted decor',
      'Importing disposable foam props',
      'Skipping local artisans completely',
    ],
    correctIndex: 1,
    fact: 'Native celebrations honored local ecosystems with biodegradable crafts, weaving, and earth pigments.',
  },
  {
    id: 'q6',
    question: 'In a student-run festival, what is the smartest way to stay within budget?',
    options: [
      'Guess costs after the event',
      'Skip tracking small receipts',
      'Set a limit early and split costs across planned categories',
      'Spend everything on day one',
    ],
    correctIndex: 2,
    fact: 'Grouping expenses into Stage, Decor, Food, Prizes, and Promo makes student council approvals much faster.',
  },
  {
    id: 'q7',
    question: 'Which game involves blindfolded players tapping a suspended clay pot?',
    options: ['Uriyadi', 'Futsal', 'Chess Blitz', 'Sudoku Relay'],
    correctIndex: 0,
    fact: 'Uriyadi is a lively festival classic full of teamwork, laughter, and careful safety planning.',
  },
  {
    id: 'q8',
    question: 'What makes an unforgettable low-cost cultural fest finale?',
    options: [
      'Leaving trash across the quad',
      'A lantern walk, live student jam, and volunteer thank-you circle',
      'Cancelling award certificates',
      'Ending without music or lights',
    ],
    correctIndex: 1,
    fact: 'Celebrating volunteers and student artists together leaves the whole campus energized for next year.',
  },
];

export const CELEBRATION_IDEAS: CelebrationIdea[] = [
  {
    id: 'idea_1',
    title: 'Zero-Plastic Leaf & Clay Food Alley',
    theme: 'Food & Stalls',
    budgetTier: 'Low Cost',
    description:
      'Replace plastic plates with banana leaves, areca plates, and reusable steel tumblers at every student snack stall.',
  },
  {
    id: 'idea_2',
    title: 'Twilight Lantern & Fairy-Light Walkway',
    theme: 'Eco Decor',
    budgetTier: 'Low Cost',
    description:
      'Line the path from the main gate to the stage with handmade paper lanterns and warm reusable fairy lights for instant magic.',
  },
  {
    id: 'idea_3',
    title: 'Ethnic & Handloom Campus Parade',
    theme: 'Heritage',
    budgetTier: 'Low Cost',
    description:
      'Invite departments to wear regional traditional attire and walk together with banners celebrating linguistic & cultural roots.',
  },
  {
    id: 'idea_4',
    title: 'Live Artisan & Terracotta Booths',
    theme: 'Heritage',
    budgetTier: 'Medium',
    description:
      'Partner with local potters, weavers, and folk painters so students can try crafts firsthand and support native livelihoods.',
  },
  {
    id: 'idea_5',
    title: 'DIY Memory & Gratitude Wall',
    theme: 'Eco Decor',
    budgetTier: 'Low Cost',
    description:
      'Set up a kraft-paper wall with markers where students pin notes about their favorite tradition, friend, or campus memory.',
  },
  {
    id: 'idea_6',
    title: 'Hometown Recipe Swap Counter',
    theme: 'Food & Stalls',
    budgetTier: 'Medium',
    description:
      'Host a friendly tasting hour where students bring signature snacks and recipe cards representing their native towns.',
  },
  {
    id: 'idea_7',
    title: 'Acoustic Sunset Jam + Folk Fusion',
    theme: 'Stage & Finale',
    budgetTier: 'Medium',
    description:
      'Blend classical/folk percussion with indie campus guitarists for a golden-hour set everyone remembers.',
  },
  {
    id: 'idea_8',
    title: 'Volunteer Appreciation & Eco Cleanup Drive',
    theme: 'Stage & Finale',
    budgetTier: 'Low Cost',
    description:
      'Wrap the fest with polaroid group photos, thank-you badges, and a joyful 20-minute green campus reset.',
  },
];
