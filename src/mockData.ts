export interface Guest {
  name: string;
  checkIn: string;
  checkOut: string;
  source: 'Direct' | 'Booking.com' | 'Expedia' | 'Airbnb';
}

export interface Room {
  id: string;
  number: string;
  type: 'Standard' | 'Deluxe' | 'Suite' | 'Penthouse';
  status: 'Clean' | 'Dirty' | 'In-Progress' | 'Inspected' | 'Maintenance';
  occupied: boolean;
  guest?: Guest;
}

export interface Activity {
  id: string;
  time: string;
  type: 'checkin' | 'checkout' | 'cleaning' | 'booking' | 'maintenance';
  message: string;
  user: string;
}

export interface DailyTrend {
  date: string;
  amount: number;
}

export interface OccupancyTrend {
  date: string;
  rate: number;
}

export interface Property {
  id: string;
  name: string;
  slug: string;
  location: string;
  image: string;
  totalRooms: number;
  cleanRooms: number;
  dirtyRooms: number;
  maintenanceRooms: number;
  occupancy: number;
  adr: number;
  revpar: number;
  todayArrivals: number;
  todayDepartures: number;
  revenue: number;
  description: string;
  phone: string;
  email: string;
  rating: number;
  rooms: Room[];
  recentActivity: Activity[];
  dailyOccupancyTrend: OccupancyTrend[];
  revenueTrend: DailyTrend[];
}

export const portfolioSummary = {
  overallOccupancy: 78,
  totalDailyRevenue: 14250,
  pendingArrivals: 42,
  channelSyncStatus: 'active',
  channels: [
    { name: 'Booking.com', status: 'connected', latency: '45ms', bookingsToday: 18 },
    { name: 'Expedia Group', status: 'connected', latency: '120ms', bookingsToday: 9 },
    { name: 'Airbnb', status: 'connected', latency: '80ms', bookingsToday: 11 },
    { name: 'Google Hotels', status: 'connected', latency: '60ms', bookingsToday: 4 }
  ],
  revenueHistory: [
    { date: 'Jul 01', amount: 12400 },
    { date: 'Jul 02', amount: 13100 },
    { date: 'Jul 03', amount: 14800 },
    { date: 'Jul 04', amount: 15600 },
    { date: 'Jul 05', amount: 13900 },
    { date: 'Jul 06', amount: 14100 },
    { date: 'Jul 07', amount: 14250 }
  ],
  occupancyHistory: [
    { date: 'Jul 01', rate: 74 },
    { date: 'Jul 02', rate: 76 },
    { date: 'Jul 03', rate: 81 },
    { date: 'Jul 04', rate: 84 },
    { date: 'Jul 05', rate: 77 },
    { date: 'Jul 06', rate: 77 },
    { date: 'Jul 07', rate: 78 }
  ]
};

