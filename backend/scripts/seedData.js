import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Category from '../models/destinations/Category.js';
import Location from '../models/destinations/Location.js';
import Destination from '../models/destinations/Destination.js';
import Tour from '../models/destinations/Tour.js';
import TourProvider from '../models/destinations/TourProvider.js';
import Package from '../models/destinations/Package.js'; // New import
import TourDeparture from '../models/destinations/TourDeparture.js'; // New import

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for seeding...');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

// Seed data
const seedData = async () => {
  try {
    // Clear existing data
    await Category.deleteMany({});
    await Location.deleteMany({});
    await Destination.deleteMany({});
    await Tour.deleteMany({});
    await TourProvider.deleteMany({});
    await Package.deleteMany({}); // Clear new collection
    await TourDeparture.deleteMany({}); // Clear new collection

    // Create Categories
    const categories = await Category.insertMany([
      { name: 'Historical', description: 'Ancient sites, monuments, and historical landmarks', icon: 'Castle' },
      { name: 'Natural', description: 'National parks, mountains, lakes, and natural wonders', icon: 'Mountain' },
      { name: 'Cultural', description: 'Museums, cultural centers, and traditional experiences', icon: 'Users' },
      { name: 'Adventure', description: 'Trekking, hiking, and adventure activities', icon: 'Compass' },
      { name: 'Religious', description: 'Churches, monasteries, and religious sites', icon: 'Church' }
    ]);

    // Create Locations
    const locations = await Location.insertMany([
      { address: 'Lalibela, North Wollo Zone', city: 'Lalibela', region: 'Amhara', latitude: 12.0317, longitude: 39.0473 },
      { address: 'Gondar, North Gondar Zone', city: 'Gondar', region: 'Amhara', latitude: 12.6089, longitude: 37.4671 },
      { address: 'Simien Mountains National Park', city: 'Debark', region: 'Amhara', latitude: 13.2364, longitude: 38.0044 },
      { address: 'Bahir Dar, West Gojjam Zone', city: 'Bahir Dar', region: 'Amhara', latitude: 11.5942, longitude: 37.3914 },
      { address: 'Axum, Central Zone', city: 'Axum', region: 'Tigray', latitude: 14.1319, longitude: 38.7369 },
      { address: 'Danakil Depression', city: 'Afar', region: 'Afar', latitude: 14.2417, longitude: 40.3000 },
      { address: 'Omo Valley', city: 'Jinka', region: 'SNNPR', latitude: 5.7833, longitude: 36.5833 },
      { address: 'Bale Mountains National Park', city: 'Goba', region: 'Oromia', latitude: 7.0000, longitude: 39.9833 },
      { address: 'Harar, Eastern Ethiopia', city: 'Harar', region: 'Harari', latitude: 9.3113, longitude: 42.1202 },
      { address: 'Negash, Eastern Tigray', city: 'Negash', region: 'Tigray', latitude: 14.2800, longitude: 39.6100 }
    ]);

    // Create Tour Providers
    const providers = await TourProvider.insertMany([
      {
        companyName: 'Abc Travel',
        businessRegistrationNumber: 'ABC-12345',
        contactPerson: { firstName: 'John', lastName: 'Doe', email: 'john.doe@abctravel.com', phone: '+251-911-111-111' },
        businessAddress: { street: '123 Main St', city: 'Addis Ababa', state: 'Addis Ababa', country: 'Ethiopia', zipCode: '1000' },
        specialties: ['Historical', 'Cultural'],
        isVerified: true
      },
      {
        companyName: 'TourEthiopia',
        businessRegistrationNumber: 'TE-67890',
        contactPerson: { firstName: 'Jane', lastName: 'Smith', email: 'jane.smith@tourethiopia.com', phone: '+251-911-222-222' },
        businessAddress: { street: '456 Side St', city: 'Addis Ababa', state: 'Addis Ababa', country: 'Ethiopia', zipCode: '1000' },
        specialties: ['Adventure', 'Natural'],
        isVerified: true
      },
      {
        companyName: 'Mina travels',
        businessRegistrationNumber: 'MINA-34567',
        contactPerson: { firstName: 'Mina', lastName: 'Alemu', email: 'mina.alemu@minatravels.com', phone: '+251-911-333-333' },
        businessAddress: { street: '789 Broad St', city: 'Addis Ababa', state: 'Addis Ababa', country: 'Ethiopia', zipCode: '1000' },
        specialties: ['Religious', 'Cultural'],
        isVerified: true
      },
      {
        companyName: 'Jebena tour and travel',
        businessRegistrationNumber: 'JEB-89012',
        contactPerson: { firstName: 'Kaleb', lastName: 'Tadesse', email: 'kaleb.tadesse@jebenatour.com', phone: '+251-911-444-444' },
        businessAddress: { street: '101 Park Ave', city: 'Addis Ababa', state: 'Addis Ababa', country: 'Ethiopia', zipCode: '1000' },
        specialties: ['Cultural', 'Culinary'],
        isVerified: true
      }
    ]);

    const getProviderId = (name) => {
      const provider = providers.find(p => p.companyName === name);
      if (!provider) throw new Error(`Provider "${name}" not found`);
      return provider._id;
    };

    // Helper functions
    const getCategoryId = (categories, name) => {
      const cat = categories.find(c => c.name === name);
      if (!cat) throw new Error(`Category "${name}" not found`);
      return cat._id;
    };

    const getLocationId = (locations, city) => {
      const loc = locations.find(l => l.city === city);
      if (!loc) throw new Error(`Location "${city}" not found`);
      return loc._id;
    };

    // Create Destinations
    const destinationsData = [
      {
        name: 'Lalibela Rock Churches',
        description: 'The rock-hewn churches of Lalibela are among Ethiopia\'s holiest places...', // Corrected escape for apostrophe
        shortDescription: 'Medieval rock-hewn churches carved from solid volcanic rock, a UNESCO World Heritage site.',
        region: 'Amhara',
        categories: getCategoryId(categories, 'Historical'),
        location: getLocationId(locations, 'Lalibela'),
        images: [
          { url: 'https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/lalibela.jpg', alt: 'Lalibela Rock Church exterior view', isPrimary: true },
          { url: 'https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/lalibela_2.jpg', alt: 'Interior of rock church', isPrimary: false }
        ],
        priceRange: { min: 2000, max: 5000, currency: 'ETB' },
        ratingAvg: 4.8,
        ratingCount: 1247,
        features: ['UNESCO World Heritage Site', 'Active Churches', 'Guided Tours', 'Photography'],
        bestTimeToVisit: 'October to March',
        duration: '2-3 days',
        difficulty: 'Easy'
      },
      {
        name: 'Simien Mountains National Park',
        description: 'The Simien Mountains National Park is a World Heritage Site in northern Ethiopia...',
        shortDescription: 'Dramatic mountain landscapes with endemic wildlife and Africa\'s fourth-highest peak.', // Corrected escape for apostrophe
        region: 'Amhara',
        categories: getCategoryId(categories, 'Natural'),
        location: getLocationId(locations, 'Debark'),
        images: [
          { url: 'https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/simien-mountains.jpg', alt: 'Simien Mountains landscape', isPrimary: true }
        ],
        priceRange: { min: 3000, max: 8000, currency: 'ETB' },
        ratingAvg: 4.7,
        ratingCount: 892,
        features: ['Trekking', 'Wildlife Viewing', 'Camping', 'Mountain Climbing'],
        bestTimeToVisit: 'October to March',
        duration: '3-7 days',
        difficulty: 'Challenging'
      },
      {
        name: 'Lake Tana Monasteries',
        description: 'Lake Tana is the largest lake in Ethiopia and the source of the Blue Nile...',
        shortDescription: 'Ancient island monasteries on Ethiopia\'s largest lake, source of the Blue Nile.', // Corrected escape for apostrophe
        region: 'Amhara',
        categories: getCategoryId(categories, 'Religious'),
        location: getLocationId(locations, 'Bahir Dar'),
        images: [
          { url: 'https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/tana.jpg', alt: 'Lake Tana with traditional boats', isPrimary: true }
        ],
        priceRange: { min: 1500, max: 3500, currency: 'ETB' },
        ratingAvg: 4.5,
        ratingCount: 634,
        features: ['Boat Tours', 'Ancient Manuscripts', 'Religious Art', 'Bird Watching'],
        bestTimeToVisit: 'October to May',
        duration: '1-2 days',
        difficulty: 'Easy'
      },
      {
        name: 'Axum Obelisks',
        description: 'Axum is famous for its tall, carved obelisks...',
        shortDescription: 'Ancient granite obelisks marking the heart of the Axumite Empire.',
        region: 'Tigray',
        categories: getCategoryId(categories, 'Historical'),
        location: getLocationId(locations, 'Axum'),
        images: [
          { url: 'https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/axum.jpg', alt: 'Axum obelisks standing tall', isPrimary: true }
        ],
        priceRange: { min: 1000, max: 2500, currency: 'ETB' },
        ratingAvg: 4.6,
        ratingCount: 756,
        features: ['UNESCO World Heritage Site', 'Ancient History', 'Archaeological Museum', 'Guided Tours'],
        bestTimeToVisit: 'October to March',
        duration: '1-2 days',
        difficulty: 'Easy'
      },
      {
        name: 'Danakil Depression',
        description: 'The Danakil Depression is one of the hottest and most inhospitable places on Earth...',
        shortDescription: 'One of Earth\'s most extreme landscapes with active volcanoes and colorful mineral formations.', // Corrected escape for apostrophe
        region: 'Afar',
        categories: getCategoryId(categories, 'Adventure'),
        location: getLocationId(locations, 'Afar'),
        images: [
          { url: 'https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/afar.jpg', alt: 'Colorful mineral deposits in Danakil', isPrimary: true }
        ],
        priceRange: { min: 8000, max: 15000, currency: 'ETB' },
        ratingAvg: 4.9,
        ratingCount: 423,
        features: ['Extreme Adventure', 'Geological Wonders', 'Photography', 'Guided Expeditions'],
        bestTimeToVisit: 'November to February',
        duration: '3-5 days',
        difficulty: 'Expert'
      },
      {
        name: 'Omo Valley Cultural Tours',
        description: 'The Omo Valley is home to numerous indigenous tribes...',
        shortDescription: 'Experience authentic tribal cultures and traditions in one of Africa\'s most diverse regions.', // Corrected escape for apostrophe
        region: 'SNNPR',
        categories: getCategoryId(categories, 'Cultural'),
        location: getLocationId(locations, 'Jinka'),
        images: [
          { url: 'https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/omo.jpg', alt: 'Traditional Omo Valley village', isPrimary: true }
        ],
        priceRange: { min: 5000, max: 12000, currency: 'ETB' },
        ratingAvg: 4.4,
        ratingCount: 312,
        features: ['Cultural Immersion', 'Traditional Villages', 'Photography', 'Local Guides'],
        bestTimeToVisit: 'October to March',
        duration: '4-7 days',
        difficulty: 'Moderate'
      },
      {
        name: 'Bale Mountains National Park',
        description: 'Bale Mountains National Park is a national park in Ethiopia\'s Oromia Region...', // Corrected escape for apostrophe
        shortDescription: 'High-altitude wilderness with endemic wildlife and pristine Afroalpine landscapes.',
        region: 'Oromia',
        categories: getCategoryId(categories, 'Natural'),
        location: getLocationId(locations, 'Goba'),
        images: [
          { url: 'https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bale.jpg', alt: 'Bale Mountains landscape', isPrimary: true }
        ],
        priceRange: { min: 2500, max: 6000, currency: 'ETB' },
        ratingAvg: 4.6,
        ratingCount: 445,
        features: ['Wildlife Viewing', 'Trekking', 'Bird Watching', 'Endemic Species'],
        bestTimeToVisit: 'October to March',
        duration: '2-5 days',
        difficulty: 'Moderate'
      },
      {
        name: 'Gondar Castle Complex',
        description: 'The Royal Enclosure of Gondar, also known as Fasil Ghebbi...',
        shortDescription: 'Medieval castle complex showcasing Ethiopia\'s imperial history and architecture.', // Corrected escape for apostrophe
        region: 'Amhara',
        categories: getCategoryId(categories, 'Historical'),
        location: getLocationId(locations, 'Gondar'),
        images: [
          { url: 'https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/gonder.jpg', alt: 'Gondar castle towers', isPrimary: true }
        ],
        priceRange: { min: 800, max: 2000, currency: 'ETB' },
        ratingAvg: 4.3,
        ratingCount: 678,
        features: ['UNESCO World Heritage Site', 'Imperial History', 'Architecture', 'Museums'],
        bestTimeToVisit: 'October to March',
        duration: '1-2 days',
        difficulty: 'Easy'
      },
      {
        name: 'Harar Jugol',
        description: 'Harar Jugol is the old walled city of Harar, known for its colorful markets...',
        shortDescription: 'Ancient city surrounded by walls with unique architecture and vibrant culture.',
        region: 'Harari',
        categories: getCategoryId(categories, 'Cultural'),
        location: getLocationId(locations, 'Harar'),
        images: [
          { url: 'https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/harar.jpg', alt: 'Harar street view', isPrimary: true }
        ],
        priceRange: { min: 1200, max: 3500, currency: 'ETB' },
        ratingAvg: 4.5,
        ratingCount: 521,
        features: ['Historic Walls', 'Cultural Tours', 'Local Markets', 'Traditional Architecture'],
        bestTimeToVisit: 'September to May',
        duration: '1-2 days',
        difficulty: 'Easy'
      },
      {
        name: 'Blue Nile Falls',
        description: 'The Blue Nile Falls, locally known as \'Tis Abay\', is one of Ethiopia\'s most spectacular natural attractions...', // Corrected escapes for apostrophes
        shortDescription: 'Spectacular waterfall on the Blue Nile River with hiking trails and scenic views.',
        region: 'Amhara',
        categories: getCategoryId(categories, 'Natural'),
        location: getLocationId(locations, 'Bahir Dar'),
        images: [
          { url: 'https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bluenile.jpg', alt: 'Blue Nile Falls panorama', isPrimary: true }
        ],
        priceRange: { min: 2000, max: 4500, currency: 'ETB' },
        ratingAvg: 4.7,
        ratingCount: 842,
        features: ['Waterfall Viewing', 'Hiking', 'Boat Tours', 'Photography'],
        bestTimeToVisit: 'June to September',
        duration: '1-2 days',
        difficulty: 'Moderate'
      },
      {
        name: 'Nejashi Mosque',
        description: 'The Nejashi Mosque is believed to be the first mosque in Africa, built in the 7th century to honor King Negashi who gave refuge to the first Muslim refugees...',
        shortDescription: '\'Africa\'s first mosque and the burial place of King Negashi, significant in early Islamic history.', // Corrected escape for apostrophe
        region: 'Tigray',
        categories: getCategoryId(categories, 'Religious'),
        location: getLocationId(locations, 'Negash'),
        images: [
          { url: 'https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/nejashi.jpg', alt: 'Nejashi Mosque exterior', isPrimary: true }
        ],
        priceRange: { min: 800, max: 2200, currency: 'ETB' },
        ratingAvg: 4.2,
        ratingCount: 158,
        features: ['Historic Significance', 'Islamic Heritage', 'Religious Pilgrimage', 'Cultural Tours'],
        bestTimeToVisit: 'October to March',
        duration: '1-2 days',
        difficulty: 'Easy'
        
      }
    ];

    const insertedDestinations = await Destination.insertMany(destinationsData);

    const getDestinationId = (name) => {
      const dest = insertedDestinations.find(d => d.name === name);
      if (!dest) throw new Error(`Destination "${name}" not found`);
      return dest._id;
    };

    const toursData = [
      // Simien Mountains Tours (Individual packages as separate tours)
      {
        name: "Simien Mountains Day Hike",
        shortDescription: "Perfect for those with limited time, explore key highlights in one day",
        description: "Experience the breathtaking landscapes and endemic wildlife of the Simien Mountains in a single day adventure. This tour is perfect for travelers with limited time who want to see the main highlights including the famous Gelada baboons and dramatic cliff views. Enjoy spectacular vistas from Sankaber viewpoint and capture amazing photos of this UNESCO World Heritage site.",
        destination: getDestinationId("Simien Mountains National Park"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/simien-mountains.jpg", alt: "Simien Mountains day hike", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/simien-mountains_2.jpg", alt: "Gelada baboons in Simien Mountains", isPrimary: false }
        ],
        category: "Adventure",
        rating: 4.5,
        reviewCount: 89,
        packages: [{
          name: "Standard Day Hike",
          provider: getProviderId('TourEthiopia'),
          description: "Essential day hiking experience with professional guide",
          price: 2500,
          duration: "1 day",
          maxGroupSize: 12,
          difficulty: "Easy",
          isPopular: true,
          inclusions: ["Professional guide", "Transportation", "Park fees", "Lunch", "Water", "First aid kit"],
          exclusions: ["Accommodation", "Personal expenses", "Tips", "Travel insurance"],
          highlights: ["Sankaber viewpoint", "Gelada baboon spotting", "Dramatic cliff views", "Photo opportunities"],
          schedule: { type: 'one_time', startDate: new Date(new Date().setDate(new Date().getDate() + 7)) } // Example: 1 week from now
        }],
        // Legacy fields
        price: 2500,
        duration: "1 day",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/simien-mountains.jpg"
      },
      {
        name: "Simien Mountains Weekend Explorer",
        shortDescription: "Two-day introduction to the Simien Mountains with comfortable lodge accommodation",
        description: "Perfect weekend getaway to the Simien Mountains with comfortable lodge accommodation. This two-day tour provides an excellent introduction to Ethiopia's most spectacular mountain range, offering wildlife viewing opportunities and stunning landscapes without the physical demands of camping.",
        destination: getDestinationId("Simien Mountains National Park"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/simien-mountains.jpg", alt: "Simien Mountains weekend", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/simien-mountains_3.jpg", alt: "Walia ibex", isPrimary: false }
        ],
        category: "Adventure",
        rating: 4.3,
        reviewCount: 67,
        packages: [{
          name: "Weekend Lodge Package",
          provider: getProviderId('TourEthiopia'),
          description: "Comfortable weekend experience with lodge accommodation",
          price: 5800,
          duration: "2 days",
          maxGroupSize: 10,
          difficulty: "Easy",
          isPopular: true,
          inclusions: ["Professional guide", "Lodge accommodation", "All meals", "Park fees", "Transportation", "Binoculars"],
          exclusions: ["Alcoholic beverages", "Personal expenses", "Tips", "Laundry services"],
          highlights: ["Chenek camp visit", "Walia ibex viewing", "Sunset photography", "Cultural village tour"],
          schedule: { type: 'weekly', daysOfWeek: [6], startDate: new Date(new Date().setDate(new Date().getDate() + 7)) } // Every Saturday, 1 week from now
        }],
        price: 5800,
        duration: "2 days",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/simien-mountains.jpg"
      },
      {
        name: "Simien Mountains 3-Day Trek",
        shortDescription: "Multi-day adventure with camping under the stars and peak attempt",
        description: "Embark on an unforgettable 3-day trekking adventure through the Simien Mountains. This camping expedition includes an attempt on Ras Dashen peak, Ethiopia's highest mountain, along with wildlife viewing and spectacular photography opportunities. Perfect for adventurous travelers seeking an authentic mountain experience.",
        destination: getDestinationId("Simien Mountains National Park"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/simien-mountains.jpg", alt: "Simien Mountains 3-day trek", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/simien-mountains_4.jpg", alt: "Ras Dashen peak", isPrimary: false },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/simien-mountains_5.jpg", alt: "Trekking group", isPrimary: false }
        ],
        category: "Adventure",
        rating: 4.7,
        reviewCount: 234,
        packages: [{
          name: "3-Day Trekking Package",
          provider: getProviderId('TourEthiopia'),
          description: "Complete trekking experience with peak attempt",
          price: 8500,
          originalPrice: 9500,
          duration: "3 days",
          maxGroupSize: 8,
          minGroupSize: 2,
          difficulty: "Moderate",
          isPopular: true,
          seasonalAvailability: ["October", "November", "December", "January", "February", "March"],
          inclusions: ["Professional guide", "Porter services", "Camping equipment", "All meals", "Park fees", "Transportation", "Sleeping bags"],
          exclusions: ["Personal trekking gear", "Tips", "Personal expenses", "Travel insurance"],
          highlights: ["Ras Dashen peak attempt", "Wildlife photography", "Traditional village visits", "Stargazing nights"],
          packageDetails: {
            meetingPoint: "Simien Mountains National Park Headquarters, Debark",
            startTime: "8:00 AM",
            endTime: "5:00 PM (Day 3)",
            ageRestriction: "16 years and above",
            fitnessLevel: "Good physical condition required",
            weatherConsiderations: "Tours may be cancelled during heavy rain season (June-August)",
            specialRequirements: ["Hiking boots", "Warm clothing", "Personal water bottle", "Headlamp"],
            cancellationPolicy: "Free cancellation up to 48 hours before departure",
            bookingDeadline: "Book at least 3 days in advance"
          },
          itinerary: [
            {
              day: 1,
              title: "Arrival and Sankaber Camp",
              description: "Begin your Simien adventure with a trek to Sankaber camp, enjoying spectacular views and wildlife encounters.",
              activities: ["Park briefing", "Scenic trek to Sankaber", "Gelada baboon watching", "Sunset photography"],
              accommodation: "Sankaber Camp (camping)",
              meals: ["Lunch", "Dinner"]
            },
            {
              day: 2,
              title: "Geech Camp via Jinbar Waterfall",
              description: "Trek through diverse landscapes to Geech camp, with a visit to the impressive Jinbar Waterfall.",
              activities: ["Waterfall visit", "Highland trekking", "Wildlife spotting", "Photography workshops"],
              accommodation: "Geech Camp (camping)",
              meals: ["Breakfast", "Lunch", "Dinner"]
            },
            {
              day: 3,
              title: "Ras Dashen Attempt and Return",
              description: "Early morning attempt on Ethiopia's highest peak before returning to Debark.",
              activities: ["Pre-dawn start", "Peak attempt", "Descent trek", "Return to town"],
              accommodation: "Return to town",
              meals: ["Breakfast", "Packed lunch"]
            }
          ],
          schedule: { type: 'weekly', daysOfWeek: [5], startDate: new Date(new Date().setDate(new Date().getDate() + 7)) } // Every Friday, 1 week from now
        }],
        price: 8500,
        duration: "3 days",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/simien-mountains.jpg"
      },
      {
        name: "Simien Mountains 5-Day Circuit",
        shortDescription: "Comprehensive trekking experience covering major peaks and valleys",
        description: "The ultimate Simien Mountains experience for serious trekkers. This 5-day circuit covers multiple peaks, remote valleys, and offers advanced wildlife tracking opportunities. Perfect for experienced hikers looking for a challenging and comprehensive mountain adventure.",
        destination: getDestinationId("Simien Mountains National Park"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/simien-mountains.jpg", alt: "Simien Mountains circuit trek", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/simien-mountains_6.jpg", alt: "Remote valleys", isPrimary: false }
        ],
        category: "Adventure",
        rating: 4.8,
        reviewCount: 156,
        packages: [{
          name: "5-Day Mountain Circuit",
          provider: getProviderId('TourEthiopia'),
          description: "Complete circuit covering all major peaks and valleys",
          price: 14500,
          duration: "5 days",
          maxGroupSize: 8,
          difficulty: "Challenging",
          isPopular: false,
          inclusions: ["Expert guide", "Porter team", "Quality camping gear", "All meals", "Park fees", "Transportation", "Emergency communication"],
          exclusions: ["Personal gear", "Tips", "Travel insurance", "Medical expenses"],
          highlights: ["Multiple peak ascents", "Remote valley exploration", "Advanced wildlife tracking", "Alpine flower identification"],
          schedule: { type: 'monthly', startDate: new Date(new Date().setDate(new Date().getDate() + 15)) } // Monthly, 15 days from now
        }],
        price: 14500,
        duration: "5 days",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/simien-mountains.jpg"
      },
      {
        name: "Simien Mountains Photography Workshop",
        shortDescription: "Specialized tour for photographers with expert guidance and prime locations",
        description: "A photographer's dream tour of the Simien Mountains. This specialized 4-day workshop combines the best scenic locations with expert photography instruction. Learn advanced techniques while capturing the dramatic landscapes and wildlife of this UNESCO World Heritage site.",
        destination: getDestinationId("Simien Mountains National Park"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/simien-mountains.jpg", alt: "Simien Mountains photography", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/simien-mountains_7.jpg", alt: "Mountain photography", isPrimary: false }
        ],
        category: "Adventure",
        rating: 4.9,
        reviewCount: 43,
        packages: [{
          name: "Photography Masterclass",
          provider: getProviderId('TourEthiopia'),
          description: "4-day intensive photography workshop",
          price: 12000,
          duration: "4 days",
          maxGroupSize: 4,
          difficulty: "Moderate",
          isPopular: false,
          inclusions: ["Photography expert guide", "Camping equipment", "All meals", "Park fees", "Transportation", "Photography workshops", "Equipment cleaning kit"],
          exclusions: ["Camera equipment", "Memory cards", "Personal expenses", "Tips"],
          highlights: ["Golden hour sessions", "Wildlife photography techniques", "Landscape composition", "Post-processing workshop"],
          schedule: { type: 'one_time', startDate: new Date(new Date().setDate(new Date().getDate() + 14)) } // 2 weeks from now
        }],
        price: 12000,
        duration: "4 days",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/simien-mountains.jpg"
      },
      // Lalibela Tours (Individual packages as separate tours)
      {
        name: "Lalibela Half-Day Churches Tour",
        shortDescription: "Essential visit to the most important rock-hewn churches",
        description: "Discover the essential highlights of Lalibela's magnificent rock-hewn churches in a focused half-day tour. Visit the most important churches including the iconic Church of St. George, and observe active worship in these ancient sanctuaries that have been serving the faithful for over 800 years.",
        destination: getDestinationId("Lalibela Rock Churches"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/lalibela.jpg", alt: "Church of St. George, Lalibela", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/lalibela_2.jpg", alt: "Interior of rock church", isPrimary: false }
        ],
        category: "Historical",
        rating: 4.6,
        reviewCount: 152,
        packages: [{
          name: "Half-Day Churches Experience",
          provider: getProviderId('Abc Travel'),
          description: "Essential visit covering the most important churches",
          price: 1800,
          duration: "4 hours",
          maxGroupSize: 15,
          difficulty: "Easy",
          isPopular: true,
          inclusions: ["Licensed guide", "Church entrance fees", "Transportation within Lalibela", "Bottled water"],
          exclusions: ["Hotel pickup", "Meals", "Personal expenses", "Photography fees"],
          highlights: ["Church of St. George", "Northern group churches", "Active worship observation", "Historical narratives"],
          schedule: { type: 'daily', startDate: new Date(new Date().setDate(new Date().getDate() + 3)) } // Daily, 3 days from now
        }],
        price: 1800,
        duration: "4 hours",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/lalibela.jpg"
      },
      {
        name: "Lalibela Full-Day Spiritual Journey",
        shortDescription: "Complete churches tour with traditional lunch and cultural activities",
        description: "Experience the complete spiritual journey through all of Lalibela's rock-hewn churches. This full-day tour includes traditional lunch, coffee ceremony, and cultural presentations that provide deep insights into Ethiopian Orthodox traditions and the remarkable history of these architectural marvels.",
        destination: getDestinationId("Lalibela Rock Churches"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/lalibela.jpg", alt: "All church groups", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/lalibela_3.jpg", alt: "Coffee ceremony", isPrimary: false }
        ],
        category: "Historical",
        rating: 4.7,
        reviewCount: 198,
        packages: [{
          name: "Full-Day Spiritual Journey",
          provider: getProviderId('Abc Travel'),
          description: "Complete experience with cultural activities",
          price: 3200,
          duration: "8 hours",
          maxGroupSize: 12,
          difficulty: "Easy",
          isPopular: true,
          inclusions: ["Expert guide", "All entrance fees", "Traditional lunch", "Transportation", "Coffee ceremony", "Cultural presentation"],
          exclusions: ["Hotel pickup", "Personal expenses", "Tips", "Souvenir purchases"],
          highlights: ["All church groups", "Traditional lunch experience", "Coffee ceremony", "Local artisan workshops"],
          schedule: { type: 'daily', startDate: new Date(new Date().setDate(new Date().getDate() + 4)) } // Daily, 4 days from now
        }],
        price: 3200,
        duration: "8 hours",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/lalibela.jpg"
      },
      {
        name: "Lalibela 2-Day Complete Experience",
        shortDescription: "Comprehensive exploration including cultural immersion",
        description: "The most comprehensive Lalibela experience over two days. Explore all 11 churches, participate in traditional ceremonies, visit local markets, and witness the sunset from Asheten Mariam. This tour provides the deepest understanding of Lalibela's religious and cultural significance.",
        destination: getDestinationId("Lalibela Rock Churches"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/lalibela.jpg", alt: "All 11 churches", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/lalibela_4.jpg", alt: "Asheten Mariam sunset", isPrimary: false },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/lalibela_5.jpg", alt: "Cultural performances", isPrimary: false }
        ],
        category: "Historical",
        rating: 4.9,
        reviewCount: 456,
        packages: [{
          name: "2-Day Complete Experience",
          provider: getProviderId('Abc Travel'),
          description: "Comprehensive exploration over two days",
          price: 4500,
          duration: "2 days",
          maxGroupSize: 10,
          difficulty: "Easy",
          isPopular: true,
          inclusions: ["Expert guide", "All entrance fees", "Traditional meals", "Hotel transfers", "Coffee ceremony", "Cultural performances"],
          exclusions: ["Accommodation", "Other meals", "Personal expenses", "Tips"],
          highlights: ["All 11 churches", "Traditional coffee ceremony", "Local market visit", "Sunset at Asheten Mariam"],
          schedule: { type: 'weekly', daysOfWeek: [0], startDate: new Date(new Date().setDate(new Date().getDate() + 7)) } // Every Sunday, 1 week from now
        }],
        price: 4500,
        duration: "2 days",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/lalibela.jpg"
      },
      {
        name: "Lalibela Timkat Festival Special",
        shortDescription: "Experience the Ethiopian Orthodox Epiphany celebration (seasonal)",
        description: "Join the spectacular Timkat (Ethiopian Orthodox Epiphany) celebrations in Lalibela. This seasonal tour offers a once-in-a-lifetime opportunity to witness traditional processions, blessing ceremonies, and cultural performances in the setting of the world's most remarkable rock-hewn churches.",
        destination: getDestinationId("Lalibela Rock Churches"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/lalibela.jpg", alt: "Timkat processions", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/lalibela_6.jpg", alt: "Traditional dress", isPrimary: false }
        ],
        category: "Historical",
        rating: 4.8,
        reviewCount: 87,
        packages: [{
          name: "Timkat Festival Special",
          provider: getProviderId('Abc Travel'),
          description: "Seasonal Epiphany celebration experience",
          price: 8500,
          duration: "3 days",
          maxGroupSize: 6,
          difficulty: "Easy",
          isPopular: false,
          seasonalAvailability: ["January"],
          inclusions: ["Festival expert guide", "All entrance fees", "Traditional meals", "Festival viewing spots", "Cultural dress rental", "Photography permits"],
          exclusions: ["Accommodation", "International flights", "Personal expenses", "Tips"],
          highlights: ["Timkat processions", "Traditional blessing ceremonies", "Cultural dress experience", "Festival photography"],
          schedule: { type: 'one_time', startDate: new Date(new Date().getFullYear() + 1, 0, 19) } // Next January 19th
        }],
        price: 8500,
        duration: "3 days",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/lalibela.jpg"
      },
      {
        name: "Lalibela Photography & Architecture Tour",
        shortDescription: "Specialized tour for photographers and architecture enthusiasts",
        description: "A photographer's dream tour of Lalibela's architectural wonders. This specialized tour provides the best lighting conditions, unique angles, and architectural insights while capturing the intricate details of these medieval masterpieces carved from solid rock.",
        destination: getDestinationId("Lalibela Rock Churches"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/lalibela.jpg", alt: "Architectural photography", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/lalibela_7.jpg", alt: "Underground churches", isPrimary: false }
        ],
        category: "Historical",
        rating: 4.9,
        reviewCount: 73,
        packages: [{
          name: "Photography & Architecture Tour",
          provider: getProviderId('Abc Travel'),
          description: "Specialized photography workshop",
          price: 5800,
          duration: "2 days",
          maxGroupSize: 6,
          difficulty: "Easy",
          isPopular: false,
          inclusions: ["Photography guide", "All entrance fees", "Equipment cleaning service", "Architecture expert", "Special access permits", "Workshop session"],
          exclusions: ["Camera equipment", "Memory cards", "Personal expenses", "Tips"],
          highlights: ["Golden hour photography", "Architectural details", "Underground churches", "Technical workshops"],
          schedule: { type: 'one_time', startDate: new Date(new Date().setDate(new Date().getDate() + 21)) } // 3 weeks from now
        }],
        price: 5800,
        duration: "2 days",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/lalibela.jpg"
      },
      {
        name: "Omo Valley Cultural Discovery",
        shortDescription: "Journey into one of Africa's most culturally diverse regions",
        description: "Experience the extraordinary cultural diversity of the Lower Omo Valley, home to over 16 different ethnic groups. This UNESCO World Heritage site offers a rare glimpse into traditional ways of life that have remained largely unchanged for centuries. Meet the Mursi, Hamar, Karo, and other indigenous peoples while respecting their customs and contributing to sustainable tourism.",
        destination: getDestinationId("Omo Valley Cultural Tours"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/omo.jpg", alt: "Omo Valley tribal village", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/omo_2.jpg", alt: "Traditional Mursi woman", isPrimary: false },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/omo_3.jpg", alt: "Karo tribe body painting", isPrimary: false }
        ],
        category: "Cultural",
        rating: 4.5,
        reviewCount: 189,
        packages: [
          {
            name: "2-Day Introduction",
            provider: getProviderId('Mina travels'),
            description: "First-time visitor experience to key tribal villages",
            price: 6500,
            duration: "2 days",
            maxGroupSize: 8,
            difficulty: "Moderate",
            isPopular: true,
            inclusions: ["Cultural guide", "4WD transportation", "Village fees", "Simple accommodation", "Meals", "Cultural presentations"],
            exclusions: ["Flights to/from Jinka", "Alcoholic beverages", "Personal expenses", "Tips"],
            highlights: ["Mursi village visit", "Traditional hut stay", "Local craft workshops"],
            schedule: { type: 'weekly', daysOfWeek: [2], startDate: new Date(new Date().setDate(new Date().getDate() + 10)) } // Every Wednesday, 10 days from now
          },
          {
            name: "4-Day Deep Immersion",
            provider: getProviderId('Mina travels'),
            description: "Extended cultural experience with multiple tribal encounters",
            price: 12500,
            duration: "4 days",
            maxGroupSize: 6,
            difficulty: "Moderate",
            isPopular: true,
            inclusions: ["Expert cultural guide", "All transportation", "Village entry fees", "Camping/lodge accommodation", "All meals", "Cultural activities"],
            exclusions: ["International flights", "Travel insurance", "Personal expenses", "Photography fees"],
            highlights: ["Hamar bull jumping ceremony", "Karo body painting", "Traditional dance participation", "Local market experience"],
            schedule: { type: 'weekly', daysOfWeek: [4], startDate: new Date(new Date().setDate(new Date().getDate() + 12)) } // Every Thursday, 12 days from now
          },
          {
            name: "7-Day Complete Circuit",
            provider: getProviderId('Mina travels'),
            description: "Comprehensive journey through all major tribal territories",
            price: 22000,
            duration: "7 days",
            maxGroupSize: 4,
            difficulty: "Challenging",
            inclusions: ["Anthropologist guide", "All transportation", "Camping equipment", "All meals", "Village fees", "Cultural ceremonies", "Photography permissions"],
            exclusions: ["International flights", "Travel insurance", "Personal camping gear", "Gratuities"],
            highlights: ["Meet 8+ different tribes", "Traditional ceremonies", "Overnight in tribal village", "Craft-making workshops"],
            schedule: { type: 'monthly', startDate: new Date(new Date().setDate(new Date().getDate() + 15)) } // Monthly, 15 days from now
          }
        ],
        // Legacy fields
        price: 12500,
        duration: "4 days",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/omo.jpg"
      },
      {
        name: "Danakil Depression Extreme Adventure",
        shortDescription: "Explore one of Earth's most extreme and otherworldly landscapes",
        description: "Journey to the Danakil Depression, one of the lowest, hottest, and most inhospitable places on Earth. This geological wonderland features active volcanoes, colorful sulfur springs, salt flats, and landscapes that look like they belong on another planet. This extreme adventure is not for the faint-hearted but offers unparalleled photographic opportunities and geological insights.",
        destination: getDestinationId("Danakil Depression"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/afar.jpg", alt: "Danakil sulfur springs", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/afar_2.jpg", alt: "Salt formations in Danakil", isPrimary: false },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/afar_3.jpg", alt: "Erta Ale volcano", isPrimary: false }
        ],
        category: "Adventure",
        rating: 4.8,
        reviewCount: 127,
        packages: [
          {
            name: "3-Day Essential Tour",
            provider: getProviderId('TourEthiopia'),
            description: "Core highlights including Dallol and Erta Ale volcano",
            price: 15000,
            duration: "3 days",
            maxGroupSize: 8,
            difficulty: "Expert",
            isPopular: true,
            inclusions: ["Expert guide", "4WD vehicles", "Camping equipment", "All meals", "Park fees", "Safety equipment", "First aid kit"],
            exclusions: ["International flights", "Travel insurance", "Personal gear", "Medical expenses"],
            highlights: ["Dallol hydrothermal field", "Erta Ale volcano night trek", "Salt lake formations"],
            schedule: { type: 'weekly', daysOfWeek: [1], startDate: new Date(new Date().setDate(new Date().getDate() + 8)) } // Every Monday, 8 days from now
          },
          {
            name: "5-Day Photography Expedition",
            provider: getProviderId('TourEthiopia'),
            description: "Extended tour optimized for photographers with best lighting times",
            price: 25000,
            duration: "5 days",
            maxGroupSize: 6,
            difficulty: "Expert",
            inclusions: ["Photography guide", "All transportation", "Professional camping setup", "All meals", "Park fees", "Safety gear", "Photography workshops"],
            exclusions: ["Camera equipment", "International flights", "Travel insurance", "Personal expenses"],
            highlights: ["Golden hour photography", "Night volcano photography", "Sunrise salt mining", "Professional guidance"],
            schedule: { type: 'monthly', startDate: new Date(new Date().setDate(new Date().getDate() + 20)) } // Monthly, 20 days from now
          }
        ],
        // Legacy fields
        price: 15000,
        duration: "3 days",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/afar.jpg"
      },
      {
        name: "Lake Tana Monastery Island Hopping",
        shortDescription: "Discover ancient monasteries on Ethiopia's largest lake",
        description: "Explore the sacred island monasteries of Lake Tana, Ethiopia's largest lake and source of the Blue Nile. These ancient sanctuaries house priceless religious artifacts, illuminated manuscripts, and centuries of Ethiopian Orthodox tradition. The peaceful boat journey across the lake offers opportunities for bird watching and enjoying the serene landscape.",
        destination: getDestinationId("Lake Tana Monasteries"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/tana.jpg", alt: "Traditional boats on Lake Tana", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/tana_2.jpg", alt: "Monastery manuscript", isPrimary: false },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/tana_3.jpg", alt: "Monastery interior", isPrimary: false }
        ],
        category: "Religious",
        rating: 4.4,
        reviewCount: 298,
        packages: [
          {
            name: "Half-Day Island Tour",
            provider: getProviderId('Jebena tour and travel'),
            description: "Visit to Ura Kidane Mehret, the most accessible monastery",
            price: 2200,
            duration: "4 hours",
            maxGroupSize: 12,
            difficulty: "Easy",
            isPopular: true,
            inclusions: ["Boat transport", "Guide", "Monastery entrance", "Life jackets"],
            exclusions: ["Hotel transfer", "Meals", "Personal expenses"],
            highlights: ["Ancient manuscripts", "Religious art viewing", "Peaceful boat ride"],
            schedule: { type: 'daily', startDate: new Date(new Date().setDate(new Date().getDate() + 2)) } // Daily, 2 days from now
          },
          {
            name: "Full-Day Multi-Monastery Tour",
            provider: getProviderId('Jebena tour and travel'),
            description: "Visit multiple monasteries and include Blue Nile source",
            price: 4800,
            duration: "8 hours",
            maxGroupSize: 10,
            difficulty: "Easy",
            isPopular: true,
            inclusions: ["Boat transport", "Professional guide", "All entrance fees", "Traditional lunch", "Blue Nile source visit"],
            exclusions: ["Hotel pickup", "Personal expenses", "Tips"],
            highlights: ["3-4 monastery visits", "Blue Nile source", "Traditional lunch", "Bird watching"],
            schedule: { type: 'daily', startDate: new Date(new Date().setDate(new Date().getDate() + 5)) } // Daily, 5 days from now
          }
        ],
        // Legacy fields
        price: 4800,
        duration: "1 day",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/tana.jpg"
      },
      {
        name: "Gondar Castle & Royal Heritage Tour",
        shortDescription: "Explore the royal castles and palaces of Ethiopia's ancient imperial capital",
        description: "Journey through the fascinating history of Gondar, known as the 'Camelot of Africa'. This former royal capital houses magnificent 17th and 18th-century castles, palaces, and churches that showcase Ethiopia's imperial grandeur. Experience the rich heritage of the Ethiopian monarchy while exploring well-preserved architectural marvels.",
        destination: getDestinationId("Gondar Castle Complex"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/gonder.jpg", alt: "Gondar Royal Castle", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/gonder_2.jpg", alt: "Debre Birhan Selassie Church", isPrimary: false },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/gonder_3.jpg", alt: "Fasilides Bath", isPrimary: false }
        ],
        category: "Historical",
        rating: 4.3,
        reviewCount: 385,
        packages: [
          {
            name: "Half-Day Castle Tour",
            provider: getProviderId('Abc Travel'),
            description: "Essential visit to the Royal Enclosure and main castles",
            price: 1200,
            duration: "4 hours",
            maxGroupSize: 15,
            difficulty: "Easy",
            isPopular: true,
            inclusions: ["Professional guide", "Castle entrance fees", "Transportation within Gondar", "Bottled water"],
            exclusions: ["Hotel pickup", "Meals", "Personal expenses", "Tips"],
            highlights: ["Fasilides Castle", "Iyasu's Palace", "Royal archives", "Historical narratives"],
            schedule: { type: 'daily', startDate: new Date(new Date().setDate(new Date().getDate() + 1)) } // Daily, 1 day from now
          },
          {
            name: "Full-Day Royal Heritage",
            provider: getProviderId('Abc Travel'),
            description: "Complete exploration of castles, churches, and baths",
            price: 2400,
            duration: "8 hours",
            maxGroupSize: 12,
            difficulty: "Easy",
            isPopular: true,
            inclusions: ["Expert guide", "All entrance fees", "Traditional lunch", "Transportation", "Cultural presentation"],
            exclusions: ["Hotel pickup", "Personal expenses", "Tips", "Souvenir purchases"],
            highlights: ["Royal Enclosure", "Debre Birhan Selassie Church", "Fasilides Bath", "Qusquam Church"],
            schedule: { type: 'daily', startDate: new Date(new Date().setDate(new Date().getDate() + 6)) } // Daily, 6 days from now
          },
          {
            name: "Photography Heritage Tour",
            provider: getProviderId('Abc Travel'),
            description: "Specialized tour for photographers with access to unique angles",
            price: 3200,
            duration: "6 hours",
            maxGroupSize: 8,
            difficulty: "Easy",
            isPopular: false,
            inclusions: ["Photography guide", "All entrance fees", "Special access permits", "Equipment cleaning", "Workshop session"],
            exclusions: ["Camera equipment", "Memory cards", "Personal expenses", "Tips"],
            highlights: ["Golden hour castle photography", "Architectural details", "Church murals", "Technical workshops"],
            schedule: { type: 'one_time', startDate: new Date(new Date().setDate(new Date().getDate() + 18)) } // 18 days from now
          },
          {
            name: "Timkat Festival Experience",
            provider: getProviderId('Abc Travel'),
            description: "Experience the Ethiopian Orthodox Epiphany at Fasilides Bath (seasonal)",
            price: 4500,
            duration: "2 days",
            maxGroupSize: 10,
            difficulty: "Easy",
            isPopular: false,
            seasonalAvailability: ["January"],
            inclusions: ["Festival expert guide", "All entrance fees", "Traditional meals", "Festival viewing spots", "Cultural dress rental"],
            exclusions: ["Accommodation", "International flights", "Personal expenses", "Tips"],
            highlights: ["Timkat processions", "Traditional blessing ceremonies", "Fasilides Bath ceremony", "Cultural performances"],
            schedule: { type: 'one_time', startDate: new Date(new Date().getFullYear() + 1, 0, 20) } // Next January 20th
          }
        ],
        // Legacy fields
        price: 2400,
        duration: "1 day",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/gonder.jpg"
      },
      {
        name: "Axum Ancient Kingdom Discovery",
        shortDescription: "Uncover the mysteries of the ancient Axumite Empire and its towering obelisks",
        description: "Step back in time to explore the heart of the ancient Axumite Empire, one of the great civilizations of the ancient world. Marvel at the towering granite obelisks, visit the Church of St. Mary of Zion where the Ark of the Covenant is believed to be housed, and discover archaeological treasures that reveal Ethiopia's glorious past.",
        destination: getDestinationId("Axum Obelisks"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/axum.jpg", alt: "Axum Obelisks field", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/axum_2.jpg", alt: "St. Mary of Zion Church", isPrimary: false },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/axum_3.jpg", alt: "Archaeological museum", isPrimary: false }
        ],
        category: "Historical",
        rating: 4.6,
        reviewCount: 428,
        packages: [
          {
            name: "Essential Axum Tour",
            provider: getProviderId('Mina travels'),
            description: "Half-day exploration of main obelisks and St. Mary of Zion",
            price: 1500,
            duration: "4 hours",
            maxGroupSize: 15,
            difficulty: "Easy",
            isPopular: true,
            inclusions: ["Licensed guide", "Site entrance fees", "Transportation within Axum", "Bottled water"],
            exclusions: ["Hotel pickup", "Meals", "Personal expenses", "Photography fees"],
            highlights: ["King Ezana's Obelisk", "St. Mary of Zion Church", "Ancient inscriptions", "Historical narratives"],
            schedule: { type: 'daily', startDate: new Date(new Date().setDate(new Date().getDate() + 9)) } // Daily, 9 days from now
          },
          {
            name: "Full-Day Archaeological Journey",
            provider: getProviderId('Mina travels'),
            description: "Comprehensive exploration including museum and excavation sites",
            price: 2800,
            duration: "8 hours",
            maxGroupSize: 12,
            difficulty: "Easy",
            isPopular: true,
            inclusions: ["Archaeological expert guide", "All entrance fees", "Traditional lunch", "Transportation", "Museum visit"],
            exclusions: ["Hotel pickup", "Personal expenses", "Tips", "Souvenir purchases"],
            highlights: ["All obelisk sites", "Archaeological museum", "Dungur Palace ruins", "Queen of Sheba's Bath"],
            schedule: { type: 'daily', startDate: new Date(new Date().setDate(new Date().getDate() + 11)) } // Daily, 11 days from now
          },
          {
            name: "Ark of the Covenant Quest",
            provider: getProviderId('Mina travels'),
            description: "Special focus on religious sites and Ark legends",
            price: 3500,
            duration: "6 hours",
            maxGroupSize: 10,
            difficulty: "Easy",
            isPopular: false,
            inclusions: ["Religious history expert", "All entrance fees", "Special church access", "Traditional coffee ceremony"],
            exclusions: ["Ark viewing (restricted)", "Personal expenses", "Tips", "Donations"],
            highlights: ["St. Mary of Zion Chapel", "Religious manuscripts", "Ark covenant history", "Spiritual ceremonies"],
            schedule: { type: 'one_time', startDate: new Date(new Date().setDate(new Date().getDate() + 25)) } // 25 days from now
          },
          {
            name: "Sunset Obelisk Photography",
            provider: getProviderId('Mina travels'),
            description: "Photography-focused tour with best lighting conditions",
            price: 2200,
            duration: "5 hours",
            maxGroupSize: 8,
            difficulty: "Easy",
            isPopular: false,
            inclusions: ["Photography guide", "Site entrance fees", "Equipment cleaning", "Light snacks", "Sunset positioning"],
            exclusions: ["Camera equipment", "Memory cards", "Personal expenses", "Tips"],
            highlights: ["Golden hour obelisk photography", "Ancient stone carving details", "Composition techniques", "Historical context"],
            schedule: { type: 'one_time', startDate: new Date(new Date().setDate(new Date().getDate() + 28)) } // 28 days from now
          }
        ],
        // Legacy fields
        price: 2800,
        duration: "1 day",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/axum.jpg"
      },
      {
        name: "Harar Jugol Cultural Immersion",
        shortDescription: "Experience the unique culture and architecture of Africa's fourth holiest Islamic city",
        description: "Discover the ancient walled city of Harar Jugol, a UNESCO World Heritage site known for its labyrinthine streets, colorful markets, and unique blend of Ethiopian and Islamic cultures. Experience the famous hyena feeding ceremony, explore traditional Harari houses, and immerse yourself in the vibrant local culture of this historic trading center.",
        destination: getDestinationId("Harar Jugol"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/harar.jpg", alt: "Harar old city streets", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/harar_2.jpg", alt: "Traditional Harari house", isPrimary: false },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/harar_3.jpg", alt: "Hyena feeding ceremony", isPrimary: false }
        ],
        category: "Cultural",
        rating: 4.5,
        reviewCount: 312,
        packages: [
          {
            name: "Walking City Tour",
            provider: getProviderId('Jebena tour and travel'),
            description: "Half-day exploration of the old walled city and markets",
            price: 1800,
            duration: "4 hours",
            maxGroupSize: 12,
            difficulty: "Easy",
            isPopular: true,
            inclusions: ["Local guide", "City gate entrance", "Market visit", "Traditional coffee", "Bottled water"],
            exclusions: ["Hotel pickup", "Meals", "Personal expenses", "Shopping"],
            highlights: ["Ancient city walls", "Colorful markets", "Traditional architecture", "Local interactions"],
            schedule: { type: 'daily', startDate: new Date(new Date().setDate(new Date().getDate() + 13)) } // Daily, 13 days from now
          },
          {
            name: "Hyena Man Experience",
            provider: getProviderId('Jebena tour and travel'),
            description: "Evening tour including the famous hyena feeding ceremony",
            price: 2500,
            duration: "5 hours",
            maxGroupSize: 10,
            difficulty: "Easy",
            isPopular: true,
            inclusions: ["Expert guide", "City tour", "Traditional dinner", "Hyena feeding ceremony", "Transportation"],
            exclusions: ["Hotel pickup", "Personal expenses", "Tips", "Additional activities"],
            highlights: ["Hyena feeding ceremony", "Traditional Harari dinner", "Evening city atmosphere", "Wildlife interaction"],
            schedule: { type: 'daily', startDate: new Date(new Date().setDate(new Date().getDate() + 16)) } // Daily, 16 days from now
          },
          {
            name: "Cultural Homestay Experience",
            provider: getProviderId('Jebena tour and travel'),
            description: "Overnight stay with local Harari family",
            price: 4200,
            duration: "2 days",
            maxGroupSize: 6,
            difficulty: "Easy",
            isPopular: false,
            inclusions: ["Family homestay", "All meals", "Cultural activities", "Language lessons", "Traditional crafts"],
            exclusions: ["Hotel accommodation", "Western amenities", "Personal expenses", "Tips"],
            highlights: ["Harari family life", "Traditional cooking", "Language exchange", "Craft workshops"],
            schedule: { type: 'one_time', startDate: new Date(new Date().setDate(new Date().getDate() + 30)) } // 30 days from now
          },
          {
            name: "Coffee Culture Tour",
            provider: getProviderId('Jebena tour and travel'),
            description: "Deep dive into Harar's coffee heritage and culture",
            price: 2800,
            duration: "6 hours",
            maxGroupSize: 8,
            difficulty: "Easy",
            isPopular: false,
            inclusions: ["Coffee expert guide", "Multiple coffee ceremonies", "Roastery visits", "Coffee tasting", "Light lunch"],
            exclusions: ["Coffee purchases", "Personal expenses", "Tips", "Transportation to farms"],
            highlights: ["Traditional coffee ceremonies", "Coffee history", "Roasting techniques", "Flavor profiles"],
            schedule: { type: 'one_time', startDate: new Date(new Date().setDate(new Date().getDate() + 35)) } // 35 days from now
          },
          {
            name: "Photography & Architecture",
            provider: getProviderId('Jebena tour and travel'),
            description: "Specialized tour for architecture and street photography",
            price: 3200,
            duration: "7 hours",
            maxGroupSize: 6,
            difficulty: "Easy",
            isPopular: false,
            inclusions: ["Photography guide", "Architecture expert", "Special access", "Equipment cleaning", "Workshop session"],
            exclusions: ["Camera equipment", "Memory cards", "Personal expenses", "Tips"],
            highlights: ["Traditional house interiors", "Street photography", "Architectural details", "Composition techniques"],
            schedule: { type: 'one_time', startDate: new Date(new Date().setDate(new Date().getDate() + 40)) } // 40 days from now
          }
        ],
        // Legacy fields
        price: 2500,
        duration: "1 day",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/harar.jpg"
      },
      // Bale Mountains Tours (Individual packages as separate tours)
      {
        name: "Bale Mountains Day Safari",
        shortDescription: "One-day wildlife viewing in the Sanetti Plateau",
        description: "Experience the incredible wildlife of Bale Mountains National Park in a single day safari. This tour focuses on the Sanetti Plateau, home to the rare Ethiopian wolf and mountain nyala. Perfect for travelers with limited time who want to see Africa's highest concentration of endemic mammals.",
        destination: getDestinationId("Bale Mountains National Park"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bale.jpg", alt: "Bale Mountains landscape", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bale_2.jpg", alt: "Ethiopian wolf", isPrimary: false }
        ],
        category: "Natural",
        rating: 4.5,
        reviewCount: 124,
        packages: [{
          name: "Day Safari Package",
          provider: getProviderId('TourEthiopia'),
          description: "Complete day safari with professional guide",
          price: 3500,
          duration: "10 hours",
          maxGroupSize: 8,
          difficulty: "Moderate",
          isPopular: true,
          inclusions: ["Professional guide", "4WD vehicle", "Park fees", "Packed lunch", "Binoculars", "Wildlife checklist"],
          exclusions: ["Accommodation", "Personal expenses", "Tips", "Travel insurance"],
          highlights: ["Ethiopian wolf spotting", "Mountain nyala viewing", "Bird watching", "Sanetti Plateau"],
          schedule: { type: 'daily', startDate: new Date(new Date().setDate(new Date().getDate() + 1)) } // Daily, 1 day from now
        }],
        price: 3500,
        duration: "10 hours",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bale.jpg"
      },
      {
        name: "Bale Mountains 3-Day Wildlife Trek",
        shortDescription: "Multi-day trekking with camping and comprehensive wildlife viewing",
        description: "Embark on a comprehensive 3-day wildlife trekking adventure in Bale Mountains National Park. This camping expedition offers deep immersion into diverse ecosystems, from tropical forests to Afroalpine moorlands, with excellent opportunities for endemic species tracking and night wildlife experiences.",
        destination: getDestinationId("Bale Mountains National Park"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bale.jpg", alt: "Wildlife trekking", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bale_3.jpg", alt: "Mountain camping", isPrimary: false },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bale_4.jpg", alt: "Endemic species", isPrimary: false }
        ],
        category: "Natural",
        rating: 4.8,
        reviewCount: 89,
        packages: [{
          name: "3-Day Wildlife Trekking",
          provider: getProviderId('TourEthiopia'),
          description: "Complete multi-ecosystem trekking experience",
          price: 8500,
          duration: "3 days",
          maxGroupSize: 6,
          difficulty: "Challenging",
          isPopular: true,
          inclusions: ["Expert naturalist guide", "Camping equipment", "All meals", "Park fees", "Porter services", "Wildlife tracking"],
          exclusions: ["Personal trekking gear", "Sleeping bag", "Tips", "Personal expenses"],
          highlights: ["Multi-ecosystem exploration", "Night wildlife sounds", "Endemic species tracking", "Photography opportunities"],
          schedule: { type: 'weekly', daysOfWeek: [5], startDate: new Date(new Date().setDate(new Date().getDate() + 7)) } // Every Friday, 1 week from now
        }],
        price: 8500,
        duration: "3 days",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bale.jpg"
      },
      {
        name: "Bale Mountains Bird Watching Special",
        shortDescription: "Specialized tour for bird enthusiasts with expert ornithologist",
        description: "A birder's paradise in the Bale Mountains! This specialized 2-day tour focuses on the incredible avian diversity of the park, including many endemic species. Led by expert ornithologists, this tour offers the best opportunities for bird identification, photography, and habitat study.",
        destination: getDestinationId("Bale Mountains National Park"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bale.jpg", alt: "Bird watching", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bale_5.jpg", alt: "Endemic birds", isPrimary: false }
        ],
        category: "Natural",
        rating: 4.7,
        reviewCount: 67,
        packages: [{
          name: "Bird Watching Special",
          provider: getProviderId('TourEthiopia'),
          description: "Expert-guided birding experience",
          price: 4200,
          duration: "2 days",
          maxGroupSize: 8,
          difficulty: "Easy",
          isPopular: false,
          inclusions: ["Ornithologist guide", "Professional binoculars", "Bird identification books", "All meals", "Lodge accommodation"],
          exclusions: ["Personal equipment", "Tips", "Personal expenses", "Travel insurance"],
          highlights: ["Endemic bird species", "Professional bird photography", "Habitat diversity", "Species identification"],
          schedule: { type: 'one_time', startDate: new Date(new Date().setDate(new Date().getDate() + 14)) } // 2 weeks from now
        }],
        price: 4200,
        duration: "2 days",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bale.jpg"
      },
      {
        name: "Bale Mountains Photography Safari",
        shortDescription: "Wildlife photography workshop with professional guidance",
        description: "Capture the stunning wildlife and landscapes of Bale Mountains National Park in this specialized 4-day photography workshop. Learn advanced wildlife photography techniques while documenting the behavior of endemic species in their natural habitat.",
        destination: getDestinationId("Bale Mountains National Park"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bale.jpg", alt: "Wildlife photography", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bale_6.jpg", alt: "Landscape photography", isPrimary: false }
        ],
        category: "Natural",
        rating: 4.9,
        reviewCount: 34,
        packages: [{
          name: "Photography Safari",
          provider: getProviderId('TourEthiopia'),
          description: "4-day intensive photography workshop",
          price: 6800,
          duration: "4 days",
          maxGroupSize: 6,
          difficulty: "Moderate",
          isPopular: false,
          inclusions: ["Photography guide", "Wildlife expert", "Camping equipment", "All meals", "Photo workshops", "Equipment cleaning"],
          exclusions: ["Camera equipment", "Memory cards", "Personal expenses", "Tips"],
          highlights: ["Wildlife photography techniques", "Behavior documentation", "Landscape composition", "Post-processing basics"],
          schedule: { type: 'one_time', startDate: new Date(new Date().setDate(new Date().getDate() + 21)) } // 3 weeks from now
        }],
        price: 6800,
        duration: "4 days",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bale.jpg"
      },
      {
        name: "Bale Mountains Research Volunteer Program",
        shortDescription: "Participate in ongoing wildlife research and conservation efforts",
        description: "Make a meaningful contribution to wildlife conservation in Bale Mountains National Park. This 7-day volunteer program allows you to participate in ongoing research projects, collect valuable data, and gain hands-on experience in wildlife conservation methodology.",
        destination: getDestinationId("Bale Mountains National Park"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bale.jpg", alt: "Research activities", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bale_7.jpg", alt: "Conservation work", isPrimary: false }
        ],
        category: "Natural",
        rating: 4.6,
        reviewCount: 19,
        packages: [{
          name: "Research Volunteer Program",
          provider: getProviderId('TourEthiopia'),
          description: "7-day conservation research participation",
          price: 12000,
          duration: "7 days",
          maxGroupSize: 4,
          difficulty: "Challenging",
          isPopular: false,
          inclusions: ["Research participation", "All accommodation", "All meals", "Research training", "Data collection tools", "Certificate"],
          exclusions: ["Research equipment", "Personal expenses", "Tips", "Publication rights"],
          highlights: ["Scientific research participation", "Conservation impact", "Data collection", "Research methodology"],
          schedule: { type: 'one_time', startDate: new Date(new Date().setDate(new Date().getDate() + 28)) } // 4 weeks from now
        }],
        price: 12000,
        duration: "7 days",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bale.jpg"
      },
      // Nejashi Mosque Tours
      {
        name: "Nejashi Mosque Historical Tour",
        shortDescription: "Visit Africa's first mosque and learn about early Islamic history",
        description: "Discover the remarkable history of Nejashi Mosque, believed to be the first mosque built in Africa. This tour explores the significant role of King Negashi who provided refuge to the first Muslim immigrants from Arabia, making this site a cornerstone of Islamic heritage in Africa.",
        destination: getDestinationId("Nejashi Mosque"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/nejashi.jpg", alt: "Nejashi Mosque exterior", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/nejashi_2.jpg", alt: "Islamic heritage site", isPrimary: false }
        ],
        category: "Religious",
        rating: 4.2,
        reviewCount: 95,
        packages: [{
          name: "Historical Tour",
          provider: getProviderId('Mina travels'),
          description: "Complete historical and cultural exploration",
          price: 1500,
          duration: "4 hours",
          maxGroupSize: 15,
          difficulty: "Easy",
          isPopular: true,
          inclusions: ["Professional guide", "Mosque entrance fee", "Transportation within Negash", "Historical presentation", "Bottled water"],
          exclusions: ["Hotel pickup", "Meals", "Personal expenses", "Tips"],
          highlights: ["Africa's first mosque", "King Negashi's story", "Early Islamic history", "Religious significance"],
          schedule: { type: 'daily', startDate: new Date(new Date().setDate(new Date().getDate() + 1)) } // Daily, 1 day from now
        }],
        price: 1500,
        duration: "4 hours",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/nejashi.jpg"
      },
      {
        name: "Nejashi Islamic Heritage Pilgrimage",
        shortDescription: "Spiritual pilgrimage tour for Muslim travelers",
        description: "A meaningful spiritual journey to Nejashi Mosque designed specifically for Muslim pilgrims. This tour includes prayer time, spiritual reflection, and deep exploration of the Islamic heritage associated with the companions of Prophet Muhammad who sought refuge here.",
        destination: getDestinationId("Nejashi Mosque"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/nejashi.jpg", alt: "Pilgrimage at Nejashi", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/nejashi_3.jpg", alt: "Prayer at mosque", isPrimary: false }
        ],
        category: "Religious",
        rating: 4.6,
        reviewCount: 78,
        packages: [{
          name: "Islamic Heritage Pilgrimage",
          provider: getProviderId('Mina travels'),
          description: "Spiritual journey for Muslim pilgrims",
          price: 2200,
          duration: "6 hours",
          maxGroupSize: 12,
          difficulty: "Easy",
          isPopular: true,
          inclusions: ["Islamic scholar guide", "Mosque entrance fee", "Prayer rug provision", "Traditional Islamic lunch", "Transportation", "Quranic recitation session"],
          exclusions: ["Hotel accommodation", "Personal expenses", "Tips", "Additional religious materials"],
          highlights: ["Guided prayers", "Islamic history lessons", "Spiritual reflection time", "Companion stories"],
          schedule: { type: 'weekly', daysOfWeek: [0], startDate: new Date(new Date().setDate(new Date().getDate() + 7)) } // Every Sunday, 1 week from now
        }],
        price: 2200,
        duration: "6 hours",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/nejashi.jpg"
      },
      {
        name: "Blue Nile Falls Adventure",
        shortDescription: "Experience the power and beauty of Ethiopia's most spectacular waterfall",
        description: "Visit the magnificent Blue Nile Falls, locally known as 'Tis Abay' (Water that Smokes). This spectacular 45-meter waterfall on the Blue Nile River offers breathtaking views, especially during the wet season. Combine the falls visit with boat trips on Lake Tana and explore the source of one of the world's great rivers.",
        destination: getDestinationId("Blue Nile Falls"),
        images: [
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bluenile.jpg", alt: "Blue Nile Falls panorama", isPrimary: true },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bluenile_2.jpg", alt: "Falls hiking trail", isPrimary: false },
          { url: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bluenile_3.jpg", alt: "Rainbow over falls", isPrimary: false }
        ],
        category: "Natural",
        rating: 4.7,
        reviewCount: 394,
        packages: [
          {
            name: "Falls Day Trip",
            provider: getProviderId('Jebena tour and travel'),
            description: "Half-day visit to Blue Nile Falls with moderate hiking",
            price: 2200,
            duration: "5 hours",
            maxGroupSize: 12,
            difficulty: "Moderate",
            isPopular: true,
            inclusions: ["Professional guide", "Transportation", "Falls entrance fee", "Hiking support", "Bottled water"],
            exclusions: ["Hotel pickup", "Meals", "Personal expenses", "Tips"],
            highlights: ["Waterfall viewing", "Rainbow spotting", "Hiking adventure", "Photography opportunities"],
            schedule: { type: 'daily', startDate: new Date(new Date().setDate(new Date().getDate() + 1)) } // Daily, 1 day from now
          },
          {
            name: "Falls & Lake Tana Combo",
            provider: getProviderId('Jebena tour and travel'),
            description: "Full day combining Blue Nile Falls and Lake Tana boat trip",
            price: 4500,
            duration: "8 hours",
            maxGroupSize: 10,
            difficulty: "Moderate",
            isPopular: true,
            inclusions: ["Expert guide", "Transportation", "Boat trip", "All entrance fees", "Traditional lunch", "Life jackets"],
            exclusions: ["Hotel pickup", "Personal expenses", "Tips", "Alcoholic beverages"],
            highlights: ["Blue Nile Falls", "Lake Tana boat trip", "Source of Blue Nile", "Monastery visit"],
            schedule: { type: 'daily', startDate: new Date(new Date().setDate(new Date().getDate() + 3)) } // Daily, 3 days from now
          },
          {
            name: "Photography Workshop",
            provider: getProviderId('Jebena tour and travel'),
            description: "Specialized photography tour with waterfall and landscape focus",
            price: 3800,
            duration: "6 hours",
            maxGroupSize: 8,
            difficulty: "Moderate",
            isPopular: false,
            inclusions: ["Photography guide", "Transportation", "Falls access", "Equipment cleaning", "Workshop session", "Light snacks"],
            exclusions: ["Camera equipment", "Memory cards", "Personal expenses", "Tips"],
            highlights: ["Waterfall photography techniques", "Long exposure methods", "Rainbow capture", "Composition skills"],
            schedule: { type: 'one_time', startDate: new Date(new Date().setDate(new Date().getDate() + 10)) } // 10 days from now
          },
          {
            name: "Adventure Hiking",
            provider: getProviderId('Jebena tour and travel'),
            description: "Extended hiking with multiple viewpoints and physical challenges",
            price: 3200,
            duration: "7 hours",
            maxGroupSize: 8,
            difficulty: "Challenging",
            isPopular: false,
            inclusions: ["Adventure guide", "Safety equipment", "All entrance fees", "Energy snacks", "First aid support"],
            exclusions: ["Personal hiking gear", "Full meals", "Personal expenses", "Tips"],
            highlights: ["Multiple viewpoints", "Adventure hiking", "Physical challenge", "Scenic landscapes"],
            schedule: { type: 'one_time', startDate: new Date(new Date().setDate(new Date().getDate() + 15)) } // 15 days from now
          }
        ],
        // Legacy fields
        price: 4500,
        duration: "1 day",
        imageUrl: "https://res.cloudinary.com/dmlidhemg/image/upload/v1758637767/bluenile.jpg"
      }
    ];

    const toursToInsert = [];
    const packagesToInsert = [];

    for (const tourData of toursData) {
      // Remove price, duration, imageUrl, and legacy string category from tourData for model alignment
      const { packages, price, duration, imageUrl, category, ...restTourData } = tourData;
      // Set category to ObjectId and add title field
      const tourCategoryId = getCategoryId(categories, category);
      // Always preserve the original name for mapping
      toursToInsert.push({
        ...restTourData,
        name: tourData.name,
        category: tourCategoryId,
        title: tourData.name // Use name as title
      });
    }

    const insertedTours = await Tour.insertMany(toursToInsert);

    const tourMap = {};
    insertedTours.forEach(tour => {
      tourMap[tour.title] = tour._id;
    });

    for (const tourData of toursData) {
      const tourId = tourMap[tourData.name];
      if (!tourId) {
        throw new Error(`TourId not found for tour name: ${tourData.name}`);
      }
      for (const pkgData of tourData.packages) {
        let pkg = { 
          ...pkgData, 
          tour: tourId,
          isActive: true,
          isFeatured: false
        };
        if (tourData.price && !pkg.price) pkg.price = tourData.price;
        if (tourData.duration && !pkg.duration) pkg.duration = tourData.duration;
        if (tourData.imageUrl && !pkg.imageUrl) pkg.imageUrl = tourData.imageUrl;
        packagesToInsert.push(pkg);
      }
    }

    const insertedPackages = await Package.insertMany(packagesToInsert);

    // Generate initial TourDepartures for each package
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const initialDepartures = [];

    // Create departures for each package and update package.departures array
    for (const pkg of insertedPackages) {
      const { _id: packageId, tour: tourId, maxGroupSize } = pkg;
      // Example: create 3 departures for each package, spaced 1 day apart
      const departures = [];
      for (let i = 1; i <= 3; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);
        departures.push({
          package: packageId,
          tour: tourId,
          date,
          slots_available: maxGroupSize,
          status: 'available',
        });
      }
      const createdDepartures = await TourDeparture.insertMany(departures);
      const departureIds = createdDepartures.map(dep => dep._id);
      await Package.findByIdAndUpdate(packageId, { $set: { departures: departureIds } });
    }

    console.log('Sample data seeded successfully!');
    console.log(`Created:`);
    console.log(`   - ${categories.length} categories`);
    console.log(`   - ${locations.length} locations`);
    console.log(`   - ${destinationsData.length} destinations`);
    console.log(`   - ${providers.length} tour providers`);
    console.log(`   - ${toursToInsert.length} tours`);
    console.log(`   - ${packagesToInsert.length} packages`);
    console.log(`   - ${initialDepartures.length} initial tour departures`);

  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Run seeding
connectDB().then(() => seedData());
