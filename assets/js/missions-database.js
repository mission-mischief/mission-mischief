/**
 * Mission Mischief — Mission Database
 * 72 templates. Engine picks location + content at deal time.
 *
 * location_types: keys matching DataSources.ENDPOINTS
 * unsafe_locations: content.json unsafe_locations values to block
 * home_ok: can be dealt at 0-mile radius
 * proof_type: 'video' | 'photo' | 'video+photo'
 * repeatable: false = skip if in completedMissions
 */

const MISSIONS = [

  // ── Setup (onboarding only, not random) ───────────────────────────────────
  {
    id: 'M1', type: 'setup', points: 0,
    title: 'Welcome to the Chaos',
    directions: 'You made it. Now let\'s see if you can handle what comes next.',
    location_types: [], home_ok: true, proof_type: 'none', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M2', type: 'setup', points: 3,
    title: 'Follow Directions Like a Kindergartener',
    directions: 'Install this app to your home screen. Mayhem demands it.',
    location_types: [], home_ok: true, proof_type: 'screenshot', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M3', type: 'setup', points: 3,
    title: 'Set Up Your Tip Jar',
    directions: 'Enter your Buy Me a Coffee URL. Every map pin you drop will have a "Buy them a beer" button. Get paid for your chaos.',
    location_types: [], home_ok: true, proof_type: 'none', repeatable: false,
    unsafe_locations: [],
  },

  // ── Skip missions (always available) ─────────────────────────────────────
  {
    id: 'M68', type: 'skip', points: 5,
    title: 'Pick Up a Bag of Trash',
    directions: 'Grab a trash bag. Fill it. Post the proof. Debt cleared.',
    location_types: [], home_ok: true, proof_type: 'photo', repeatable: true,
    unsafe_locations: [],
  },
  {
    id: 'M69', type: 'skip', points: 5,
    title: 'Do a Recycling Run',
    directions: 'Collect recyclables from your neighborhood. Post the haul. Debt cleared.',
    location_types: [], home_ok: true, proof_type: 'photo', repeatable: true,
    unsafe_locations: [],
  },

  // ── Content pool missions (random item pulled at deal time) ───────────────
  {
    id: 'M66', type: 'quote', points: 5,
    title: 'Deliver the Line',
    directions: 'Say this movie quote in public. Full conviction. No context.',
    location_types: [], home_ok: false, proof_type: 'video', repeatable: true,
    unsafe_locations: ['elder_care', 'childrens_hospital'],
  },
  {
    id: 'M72', type: 'tvquote', points: 5,
    title: 'Drop the Quote',
    directions: 'Deliver this TV quote to a real human being.',
    location_types: [], home_ok: true, proof_type: 'video', repeatable: true,
    unsafe_locations: [],
  },
  {
    id: 'M67', type: 'home', points: 3,
    title: 'Home Alone Mission',
    directions: 'Do this at home. On camera. No excuses.',
    location_types: [], home_ok: true, proof_type: 'video', repeatable: true,
    unsafe_locations: [],
  },
  {
    id: 'M70', type: 'tiktok', points: 5,
    title: 'TikTok Challenge',
    directions: 'Complete this challenge. Post it. Tag it.',
    location_types: [], home_ok: true, proof_type: 'video', repeatable: true,
    unsafe_locations: [],
  },

  // ── Library missions ──────────────────────────────────────────────────────
  {
    id: 'M4', type: 'prank', points: 5,
    title: 'Ask a Librarian for Help Finding "The Book"',
    directions: 'Walk up to the reference desk and ask them to help you find "the book that changed everything." When they ask which one, say "I don\'t know, that\'s why I need your help."',
    location_types: ['libraries'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M5', type: 'goodwill', points: 5,
    title: 'Read to a Stranger',
    directions: 'Find someone sitting alone in the library. Ask if you can read them a paragraph from whatever book is nearest. One paragraph. That\'s it.',
    location_types: ['libraries'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M6', type: 'prank', points: 5,
    title: 'Check Out the Most Unhinged Book You Can Find',
    directions: 'Browse the shelves until you find the most unhinged title. Check it out. Film the cover reveal.',
    location_types: ['libraries'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M7', type: 'goodwill', points: 5,
    title: 'Leave a Note in a Book',
    directions: 'Write an encouraging note on a sticky note. Leave it inside a random book on the shelf. Film yourself doing it.',
    location_types: ['libraries'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },

  // ── Museum missions ───────────────────────────────────────────────────────
  {
    id: 'M8', type: 'prank', points: 5,
    title: 'Stand Next to Art and Pretend You Made It',
    directions: 'Find a piece of art. Stand next to it with your arms crossed. When anyone walks by, nod slowly like you\'re the artist.',
    location_types: ['museums'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M9', type: 'goodwill', points: 5,
    title: 'Give a Stranger a Fake Tour',
    directions: 'Find a stranger at the museum. Offer to give them a tour. Make up everything. Be confident.',
    location_types: ['museums'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M10', type: 'prank', points: 5,
    title: 'Write a Fake Exhibit Description',
    directions: 'Find an exhibit with no placard or a confusing one. Write your own description on a notepad and read it aloud to yourself like you\'re studying.',
    location_types: ['museums'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },

  // ── Shelter missions ──────────────────────────────────────────────────────
  {
    id: 'M11', type: 'goodwill', points: 10,
    title: 'Volunteer for One Hour',
    directions: 'Walk in. Ask if they need help for an hour. Do whatever they say. Film the before and after.',
    location_types: ['shelters'], home_ok: false, proof_type: 'video+photo', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M12', type: 'goodwill', points: 5,
    title: 'Donate Something You Actually Like',
    directions: 'Bring something you actually use and like. Not the junk in the back of your closet. Film the drop-off.',
    location_types: ['shelters'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M13', type: 'prank', points: 5,
    title: 'Ask What They Need Most',
    directions: 'Walk in and ask "What\'s the one thing you need most right now that nobody ever brings?" Film the answer.',
    location_types: ['shelters'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },

  // ── Goodwill missions ─────────────────────────────────────────────────────
  {
    id: 'M14', type: 'prank', points: 5,
    title: 'Find the Most Unhinged Item for Sale',
    directions: 'Browse until you find the most unhinged item on the floor. Film the discovery. Bonus points if you buy it.',
    location_types: ['goodwill'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M15', type: 'prank', points: 5,
    title: 'Try On the Worst Outfit You Can Build',
    directions: 'Build the worst complete outfit from the racks. Try it on. Film the reveal.',
    location_types: ['goodwill'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M16', type: 'goodwill', points: 5,
    title: 'Buy Something for a Stranger',
    directions: 'Find something under $5. Find a stranger. Give it to them. Film the handoff.',
    location_types: ['goodwill'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },

  // ── Coffee shop missions ──────────────────────────────────────────────────
  {
    id: 'M17', type: 'prank', points: 5,
    title: 'Order Something That Doesn\'t Exist',
    directions: 'Walk up and order a drink with complete confidence that doesn\'t exist on the menu. See how far they go.',
    location_types: ['coffee'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M18', type: 'goodwill', points: 5,
    title: 'Pay It Forward',
    directions: 'Pay for the order of the person behind you. Film your own face when you do it.',
    location_types: ['coffee'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M19', type: 'prank', points: 5,
    title: 'Give a Fake Name',
    directions: 'Give the most unhinged fake name you can think of when they ask. Film the callout.',
    location_types: ['coffee'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },

  // ── Food missions ─────────────────────────────────────────────────────────
  {
    id: 'M20', type: 'prank', points: 5,
    title: 'Ask to Speak to the Chef About a Compliment',
    directions: 'Ask to speak to the chef — not to complain, but to compliment something specific. Film the interaction.',
    location_types: ['food'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M21', type: 'prank', points: 5,
    title: 'Order Off-Menu with Full Confidence',
    directions: 'Order something that isn\'t on the menu like you\'ve ordered it there a hundred times.',
    location_types: ['food'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M22', type: 'goodwill', points: 5,
    title: 'Leave a Ridiculous Tip Note',
    directions: 'Leave a tip with a handwritten note that is either deeply encouraging or completely unhinged. Film writing it.',
    location_types: ['food'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },

  // ── Retail missions ───────────────────────────────────────────────────────
  {
    id: 'M23', type: 'prank', points: 5,
    title: 'Ask an Employee the Most Unanswerable Question',
    directions: 'Find an employee and ask them a question about their product that has no good answer. Be polite. Be relentless.',
    location_types: ['retail'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M24', type: 'prank', points: 5,
    title: 'Try On Something You Would Never Buy',
    directions: 'Find the item you would least likely ever purchase. Try it on. Film the mirror moment.',
    location_types: ['retail'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },

  // ── Entertainment missions ────────────────────────────────────────────────
  {
    id: 'M25', type: 'prank', points: 5,
    title: 'Narrate What\'s Happening Around You Like a Nature Documentary',
    directions: 'Stand somewhere busy. Narrate the people around you in your best David Attenborough voice. At least 30 seconds.',
    location_types: ['entertainment'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M26', type: 'prank', points: 5,
    title: 'Challenge a Stranger to Something',
    directions: 'Challenge a stranger to something harmless and immediate — thumb war, rock paper scissors, staring contest. Film it.',
    location_types: ['entertainment'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },

  // ── Pet store missions ────────────────────────────────────────────────────
  {
    id: 'M27', type: 'prank', points: 5,
    title: 'Have a Serious Conversation with an Animal',
    directions: 'Find an animal in the store. Have a full serious one-sided conversation with it about your life. At least 45 seconds.',
    location_types: ['pet'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M28', type: 'goodwill', points: 5,
    title: 'Buy a Toy for a Shelter Animal',
    directions: 'Buy a toy or treat. Drop it off at the nearest animal shelter. Film both stops.',
    location_types: ['pet'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },

  // ── Health missions ───────────────────────────────────────────────────────
  {
    id: 'M29', type: 'goodwill', points: 5,
    title: 'Hold the Door for Everyone for 5 Minutes',
    directions: 'Stand at the entrance and hold the door for every single person for 5 full minutes. Film it.',
    location_types: ['health'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },

  // ── Care / senior center missions ─────────────────────────────────────────
  {
    id: 'M64', type: 'goodwill', points: 10,
    title: 'Sit With Someone',
    directions: 'Ask if you can sit with someone for a few minutes. No phone. Just talk. Film the walk-in and walk-out.',
    location_types: ['care'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M65', type: 'goodwill', points: 10,
    title: 'Bring Something Homemade',
    directions: 'Bring something you made — cookies, a card, a drawing. Drop it off. Film the delivery.',
    location_types: ['care'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M73', type: 'goodwill_care', points: 10,
    title: 'Do Something for Someone There',
    directions: 'Show up. Do something for someone. Film it.',
    location_types: ['care'], home_ok: false, proof_type: 'video', repeatable: true,
    unsafe_locations: [],
  },

  // ── Brand missions (any brand location) ──────────────────────────────────
  {
    id: 'M30', type: 'prank', points: 5,
    title: 'Ask for the Manager to Say Something Nice',
    directions: 'Ask to speak to the manager. When they arrive, tell them one specific thing their team did well today. Film the reaction.',
    location_types: ['brands', 'retail', 'food', 'coffee'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M31', type: 'prank', points: 5,
    title: 'Compliment a Stranger\'s Outfit',
    directions: 'Find someone with a genuinely interesting outfit. Tell them specifically what you like about it. Film your own face.',
    location_types: ['brands', 'retail', 'food', 'coffee', 'entertainment'], home_ok: false, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },

  // ── Event missions ────────────────────────────────────────────────────────
  {
    id: 'M32', type: 'special', points: 5,
    title: 'Show Up to a Free Event',
    directions: 'Go to this event. Talk to one person you don\'t know. Film the arrival.',
    location_types: ['events'], home_ok: false, proof_type: 'video', repeatable: true,
    unsafe_locations: [],
  },
  {
    id: 'M33', type: 'special', points: 5,
    title: 'Ask the Event Organizer One Question',
    directions: 'Find whoever is running this event. Ask them one genuine question about it. Film the exchange.',
    location_types: ['events'], home_ok: false, proof_type: 'video', repeatable: true,
    unsafe_locations: [],
  },

  // ── Special / no location ─────────────────────────────────────────────────
  {
    id: 'M34', type: 'special', points: 5,
    title: 'Call Someone You Haven\'t Talked to in a Year',
    directions: 'Pick someone. Call them. Don\'t text first. Film yourself dialing and the first 10 seconds of the call.',
    location_types: [], home_ok: true, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M35', type: 'special', points: 5,
    title: 'Write a Yelp Review for a Place That Deserves It',
    directions: 'Think of a local spot that deserves a great review and has never gotten one. Write it. Post it. Screenshot it.',
    location_types: [], home_ok: true, proof_type: 'photo', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M36', type: 'special', points: 5,
    title: 'Leave a 5-Star Review for a Local Business',
    directions: 'Find a small local business on Google Maps. Leave them a genuine 5-star review with a real sentence. Screenshot it.',
    location_types: [], home_ok: true, proof_type: 'photo', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M37', type: 'special', points: 5,
    title: 'Post Something Encouraging on Social Media',
    directions: 'Post something genuinely encouraging — not vague, not performative. Tag someone specific. Screenshot it.',
    location_types: [], home_ok: true, proof_type: 'photo', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M38', type: 'special', points: 5,
    title: 'Introduce Yourself to a Neighbor',
    directions: 'Knock on a neighbor\'s door. Introduce yourself. Film the walk up.',
    location_types: [], home_ok: true, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M39', type: 'special', points: 5,
    title: 'Do Something Nice for Your Mail Carrier',
    directions: 'Leave a note, a water bottle, or a snack for your mail carrier. Film the setup.',
    location_types: [], home_ok: true, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M40', type: 'prank', points: 5,
    title: 'Wave at Every Car That Passes for 3 Minutes',
    directions: 'Stand somewhere visible. Wave at every single car that passes for 3 full minutes. Film it.',
    location_types: [], home_ok: true, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
  {
    id: 'M41', type: 'prank', points: 5,
    title: 'Narrate Your Own Day Like a Reality Show Confessional',
    directions: 'Film a 60-second reality show confessional about your day so far. Be dramatic. Be specific.',
    location_types: [], home_ok: true, proof_type: 'video', repeatable: false,
    unsafe_locations: [],
  },
];

window.MISSIONS = MISSIONS;
