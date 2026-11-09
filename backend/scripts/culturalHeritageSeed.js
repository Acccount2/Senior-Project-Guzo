import mongoose from 'mongoose';
import dotenv from 'dotenv';
import CulturalHeritage from '../models/heritage/CulturalHeritage.js';

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for Cultural Heritage seeding...');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const culturalHeritageData = [
  {
    title: "Timket (Epiphany) in Gondar",
    subtitle: "Experience Ethiopia's most vibrant and colorful religious festival celebrating the baptism of Jesus.",
    category: "Religious Festival",
    season: "January",
    exactDates: [{ date: "January 19-20", description: "Main celebration dates annually." }],
    location: "Gondar",
    coordinates: { lat: 12.6075, lng: 37.4682 },
    duration: "2-3 days",
    region: "Amhara",
    overview: "Timket is the Ethiopian Orthodox celebration of Epiphany. It is best experienced in Gondar, where the 17th-century Fasilides' Bath is filled with water for a spectacular re-enactment of Christ's baptism. The festival is a riot of color, with priests in ceremonial robes, vibrant umbrellas, and a procession of the Tabot (a model of the Ark of the Covenant).",
    highlights: [
      "The procession of the Tabot from local churches to Fasilides' Bath.",
      "The dawn baptism ceremony where priests bless the water and spray the crowd.",
      "Colorful parades with traditional music and dancing.",
      "Priests and deacons in ornate ceremonial attire."
    ],
    detailedDescription: "The festival begins on the eve of Timket with a procession of the Tabot from each church to a central location. Priests, adorned in rich robes, carry the Tabots on their heads, shielded by embroidered umbrellas. The next morning, the main ceremony takes place, where the water is blessed and sprinkled on the faithful. The celebration continues with feasting, music, and dancing, creating an unforgettable spiritual and cultural spectacle.",
    culturalSignificance: "Timket is one of the most important holidays in the Ethiopian Orthodox Tewahedo Church. It commemorates the baptism of Jesus in the Jordan River. The festival's rituals and processions are a living expression of faith that has been passed down for centuries, recognized by UNESCO as an Intangible Cultural Heritage of Humanity.",
    historicalContext: "The tradition of celebrating Timket dates back to the early days of Christianity in Ethiopia. The elaborate ceremonies in Gondar are particularly famous, set against the backdrop of the city's imperial castles and the historic Fasilides' Bath, built in the 17th century by Emperor Fasilides.",
    images: [
      { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/timket_gondar_1.jpg", caption: "Priests during the Timket procession.", isPrimary: true },
      { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/timket_gondar_2.jpg", caption: "Crowds at Fasilides' Bath for the baptism." }
    ],
    itinerary: [
      {
        day: "Day 1: Ketera (Eve of Timket)",
        activities: ["Arrive in Gondar and witness the afternoon processions.", "See the Tabots being carried to Fasilides' Bath.", "Attend the evening prayer services and vigil."]
      },
      {
        day: "Day 2: Timket Celebration",
        activities: ["Attend the dawn baptism ceremony at Fasilides' Bath.", "Watch the celebratory parades and cultural performances.", "Visit the Royal Enclosure (Fasil Ghebbi)."]
      }
    ],
    practicalInfo: {
      whatToWear: "Modest, respectful clothing. White is traditionally worn by locals. Bring a hat and sunscreen.",
      photography: "Photography is welcome, but be respectful of worshippers. A zoom lens is useful.",
      accommodation: "Book hotels well in advance as Gondar gets very crowded.",
      transportation: "Walking is the best way to experience the processions. Tour operators provide transport."
    },
    tags: ["Timket", "Gondar", "Religious Festival", "UNESCO", "Epiphany"],
    isPublished: true,
    featured: true
  },
  {
    title: "Meskel (Finding of the True Cross) in Addis Ababa",
    subtitle: "Witness the massive Demera bonfire celebration in the heart of Ethiopia's capital.",
    category: "Religious Festival",
    season: "September",
    exactDates: [{ date: "September 26-27", description: "Celebrated annually on these dates." }],
    location: "Meskel Square, Addis Ababa",
    region: "Addis Ababa",
    coordinates: { lat: 9.0104, lng: 38.7614 },
    duration: "1-2 days",
    overview: "Meskel commemorates the 4th-century discovery of the True Cross upon which Jesus was crucified. The festival's centerpiece is the Demera, a massive bonfire built in public squares. In Addis Ababa, the celebration at Meskel Square is the largest, attended by hundreds of thousands of people, high-ranking clergy, and government officials. The lighting of the bonfire is a dramatic and deeply symbolic event.",
    highlights: [
      "The massive Demera bonfire in Meskel Square.",
      "Processions of clergy, choirs, and the public in colorful attire.",
      "Traditional songs and dances performed by various cultural groups.",
      "The collapse of the bonfire, which is believed to predict the year's fortunes."
    ],
    culturalSignificance: "Meskel is a UNESCO-recognized Intangible Cultural Heritage. The bonfire symbolizes the smoke that, according to legend, led Empress Helena to the burial site of the True Cross. It is a festival of light, hope, and the triumph of good over evil.",
    historicalContext: "The celebration of Meskel has been an integral part of Ethiopian Orthodox tradition for over 1,600 years. The festival marks the end of the rainy season and the return of sunny weather, making it a time of both religious and seasonal celebration.",
    images: [
      { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/meskel_addis_1.jpg", caption: "The Demera bonfire in Meskel Square.", isPrimary: true },
      { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/meskel_addis_2.jpg", caption: "Priests leading the Meskel procession." }
    ],
    itinerary: [
      {
        day: "Day 1: Demera Celebration",
        activities: ["Gather at Meskel Square in the afternoon.", "Watch the processions and performances.", "Witness the lighting of the Demera bonfire at sunset."]
      }
    ],
    practicalInfo: {
      whatToWear: "Wear comfortable shoes as there is a lot of standing. Dress modestly.",
      transportation: "Roads around Meskel Square are closed. Plan to walk or use public transport to a nearby point."
    },
    tags: ["Meskel", "Addis Ababa", "Religious Festival", "UNESCO", "Bonfire"],
    isPublished: true,
    featured: false
  },
  {
    title: "Harar Jugol, the Living Museum",
    subtitle: "Explore the ancient walled city, a labyrinth of narrow alleys, colorful markets, and the legendary 'Hyena Men'.",
    category: "Historical Site",
    season: "Year-round",
    location: "Harar",
    region: "Harari",
    coordinates: { lat: 9.3113, lng: 42.1202 },
    duration: "2-3 days",
    overview: "Harar Jugol, a UNESCO World Heritage site, is considered the 'fourth holy city of Islam'. Enclosed by a 16th-century wall, the city is a maze of 368 alleys packed into just one square kilometer. It's a place of vibrant culture, unique architecture, and the world-famous tradition of feeding wild hyenas by hand.",
    highlights: [
      "Wandering through the narrow, winding alleys of the old city.",
      "Visiting traditional Harari houses with their unique interior design.",
      "Experiencing the nightly hyena feeding ceremony.",
      "Exploring the colorful and bustling local markets."
    ],
    culturalSignificance: "Harar has been a major commercial and Islamic learning center for centuries. Its unique urban form, with the traditional Harari houses and the peaceful coexistence of different communities, makes it a living museum of cultural heritage.",
    images: [
      { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/harar_1.jpg", caption: "A colorful alleyway in the walled city of Harar.", isPrimary: true },
      { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/harar_2.jpg", caption: "The famous hyena feeding ceremony at night." }
    ],
    itinerary: [
      {
        day: "Day 1: Arrival and City Exploration",
        activities: ["Arrive in Harar and take a walking tour of the Jugol (walled city).", "Visit the Arthur Rimbaud Museum and a traditional Harari house.", "Witness the hyena feeding ceremony in the evening."]
      },
      {
        day: "Day 2: Markets and Culture",
        activities: ["Explore the Christian and Muslim markets.", "Visit the tomb of Sheikh Abadir, the city's founder.", "Enjoy a traditional Harari coffee ceremony."]
      }
    ],
    practicalInfo: {
      whatToWear: "Conservative dress is recommended. Comfortable walking shoes are essential.",
      accommodation: "Options range from traditional guesthouses inside the walls to modern hotels outside.",
      bestTimeToVisit: "The weather is pleasant year-round, but it's best to avoid the short rainy season (April-May)."
    },
    tags: ["Harar", "UNESCO", "Historical Site", "Hyena", "Culture"],
    isPublished: true,
    featured: true
  },
  {
    title: "Konso Cultural Landscape",
    subtitle: "Discover the ancient terraced hills and fortified stone villages of the Konso people.",
    category: "Cultural Experience",
    season: "Year-round",
    location: "Konso",
    region: "SNNPR",
    coordinates: { lat: 5.333, lng: 37.45 },
    duration: "1-2 days",
    overview: "The Konso Cultural Landscape is a UNESCO World Heritage site renowned for its 400-year-old tradition of stone-walled terraces and fortified hilltop settlements. This living cultural tradition is adapted to the dry, hostile environment. The landscape also features 'wagas' – carved wooden statues erected in honor of deceased heroes.",
    highlights: [
      "Hiking through the extensive stone terraces.",
      "Exploring the fortified traditional villages (paletas).",
      "Viewing the intricately carved waga statues.",
      "Learning about the Konso people's social and agricultural systems."
    ],
    culturalSignificance: "The Konso landscape is a spectacular example of a living cultural tradition stretching back 21 generations. The terraces protect the soil from erosion and are a testament to the ingenuity and communal effort of the Konso people in creating a sustainable agricultural system.",
    images: [
      { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/konso_1.jpg", caption: "Stone terraces of the Konso Cultural Landscape.", isPrimary: true },
      { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/konso_2.jpg", caption: "Traditional waga statues." }
    ],
    itinerary: [
      {
        day: "Day 1: Village and Terrace Tour",
        activities: ["Visit a fortified Konso village like Gamole or Dokatu.", "Hike through the agricultural terraces.", "Meet with village elders and learn about the generational 'mora' huts."]
      }
    ],
    practicalInfo: {
      whatToWear: "Sturdy hiking shoes, light clothing, a hat, and sunscreen.",
      accommodation: "Eco-lodges in and around Konso offer a sustainable stay.",
      transportation: "A 4x4 vehicle is recommended for reaching the area."
    },
    tags: ["Konso", "UNESCO", "Cultural Landscape", "Terraces", "Hiking"],
    isPublished: true,
    featured: false
  },
  {
    title: "Ethiopian Coffee Ceremony (Buna)",
    subtitle: "Participate in one of Ethiopia's most cherished social traditions and the birthplace of coffee.",
    category: "Culinary Heritage",
    season: "Year-round",
    location: "Nationwide (best experienced in Addis Ababa or Harar)",
    region: "All Regions",
    duration: "1-2 hours",
    overview: "Coffee (Buna) is central to Ethiopian culture. The coffee ceremony is an elaborate, ritualistic process of preparing and drinking coffee that is an integral part of social and cultural life. From roasting the green beans to the final pour, the ceremony is a sensory experience and a sign of hospitality and respect.",
    highlights: [
      "The aroma of freshly roasted coffee beans.",
      "Watching the entire process from green bean to cup.",
      "The traditional pouring of coffee from a 'jebena' (clay pot).",
      "Socializing and connecting with locals over three rounds of coffee."
    ],
    culturalSignificance: "Ethiopia is the birthplace of Arabica coffee. The ceremony is a cornerstone of Ethiopian hospitality. Being invited to a coffee ceremony is a sign of friendship and respect. It is a social event where conversation flows and community bonds are strengthened.",
    images: [
      { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/coffee_ceremony_1.jpg", caption: "A traditional Ethiopian coffee ceremony in progress.", isPrimary: true },
      { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/coffee_ceremony_2.jpg", caption: "Pouring coffee from a jebena." }
    ],
    itinerary: [
      {
        day: "The Ceremony",
        activities: ["Watch as green coffee beans are roasted over an open flame.", "Enjoy the aroma as the beans are ground by hand.", "Observe the brewing process in the traditional jebena.", "Sip three ceremonial cups of coffee: Abol, Tona, and Baraka."]
      }
    ],
    practicalInfo: {
      whatToWear: "Casual and comfortable attire.",
      photography: "Always ask for permission before taking photos, as it is often held in private homes or intimate settings.",
      bestTimeToVisit: "Can be experienced anytime, often after meals."
    },
    tags: ["Coffee", "Buna", "Ceremony", "Culinary", "Culture", "Ethiopia"],
    isPublished: true,
    featured: true
  },
  {
    title: "The Rock-Hewn Churches of Tigray",
    subtitle: "Discover ancient churches carved into sheer cliff faces in Ethiopia's northern highlands.",
    category: "Historical Site",
    season: "Year-round (best from Oct-May)",
    location: "Gheralta Mountains, Tigray",
    region: "Tigray",
    coordinates: { lat: 13.9167, lng: 39.3333 },
    duration: "3-4 days",
    overview: "The Gheralta cluster in Tigray is home to over 120 semi-monolithic rock-hewn churches, some dating back to the 4th century. Unlike the famous churches of Lalibela, many of these are carved high up in cliff faces, requiring adventurous climbs to reach. The reward is breathtaking views and beautifully preserved ancient art and architecture.",
    highlights: [
      "The challenging but rewarding climb to Abuna Yemata Guh.",
      "The well-preserved frescoes inside churches like Debre Tsion.",
      "Stunning panoramic views of the Gheralta landscape.",
      "The unique blend of adventure and ancient history."
    ],
    culturalSignificance: "These churches are active places of worship and represent a continuous Christian tradition in Ethiopia. They are a testament to the extreme devotion and architectural skill of their creators, who sought spiritual solitude in these remote, inaccessible locations.",
    historicalContext: "Many of these churches are believed to have been constructed during the Axumite and Zagwe dynasties. They served as hidden sanctuaries during times of conflict and have preserved ancient manuscripts and religious artifacts for centuries.",
    images: [
      { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/tigray_church_1.jpg", caption: "The perilous climb to Abuna Yemata Guh.", isPrimary: true },
      { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/tigray_church_2.jpg", caption: "Interior frescoes of a Tigrayan rock church." }
    ],
    itinerary: [
      {
        day: "Day 1: Exploring the Gheralta Cluster",
        activities: ["Visit the more accessible churches like Medhane Alem Adi Kasho.", "Hike to Debre Maryam Korkor and Daniel Korkor."]
      },
      {
        day: "Day 2: The Great Climb",
        activities: ["Embark on the famous climb to Abuna Yemata Guh.", "Explore the stunningly preserved interior of the church."]
      }
    ],
    practicalInfo: {
      whatToWear: "Good hiking shoes are essential. Modest clothing for church visits.",
      transportation: "A 4x4 vehicle is necessary to navigate the region. Local guides are required for the climbs.",
      accommodation: "Lodge accommodations are available near the main mountain clusters."
    },
    tags: ["Tigray", "Rock-Hewn Churches", "Adventure", "History", "Gheralta"],
    isPublished: true,
    featured: false
  }
];

const seedCulturalHeritage = async () => {
  try {
    await CulturalHeritage.deleteMany({});
    console.log('Cleared existing Cultural Heritage data.');

    await CulturalHeritage.insertMany(culturalHeritageData);
    console.log(`${culturalHeritageData.length} Cultural Heritage items seeded successfully!`);
  } catch (error) {
    console.error('Error seeding Cultural Heritage data:', error);
  } finally {
    mongoose.connection.close();
    console.log('MongoDB connection closed.');
  }
};

connectDB().then(() => {
  seedCulturalHeritage();
});