// Generates detailed mock rooms for a property
const generateRooms = (propertySlug: string, count: number, occupancyRate: number): Room[] => {
  const types: Array<'Standard' | 'Deluxe' | 'Suite' | 'Penthouse'> = ['Standard', 'Standard', 'Deluxe', 'Deluxe', 'Suite', 'Penthouse'];
  const rooms: Room[] = [];
  const floors = Math.ceil(count / 10);
  
  // Seedable random helper to maintain consistency
  let seed = propertySlug.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const random = () => {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  };

  const firstNames = ['James', 'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Oliver', 'Isabella', 'Sophia', 'Lucas', 'Charlotte', 'Mason', 'Amelia'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez'];

  for (let i = 0; i < count; i++) {
    const floor = Math.floor(i / 10) + 1;
    const roomNum = i % 10 + 1;
    const number = `${floor}${roomNum.toString().padStart(2, '0')}`;
    const type = types[Math.floor(random() * types.length)];
    const occupied = random() < (occupancyRate / 100);
    
    // Status generation
    let status: 'Clean' | 'Dirty' | 'In-Progress' | 'Inspected' | 'Maintenance' = 'Clean';
    if (occupied) {
      const randStatus = random();
      if (randStatus < 0.15) status = 'Dirty';
      else if (randStatus < 0.25) status = 'In-Progress';
      else status = 'Clean';
    } else {
      const randStatus = random();
      if (randStatus < 0.20) status = 'Dirty';
      else if (randStatus < 0.32) status = 'In-Progress';
      else if (randStatus < 0.42) status = 'Inspected';
      else if (randStatus < 0.47) status = 'Maintenance';
    }

    let guest: Guest | undefined = undefined;
    if (occupied) {
      const fName = firstNames[Math.floor(random() * firstNames.length)];
      const lName = lastNames[Math.floor(random() * lastNames.length)];
      const checkInOffset = Math.floor(random() * 3) + 1;
      const checkOutOffset = Math.floor(random() * 4) + 1;
      const sources: Array<Guest['source']> = ['Direct', 'Booking.com', 'Expedia', 'Airbnb'];
      const source = sources[Math.floor(random() * sources.length)];
      
      guest = {
        name: `${fName} ${lName}`,
        checkIn: `Jul 0${7 - checkInOffset}`,
        checkOut: `Jul ${7 + checkOutOffset}`,
        source
      };
    }

    rooms.push({
      id: `${propertySlug}-rm-${number}`,
      number,
      type,
      status,
      occupied,
      guest
    });
  }

  return rooms;
};

// Generates static activity list
const generateActivity = (propertySlug: string): Activity[] => {
  return [
    {
      id: `${propertySlug}-act-1`,
      time: '10:42 AM',
      type: 'checkin',
      message: 'Room 204: Guest Liam Smith checked in (Booking.com)',
      user: 'Sarah Connor (Front Desk)'
    },
    {
      id: `${propertySlug}-act-2`,
      time: '09:15 AM',
      type: 'checkout',
      message: 'Room 102: Guest Olivia Brown checked out',
      user: 'Sarah Connor (Front Desk)'
    },
    {
      id: `${propertySlug}-act-3`,
      time: '08:30 AM',
      type: 'cleaning',
      message: 'Room 312: Status updated to Clean',
      user: 'John Doe (Housekeeping)'
    },
    {
      id: `${propertySlug}-act-4`,
      time: '07:45 AM',
      type: 'booking',
      message: 'New Direct Booking: Room 402 for Jul 12-15',
      user: 'System (Sync Engine)'
    },
    {
      id: `${propertySlug}-act-5`,
      time: '06:00 AM',
      type: 'maintenance',
      message: 'Room 105: AC repair order logged',
      user: 'Marcus Vance (Maintenance)'
    }
  ];
};

export const initialProperties: Property[] = [
  {
    id: 'prop-1',
    name: 'Grand Horizon Resort',
    slug: 'grand-horizon-resort',
    location: 'Miami Beach, FL',
    image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=800&q=80',
    totalRooms: 120,
    cleanRooms: 98,
    dirtyRooms: 18,
    maintenanceRooms: 4,
    occupancy: 82,
    adr: 320,
    revpar: 262.4,
    todayArrivals: 15,
    todayDepartures: 11,
    revenue: 4200,
    rating: 4.8,
    description: 'A beautiful luxury beachfront resort featuring oceanfront pools, premium spas, and private villas on Miami Beach.',
    phone: '+1 (305) 555-0190',
    email: 'frontdesk@grandhorizonresort.com',
    rooms: [],
    recentActivity: [],
    dailyOccupancyTrend: [
      { date: 'Jul 01', rate: 78 },
      { date: 'Jul 02', rate: 80 },
      { date: 'Jul 03', rate: 81 },
      { date: 'Jul 04', rate: 85 },
      { date: 'Jul 05', rate: 83 },
      { date: 'Jul 06', rate: 82 },
      { date: 'Jul 07', rate: 82 }
    ],
    revenueTrend: [
      { date: 'Jul 01', amount: 3800 },
      { date: 'Jul 02', amount: 3950 },
      { date: 'Jul 03', amount: 4100 },
      { date: 'Jul 04', amount: 4400 },
      { date: 'Jul 05', amount: 4250 },
      { date: 'Jul 06', amount: 4180 },
      { date: 'Jul 07', amount: 4200 }
    ]
  },
  {
    id: 'prop-2',
    name: 'Urban Elite Boutique',
    slug: 'urban-elite-boutique',
    location: 'Manhattan, NY',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
    totalRooms: 85,
    cleanRooms: 68,
    dirtyRooms: 12,
    maintenanceRooms: 5,
    occupancy: 74,
    adr: 290,
    revpar: 214.6,
    todayArrivals: 8,
    todayDepartures: 9,
    revenue: 2850,
    rating: 4.6,
    description: 'Sleek loft apartments and luxury penthouses located in the heart of SoHo with rooftop views of the skyline.',
    phone: '+1 (212) 555-0144',
    email: 'stay@urbaneliteboutique.com',
    rooms: [],
    recentActivity: [],
    dailyOccupancyTrend: [
      { date: 'Jul 01', rate: 70 },
      { date: 'Jul 02', rate: 72 },
      { date: 'Jul 03', rate: 75 },
      { date: 'Jul 04', rate: 76 },
      { date: 'Jul 05', rate: 73 },
      { date: 'Jul 06', rate: 74 },
      { date: 'Jul 07', rate: 74 }
    ],
    revenueTrend: [
      { date: 'Jul 01', amount: 2600 },
      { date: 'Jul 02', amount: 2700 },
      { date: 'Jul 03', amount: 2900 },
      { date: 'Jul 04', amount: 3000 },
      { date: 'Jul 05', amount: 2800 },
      { date: 'Jul 06', amount: 2820 },
      { date: 'Jul 07', amount: 2850 }
    ]
  },
  {
    id: 'prop-3',
    name: 'Oceanview Coastal Villa',
    slug: 'oceanview-coastal-villa',
    location: 'Malibu, CA',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
    totalRooms: 30,
    cleanRooms: 24,
    dirtyRooms: 4,
    maintenanceRooms: 2,
    occupancy: 90,
    adr: 450,
    revpar: 405.0,
    todayArrivals: 5,
    todayDepartures: 3,
    revenue: 1950,
    rating: 4.9,
    description: 'Exclusive clifftop villas offering individual beach access, saltwater infinity pools, and five-star hospitality.',
    phone: '+1 (310) 555-0125',
    email: 'concierge@oceanviewmalibu.com',
    rooms: [],
    recentActivity: [],
    dailyOccupancyTrend: [
      { date: 'Jul 01', rate: 85 },
      { date: 'Jul 02', rate: 90 },
      { date: 'Jul 03', rate: 90 },
      { date: 'Jul 04', rate: 95 },
      { date: 'Jul 05', rate: 90 },
      { date: 'Jul 06', rate: 88 },
      { date: 'Jul 07', rate: 90 }
    ],
    revenueTrend: [
      { date: 'Jul 01', amount: 1800 },
      { date: 'Jul 02', amount: 1950 },
      { date: 'Jul 03', amount: 1950 },
      { date: 'Jul 04', amount: 2100 },
      { date: 'Jul 05', amount: 1950 },
      { date: 'Jul 06', amount: 1900 },
      { date: 'Jul 07', amount: 1950 }
    ]
  },
  {
    id: 'prop-4',
    name: 'Alpine Summit Lodge',
    slug: 'alpine-summit-lodge',
    location: 'Aspen, CO',
    image: 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=800&q=80',
    totalRooms: 60,
    cleanRooms: 48,
    dirtyRooms: 9,
    maintenanceRooms: 3,
    occupancy: 68,
    adr: 240,
    revpar: 163.2,
    todayArrivals: 4,
    todayDepartures: 6,
    revenue: 1500,
    rating: 4.5,
    description: 'Cozy timber and stone lodge located directly slopeside with hot tubs, ski valet service, and mountain views.',
    phone: '+1 (970) 555-0158',
    email: 'info@alpinesummitlodge.com',
    rooms: [],
    recentActivity: [],
    dailyOccupancyTrend: [
      { date: 'Jul 01', rate: 65 },
      { date: 'Jul 02', rate: 65 },
      { date: 'Jul 03', rate: 70 },
      { date: 'Jul 04', rate: 72 },
      { date: 'Jul 05', rate: 68 },
      { date: 'Jul 06', rate: 67 },
      { date: 'Jul 07', rate: 68 }
    ],
    revenueTrend: [
      { date: 'Jul 01', amount: 1400 },
      { date: 'Jul 02', amount: 1400 },
      { date: 'Jul 03', amount: 1550 },
      { date: 'Jul 04', amount: 1600 },
      { date: 'Jul 05', amount: 1500 },
      { date: 'Jul 06', amount: 1480 },
      { date: 'Jul 07', amount: 1500 }
    ]
  },
  {
    id: 'prop-5',
    name: 'Serene Oasis Sanctuary',
    slug: 'serene-oasis-sanctuary',
    location: 'Sedona, AZ',
    image: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&q=80',
    totalRooms: 45,
    cleanRooms: 38,
    dirtyRooms: 5,
    maintenanceRooms: 2,
    occupancy: 80,
    adr: 210,
    revpar: 168.0,
    todayArrivals: 3,
    todayDepartures: 4,
    revenue: 1250,
    rating: 4.7,
    description: 'Wellness-focused red rock enclave providing guided meditation, stargazing patios, and geothermal spring access.',
    phone: '+1 (928) 555-0111',
    email: 'wellness@sereneoasis.com',
    rooms: [],
    recentActivity: [],
    dailyOccupancyTrend: [
      { date: 'Jul 01', rate: 75 },
      { date: 'Jul 02', rate: 78 },
      { date: 'Jul 03', rate: 80 },
      { date: 'Jul 04', rate: 82 },
      { date: 'Jul 05', rate: 80 },
      { date: 'Jul 06', rate: 80 },
      { date: 'Jul 07', rate: 80 }
    ],
    revenueTrend: [
      { date: 'Jul 01', amount: 1100 },
      { date: 'Jul 02', amount: 1200 },
      { date: 'Jul 03', amount: 1250 },
      { date: 'Jul 04', amount: 1300 },
      { date: 'Jul 05', amount: 1250 },
      { date: 'Jul 06', amount: 1250 },
      { date: 'Jul 07', amount: 1250 }
    ]
  },
  {
    id: 'prop-6',
    name: 'The Heritage Manor',
    slug: 'the-heritage-manor',
    location: 'Savannah, GA',
    image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=800&q=80',
    totalRooms: 40,
    cleanRooms: 32,
    dirtyRooms: 6,
    maintenanceRooms: 2,
    occupancy: 75,
    adr: 180,
    revpar: 135.0,
    todayArrivals: 2,
    todayDepartures: 5,
    revenue: 950,
    rating: 4.4,
    description: 'An elegant antebellum estate refurbished into a high-society luxury boutique inn overlooking historic Forsyth Park.',
    phone: '+1 (912) 555-0133',
    email: 'concierge@heritagemanorsavannah.com',
    rooms: [],
    recentActivity: [],
    dailyOccupancyTrend: [
      { date: 'Jul 01', rate: 70 },
      { date: 'Jul 02', rate: 72 },
      { date: 'Jul 03', rate: 74 },
      { date: 'Jul 04', rate: 76 },
      { date: 'Jul 05', rate: 75 },
      { date: 'Jul 06', rate: 75 },
      { date: 'Jul 07', rate: 75 }
    ],
    revenueTrend: [
      { date: 'Jul 01', amount: 880 },
      { date: 'Jul 02', amount: 910 },
      { date: 'Jul 03', amount: 940 },
      { date: 'Jul 04', amount: 960 },
      { date: 'Jul 05', amount: 950 },
      { date: 'Jul 06', amount: 950 },
      { date: 'Jul 07', amount: 950 }
    ]
  },
  {
    id: 'prop-7',
    name: 'Luxe Haven Suites',
    slug: 'luxe-haven-suites',
    location: 'Las Vegas, NV',
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80',
    totalRooms: 150,
    cleanRooms: 122,
    dirtyRooms: 22,
    maintenanceRooms: 6,
    occupancy: 85,
    adr: 220,
    revpar: 187.0,
    todayArrivals: 2,
    todayDepartures: 14,
    revenue: 5100,
    rating: 4.7,
    description: 'Vibrant non-gaming high-rise suites providing top-tier sky decks, Michelin-starred fine dining, and elite concierge care.',
    phone: '+1 (702) 555-0188',
    email: 'vip@luxehavensuites.com',
    rooms: [],
    recentActivity: [],
    dailyOccupancyTrend: [
      { date: 'Jul 01', rate: 80 },
      { date: 'Jul 02', rate: 82 },
      { date: 'Jul 03', rate: 86 },
      { date: 'Jul 04', rate: 88 },
      { date: 'Jul 05', rate: 85 },
      { date: 'Jul 06', rate: 84 },
      { date: 'Jul 07', rate: 85 }
    ],
    revenueTrend: [
      { date: 'Jul 01', amount: 4800 },
      { date: 'Jul 02', amount: 4920 },
      { date: 'Jul 03', amount: 5160 },
      { date: 'Jul 04', amount: 5280 },
      { date: 'Jul 05', amount: 5100 },
      { date: 'Jul 06', amount: 5040 },
      { date: 'Jul 07', amount: 5100 }
    ]
  },
  {
    id: 'prop-8',
    name: 'Emerald Lake Chalet',
    slug: 'emerald-lake-chalet',
    location: 'Lake Tahoe, CA',
    image: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=800&q=80',
    totalRooms: 50,
    cleanRooms: 41,
    dirtyRooms: 7,
    maintenanceRooms: 2,
    occupancy: 76,
    adr: 230,
    revpar: 174.8,
    todayArrivals: 2,
    todayDepartures: 5,
    revenue: 1350,
    rating: 4.6,
    description: 'Sustainably built premium timber lodges nestled in the pines directly facing Lake Tahoe. Complete with private pier.',
    phone: '+1 (530) 555-0177',
    email: 'info@emeraldlaketahoe.com',
    rooms: [],
    recentActivity: [],
    dailyOccupancyTrend: [
      { date: 'Jul 01', rate: 70 },
      { date: 'Jul 02', rate: 72 },
      { date: 'Jul 03', rate: 75 },
      { date: 'Jul 04', rate: 78 },
      { date: 'Jul 05', rate: 76 },
      { date: 'Jul 06', rate: 75 },
      { date: 'Jul 07', rate: 76 }
    ],
    revenueTrend: [
      { date: 'Jul 01', amount: 1200 },
      { date: 'Jul 02', amount: 1250 },
      { date: 'Jul 03', amount: 1320 },
      { date: 'Jul 04', amount: 1380 },
      { date: 'Jul 05', amount: 1350 },
      { date: 'Jul 06', amount: 1330 },
      { date: 'Jul 07', amount: 1350 }
    ]
  },
  {
    id: 'prop-9',
    name: 'Metro Loft Hotel',
    slug: 'metro-loft-hotel',
    location: 'Chicago, IL',
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
    totalRooms: 90,
    cleanRooms: 75,
    dirtyRooms: 12,
    maintenanceRooms: 3,
    occupancy: 72,
    adr: 190,
    revpar: 136.8,
    todayArrivals: 1,
    todayDepartures: 10,
    revenue: 2100,
    rating: 4.3,
    description: 'Industrial-chic guest quarters boasting exposed brick, towering iron beams, and dynamic underground bar scenes.',
    phone: '+1 (312) 555-0155',
    email: 'desk@metroloftchicago.com',
    rooms: [],
    recentActivity: [],
    dailyOccupancyTrend: [
      { date: 'Jul 01', rate: 68 },
      { date: 'Jul 02', rate: 70 },
      { date: 'Jul 03', rate: 73 },
      { date: 'Jul 04', rate: 74 },
      { date: 'Jul 05', rate: 72 },
      { date: 'Jul 06', rate: 71 },
      { date: 'Jul 07', rate: 72 }
    ],
    revenueTrend: [
      { date: 'Jul 01', amount: 1950 },
      { date: 'Jul 02', amount: 2000 },
      { date: 'Jul 03', amount: 2120 },
      { date: 'Jul 04', amount: 2150 },
      { date: 'Jul 05', amount: 2100 },
      { date: 'Jul 06', amount: 2070 },
      { date: 'Jul 07', amount: 2100 }
    ]
  },
  {
    id: 'prop-10',
    name: 'Whispering Pines Cabin',
    slug: 'whispering-pines-cabin',
    location: 'Smoky Mountains, TN',
    image: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80',
    totalRooms: 25,
    cleanRooms: 21,
    dirtyRooms: 3,
    maintenanceRooms: 1,
    occupancy: 84,
    adr: 170,
    revpar: 142.8,
    todayArrivals: 1,
    todayDepartures: 2,
    revenue: 800,
    rating: 4.8,
    description: 'Secluded luxury chalets situated high in the Smoky Mountains canopy, boasting fire pits and private creeks.',
    phone: '+1 (865) 555-0101',
    email: 'welcome@whisperingpinescabin.com',
    rooms: [],
    recentActivity: [],
    dailyOccupancyTrend: [
      { date: 'Jul 01', rate: 80 },
      { date: 'Jul 02', rate: 80 },
      { date: 'Jul 03', rate: 84 },
      { date: 'Jul 04', rate: 88 },
      { date: 'Jul 05', rate: 84 },
      { date: 'Jul 06', rate: 84 },
      { date: 'Jul 07', rate: 84 }
    ],
    revenueTrend: [
      { date: 'Jul 01', amount: 760 },
      { date: 'Jul 02', amount: 760 },
      { date: 'Jul 03', amount: 800 },
      { date: 'Jul 04', amount: 840 },
      { date: 'Jul 05', amount: 800 },
      { date: 'Jul 06', amount: 800 },
      { date: 'Jul 07', amount: 800 }
    ]
  }
];

// Initialize all list properties with seeded rooms and activities
initialProperties.forEach(prop => {
  prop.rooms = generateRooms(prop.slug, prop.totalRooms, prop.occupancy);
  prop.recentActivity = generateActivity(prop.slug);
});
