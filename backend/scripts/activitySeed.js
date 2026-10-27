import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Activity from '../models/Activity.js';
import Destination from '../models/Destinations/Destination.js';
import Category from '../models/Destinations/Category.js';

// Get the directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from the root .env file
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI;
    
    if (!mongoURI) {
      throw new Error('MONGO_URI is not defined in environment variables');
    }
    
    console.log('Attempting to connect to MongoDB...');
    console.log('MongoURI:', mongoURI ? '✓ Defined' : '✗ Undefined');
    
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected for seeding...');
  } catch (error) {
    console.error('Database connection error:', error.message);
    console.log('Available environment variables:', Object.keys(process.env).filter(key => key.includes('MONGO')));
    process.exit(1);
  }
};

const seedActivities = async () => {
  try {
    
    // 1. Fetch existing Destinations and Categories to link to
    const destinations = await Destination.find().select('_id name');
    const categories = await Category.find().select('_id name');

    if (destinations.length === 0 || categories.length === 0) {
      console.error('Please seed destinations and categories before seeding activities.');
      return;
    }

    // Helper to find IDs by name
    const getDestId = (name) => destinations.find(d => d.name === name)?._id;
    const getCatId = (name) => categories.find(c => c.name === name)?._id;

    // 2. Clear existing activities
    await Activity.deleteMany({});
    console.log('Cleared existing activities.');

    // 3. Define extensive sample activities with times
    const activitiesData = [
      // ==================== LALIBELA ACTIVITIES ====================
      {
        name: 'Sunrise Church Tour',
        description: 'Early morning guided tour of Bet Medhane Alem and Bet Maryam churches in perfect lighting.',
        type: 'activity',
        destination: getDestId('Lalibela Rock Churches'),
        category: [getCatId('Historical'), getCatId('Religious')],
        cost: 600,
        duration: '3 hours',
        rating: 4.9,
        time: '07:00 AM'
      },
      {
        name: 'St. George Church Deep Dive',
        description: 'Comprehensive exploration of the iconic cross-shaped Church of St. George with expert guide.',
        type: 'activity',
        destination: getDestId('Lalibela Rock Churches'),
        category: [getCatId('Historical'), getCatId('Religious')],
        cost: 400,
        duration: '2 hours',
        rating: 4.8,
        time: '10:30 AM'
      },
      {
        name: 'Traditional Coffee Ceremony',
        description: 'Participate in authentic Ethiopian coffee ceremony with local family.',
        type: 'activity',
        destination: getDestId('Lalibela Rock Churches'),
        category: [getCatId('Cultural'), getCatId('Food')],
        cost: 150,
        duration: '1.5 hours',
        rating: 4.7,
        time: '04:00 PM'
      },
      {
        name: 'Lalibela Market Shopping',
        description: 'Guided tour of local market for traditional crafts, textiles, and souvenirs.',
        type: 'activity',
        destination: getDestId('Lalibela Rock Churches'),
        category: [getCatId('Shopping'), getCatId('Cultural')],
        cost: 0,
        duration: '2 hours',
        rating: 4.5,
        time: '02:00 PM'
      },
      {
        name: 'Mountain Hike to Asheton Maryam',
        description: 'Scenic 2-hour hike to Asheton Maryam monastery with panoramic views of Lalibela.',
        type: 'activity',
        destination: getDestId('Lalibela Rock Churches'),
        category: [getCatId('Adventure'), getCatId('Natural')],
        cost: 300,
        duration: '3 hours',
        rating: 4.6,
        time: '08:30 AM'
      },
      {
        name: 'Ethiopian Cooking Class',
        description: 'Learn to prepare traditional dishes like injera, wat, and shiro with local chef.',
        type: 'activity',
        destination: getDestId('Lalibela Rock Churches'),
        category: [getCatId('Food'), getCatId('Cultural')],
        cost: 450,
        duration: '3 hours',
        rating: 4.8,
        time: '11:00 AM'
      },
      {
        name: 'Religious Art Workshop',
        description: 'Create traditional Ethiopian religious art with local artisan guidance.',
        type: 'activity',
        destination: getDestId('Lalibela Rock Churches'),
        category: [getCatId('Cultural'), getCatId('Art')],
        cost: 350,
        duration: '2.5 hours',
        rating: 4.7,
        time: '03:00 PM'
      },
      {
        name: 'Evening Cultural Show',
        description: 'Traditional music and dance performance at local cultural center.',
        type: 'activity',
        destination: getDestId('Lalibela Rock Churches'),
        category: [getCatId('Cultural'), getCatId('Entertainment')],
        cost: 200,
        duration: '2 hours',
        rating: 4.6,
        time: '07:30 PM'
      },

      // ==================== SIMIEN MOUNTAINS ACTIVITIES ====================
      {
        name: 'Full-Day Sankaber to Gich Trek',
        description: 'Challenging trek through stunning landscapes with wildlife spotting opportunities.',
        type: 'activity',
        destination: getDestId('Simien Mountains National Park'),
        category: [getCatId('Adventure'), getCatId('Natural')],
        cost: 1200,
        duration: '7 hours',
        rating: 4.9,
        time: '08:00 AM'
      },
      {
        name: 'Gelada Baboon Observation',
        description: 'Guided observation of Gelada baboon troops in their natural habitat.',
        type: 'activity',
        destination: getDestId('Simien Mountains National Park'),
        category: [getCatId('Natural'), getCatId('Wildlife')],
        cost: 500,
        duration: '3 hours',
        rating: 4.8,
        time: '06:30 AM'
      },
      {
        name: 'Jinbar Waterfall Hike',
        description: 'Moderate hike to spectacular Jinbar Waterfall with picnic lunch.',
        type: 'activity',
        destination: getDestId('Simien Mountains National Park'),
        category: [getCatId('Adventure'), getCatId('Natural')],
        cost: 600,
        duration: '4 hours',
        rating: 4.7,
        time: '09:00 AM'
      },
      {
        name: 'Sunset at Chenek Viewpoint',
        description: 'Evening excursion to Chenek for breathtaking sunset over the mountains.',
        type: 'activity',
        destination: getDestId('Simien Mountains National Park'),
        category: [getCatId('Natural'), getCatId('Photography')],
        cost: 300,
        duration: '2 hours',
        rating: 4.9,
        time: '05:30 PM'
      },
      {
        name: 'Bird Watching Expedition',
        description: 'Guided bird watching tour to spot endemic species like the Thick-billed Raven.',
        type: 'activity',
        destination: getDestId('Simien Mountains National Park'),
        category: [getCatId('Wildlife'), getCatId('Natural')],
        cost: 400,
        duration: '3 hours',
        rating: 4.6,
        time: '07:00 AM'
      },
      {
        name: 'Multi-Day Camping Trek',
        description: '3-day guided camping trek through the most scenic routes of the park.',
        type: 'activity',
        destination: getDestId('Simien Mountains National Park'),
        category: [getCatId('Adventure'), getCatId('Natural')],
        cost: 3500,
        duration: '3 days',
        rating: 4.9,
        time: '08:00 AM'
      },
      {
        name: 'Local Village Visit',
        description: 'Cultural exchange visit to traditional mountain villages.',
        type: 'activity',
        destination: getDestId('Simien Mountains National Park'),
        category: [getCatId('Cultural'), getCatId('Community')],
        cost: 250,
        duration: '2 hours',
        rating: 4.7,
        time: '02:00 PM'
      },

      // ==================== AXUM ACTIVITIES ====================
      {
        name: 'Comprehensive Obelisk Park Tour',
        description: 'Detailed exploration of all major obelisks including the famous returned obelisk.',
        type: 'activity',
        destination: getDestId('Axum Obelisks'),
        category: [getCatId('Historical'), getCatId('Archaeological')],
        cost: 500,
        duration: '3 hours',
        rating: 4.8,
        time: '09:00 AM'
      },
      {
        name: 'Ancient Tombs of Kings',
        description: 'Guided tour of the underground tombs and burial chambers of ancient Axumite kings.',
        type: 'activity',
        destination: getDestId('Axum Obelisks'),
        category: [getCatId('Historical'), getCatId('Archaeological')],
        cost: 400,
        duration: '2.5 hours',
        rating: 4.7,
        time: '11:00 AM'
      },
      {
        name: 'St. Mary of Zion Complex',
        description: 'Complete tour of the entire religious complex including the museum.',
        type: 'activity',
        destination: getDestId('Axum Obelisks'),
        category: [getCatId('Religious'), getCatId('Historical')],
        cost: 350,
        duration: '3 hours',
        rating: 4.8,
        time: '08:30 AM'
      },
      {
        name: 'Queen of Sheba Palace Ruins',
        description: 'Exploration of the legendary Queen of Sheba palace archaeological site.',
        type: 'activity',
        destination: getDestId('Axum Obelisks'),
        category: [getCatId('Historical'), getCatId('Archaeological')],
        cost: 300,
        duration: '2 hours',
        rating: 4.6,
        time: '02:00 PM'
      },
      {
        name: 'Axum Archaeological Museum',
        description: 'Guided museum tour featuring ancient artifacts and historical exhibits.',
        type: 'activity',
        destination: getDestId('Axum Obelisks'),
        category: [getCatId('Historical'), getCatId('Educational')],
        cost: 150,
        duration: '1.5 hours',
        rating: 4.5,
        time: '10:30 AM'
      },
      {
        name: 'Traditional Axumite Craft Workshop',
        description: 'Learn traditional stone carving and pottery techniques from local artisans.',
        type: 'activity',
        destination: getDestId('Axum Obelisks'),
        category: [getCatId('Cultural'), getCatId('Art')],
        cost: 400,
        duration: '3 hours',
        rating: 4.7,
        time: '03:00 PM'
      },
      {
        name: 'Evening Stelae Field Visit',
        description: 'Special evening tour of the obelisk field with dramatic lighting.',
        type: 'activity',
        destination: getDestId('Axum Obelisks'),
        category: [getCatId('Historical'), getCatId('Photography')],
        cost: 350,
        duration: '2 hours',
        rating: 4.8,
        time: '06:00 PM'
      },

      // ==================== GONDAR ACTIVITIES ====================
      {
        name: 'Royal Enclosure Complete Tour',
        description: 'Comprehensive guided tour of all castles within the Fasil Ghebbi complex.',
        type: 'activity',
        destination: getDestId('Gondar Castle Complex'),
        category: [getCatId('Historical'), getCatId('Architectural')],
        cost: 450,
        duration: '3 hours',
        rating: 4.8,
        time: '09:30 AM'
      },
      {
        name: 'Fasiladas Bath Visit',
        description: 'Tour of the historic bathing complex still used for Timkat celebrations.',
        type: 'activity',
        destination: getDestId('Gondar Castle Complex'),
        category: [getCatId('Historical'), getCatId('Cultural')],
        cost: 200,
        duration: '1.5 hours',
        rating: 4.6,
        time: '11:00 AM'
      },
      {
        name: 'Debre Berhan Selassie Church',
        description: 'Visit to the famous church with its magnificent ceiling angel paintings.',
        type: 'activity',
        destination: getDestId('Gondar Castle Complex'),
        category: [getCatId('Religious'), getCatId('Art')],
        cost: 250,
        duration: '2 hours',
        rating: 4.7,
        time: '02:30 PM'
      },
      {
        name: 'Kuskuam Complex Exploration',
        description: 'Tour of the royal women\'s quarters and monastery complex.',
        type: 'activity',
        destination: getDestId('Gondar Castle Complex'),
        category: [getCatId('Historical'), getCatId('Architectural')],
        cost: 300,
        duration: '2 hours',
        rating: 4.6,
        time: '10:00 AM'
      },
      {
        name: 'Gondar City Walking Tour',
        description: 'Guided walking tour through the historic streets of Gondar.',
        type: 'activity',
        destination: getDestId('Gondar Castle Complex'),
        category: [getCatId('Cultural'), getCatId('Historical')],
        cost: 200,
        duration: '2.5 hours',
        rating: 4.5,
        time: '03:30 PM'
      },
      {
        name: 'Traditional Music Performance',
        description: 'Live performance of traditional Ethiopian music at cultural center.',
        type: 'activity',
        destination: getDestId('Gondar Castle Complex'),
        category: [getCatId('Cultural'), getCatId('Entertainment')],
        cost: 180,
        duration: '1.5 hours',
        rating: 4.6,
        time: '07:00 PM'
      },
      {
        name: 'Cooking Traditional Gondar Cuisine',
        description: 'Interactive cooking class focusing on regional specialties.',
        type: 'activity',
        destination: getDestId('Gondar Castle Complex'),
        category: [getCatId('Food'), getCatId('Cultural')],
        cost: 350,
        duration: '2.5 hours',
        rating: 4.7,
        time: '11:30 AM'
      },

      // ==================== HARAR ACTIVITIES ====================
      {
        name: 'Historic Wall City Walking Tour',
        description: 'Comprehensive guided tour through all five gates of the ancient walled city.',
        type: 'activity',
        destination: getDestId('Harar Jugol'),
        category: [getCatId('Historical'), getCatId('Cultural')],
        cost: 400,
        duration: '3 hours',
        rating: 4.8,
        time: '08:00 AM'
      },
      {
        name: 'Traditional Hyena Feeding',
        description: 'Evening hyena feeding ceremony with local hyena man.',
        type: 'activity',
        destination: getDestId('Harar Jugol'),
        category: [getCatId('Cultural'), getCatId('Wildlife')],
        cost: 150,
        duration: '1 hour',
        rating: 4.9,
        time: '08:00 PM'
      },
      {
        name: 'Harari Cultural Museum',
        description: 'Guided tour of museum showcasing Harari history, art, and traditions.',
        type: 'activity',
        destination: getDestId('Harar Jugol'),
        category: [getCatId('Cultural'), getCatId('Educational')],
        cost: 100,
        duration: '1.5 hours',
        rating: 4.6,
        time: '10:00 AM'
      },
      {
        name: 'Traditional Harari House Visit',
        description: 'Visit to authentic Harari home with traditional architecture and decor.',
        type: 'activity',
        destination: getDestId('Harar Jugol'),
        category: [getCatId('Cultural'), getCatId('Architectural')],
        cost: 120,
        duration: '1 hour',
        rating: 4.7,
        time: '02:00 PM'
      },
      {
        name: 'Spice Market Exploration',
        description: 'Guided tour of Harar\'s famous spice and coffee markets.',
        type: 'activity',
        destination: getDestId('Harar Jugol'),
        category: [getCatId('Shopping'), getCatId('Cultural')],
        cost: 0,
        duration: '2 hours',
        rating: 4.5,
        time: '09:30 AM'
      },
      {
        name: 'Basket Weaving Workshop',
        description: 'Learn traditional Harari basket weaving techniques from local artisans.',
        type: 'activity',
        destination: getDestId('Harar Jugol'),
        category: [getCatId('Cultural'), getCatId('Art')],
        cost: 280,
        duration: '2 hours',
        rating: 4.7,
        time: '03:00 PM'
      },
      {
        name: 'Evening Cultural Ceremony',
        description: 'Traditional Harari music, dance, and coffee ceremony.',
        type: 'activity',
        destination: getDestId('Harar Jugol'),
        category: [getCatId('Cultural'), getCatId('Entertainment')],
        cost: 220,
        duration: '2 hours',
        rating: 4.6,
        time: '06:30 PM'
      },

      // ==================== OMO VALLEY ACTIVITIES ====================
      {
        name: 'Mursi Village Cultural Immersion',
        description: 'Deep cultural exchange with the famous Mursi tribe, known for lip plates.',
        type: 'activity',
        destination: getDestId('Omo Valley Cultural Tours'),
        category: [getCatId('Cultural'), getCatId('Community')],
        cost: 800,
        duration: '4 hours',
        rating: 4.8,
        time: '08:30 AM'
      },
      {
        name: 'Hamar Tribe Market Day',
        description: 'Visit local market with Hamar tribe, observing traditional trading practices.',
        type: 'activity',
        destination: getDestId('Omo Valley Cultural Tours'),
        category: [getCatId('Cultural'), getCatId('Shopping')],
        cost: 500,
        duration: '3 hours',
        rating: 4.7,
        time: '10:00 AM'
      },
      {
        name: 'Karo Tribe Body Painting',
        description: 'Witness and learn about intricate body painting traditions of the Karo people.',
        type: 'activity',
        destination: getDestId('Omo Valley Cultural Tours'),
        category: [getCatId('Cultural'), getCatId('Art')],
        cost: 400,
        duration: '2 hours',
        rating: 4.6,
        time: '02:30 PM'
      },
      {
        name: 'Traditional Dance Ceremony',
        description: 'Participate in or observe traditional tribal dance ceremonies.',
        type: 'activity',
        destination: getDestId('Omo Valley Cultural Tours'),
        category: [getCatId('Cultural'), getCatId('Entertainment')],
        cost: 350,
        duration: '2 hours',
        rating: 4.7,
        time: '05:00 PM'
      },
      {
        name: 'Omo River Boat Safari',
        description: 'Boat trip along the Omo River for wildlife viewing and riverside village visits.',
        type: 'activity',
        destination: getDestId('Omo Valley Cultural Tours'),
        category: [getCatId('Adventure'), getCatId('Wildlife')],
        cost: 600,
        duration: '3 hours',
        rating: 4.6,
        time: '07:30 AM'
      },
      {
        name: 'Traditional Craft Making',
        description: 'Learn to make traditional Omo Valley crafts and jewelry.',
        type: 'activity',
        destination: getDestId('Omo Valley Cultural Tours'),
        category: [getCatId('Cultural'), getCatId('Art')],
        cost: 300,
        duration: '2 hours',
        rating: 4.5,
        time: '03:30 PM'
      },
      {
        name: 'Photography Expedition',
        description: 'Guided photography tour focusing on capturing authentic tribal life.',
        type: 'activity',
        destination: getDestId('Omo Valley Cultural Tours'),
        category: [getCatId('Photography'), getCatId('Cultural')],
        cost: 700,
        duration: '4 hours',
        rating: 4.8,
        time: '06:00 AM'
      },

      // ==================== DANAKIL DEPRESSION ACTIVITIES ====================
      {
        name: 'Erta Ale Volcano Overnight Trek',
        description: 'Challenging overnight trek to witness the active lava lake under starry skies.',
        type: 'activity',
        destination: getDestId('Danakil Depression'),
        category: [getCatId('Adventure'), getCatId('Natural')],
        cost: 2500,
        duration: '15 hours',
        rating: 4.9,
        time: '03:00 PM'
      },
      {
        name: 'Dallol Sulfur Springs Tour',
        description: 'Exploration of the colorful, otherworldly landscape of Dallol sulfur springs.',
        type: 'activity',
        destination: getDestId('Danakil Depression'),
        category: [getCatId('Natural'), getCatId('Adventure')],
        cost: 1200,
        duration: '5 hours',
        rating: 4.8,
        time: '06:00 AM'
      },
      {
        name: 'Salt Lake Asale Visit',
        description: 'Tour of the vast salt lake and observation of traditional salt mining.',
        type: 'activity',
        destination: getDestId('Danakil Depression'),
        category: [getCatId('Natural'), getCatId('Cultural')],
        cost: 800,
        duration: '3 hours',
        rating: 4.7,
        time: '08:00 AM'
      },
      {
        name: 'Camel Caravan Experience',
        description: 'Short camel trek following traditional salt trading routes.',
        type: 'activity',
        destination: getDestId('Danakil Depression'),
        category: [getCatId('Adventure'), getCatId('Cultural')],
        cost: 600,
        duration: '2 hours',
        rating: 4.6,
        time: '04:30 PM'
      },
      {
        name: 'Stargazing in the Desert',
        description: 'Evening stargazing session in one of Earth\'s clearest night skies.',
        type: 'activity',
        destination: getDestId('Danakil Depression'),
        category: [getCatId('Natural'), getCatId('Adventure')],
        cost: 300,
        duration: '2 hours',
        rating: 4.9,
        time: '09:00 PM'
      },
      {
        name: 'Afar Culture Interaction',
        description: 'Cultural exchange with local Afar people, learning about desert survival.',
        type: 'activity',
        destination: getDestId('Danakil Depression'),
        category: [getCatId('Cultural'), getCatId('Community')],
        cost: 400,
        duration: '2 hours',
        rating: 4.7,
        time: '11:00 AM'
      },

      // ==================== LAKE TANA ACTIVITIES ====================
      {
        name: 'Monastery Island Hopping',
        description: 'Full-day boat tour visiting multiple ancient monasteries on Lake Tana islands.',
        type: 'activity',
        destination: getDestId('Lake Tana Monasteries'),
        category: [getCatId('Religious'), getCatId('Historical')],
        cost: 1000,
        duration: '6 hours',
        rating: 4.8,
        time: '08:00 AM'
      },
      {
        name: 'Blue Nile Falls Day Trip',
        description: 'Excursion to the spectacular Blue Nile Falls with hiking and photography.',
        type: 'activity',
        destination: getDestId('Lake Tana Monasteries'),
        category: [getCatId('Natural'), getCatId('Adventure')],
        cost: 800,
        duration: '5 hours',
        rating: 4.7,
        time: '07:30 AM'
      },
      {
        name: 'Traditional Boat Building Demo',
        description: 'Demonstration of traditional Ethiopian tankwa boat building techniques.',
        type: 'activity',
        destination: getDestId('Lake Tana Monasteries'),
        category: [getCatId('Cultural'), getCatId('Educational')],
        cost: 200,
        duration: '1.5 hours',
        rating: 4.6,
        time: '02:00 PM'
      },
      {
        name: 'Bird Watching Cruise',
        description: 'Early morning bird watching cruise to spot endemic bird species.',
        type: 'activity',
        destination: getDestId('Lake Tana Monasteries'),
        category: [getCatId('Wildlife'), getCatId('Natural')],
        cost: 450,
        duration: '3 hours',
        rating: 4.7,
        time: '06:30 AM'
      },
      {
        name: 'Religious Art Restoration Workshop',
        description: 'Learn about traditional religious art restoration techniques.',
        type: 'activity',
        destination: getDestId('Lake Tana Monasteries'),
        category: [getCatId('Art'), getCatId('Religious')],
        cost: 350,
        duration: '2.5 hours',
        rating: 4.6,
        time: '10:30 AM'
      },
      {
        name: 'Sunset Fishing Experience',
        description: 'Traditional fishing experience on Lake Tana during sunset.',
        type: 'activity',
        destination: getDestId('Lake Tana Monasteries'),
        category: [getCatId('Cultural'), getCatId('Adventure')],
        cost: 300,
        duration: '2 hours',
        rating: 4.5,
        time: '05:30 PM'
      },
      {
        name: 'Monastic Manuscript Viewing',
        description: 'Special access to view ancient religious manuscripts in monastery libraries.',
        type: 'activity',
        destination: getDestId('Lake Tana Monasteries'),
        category: [getCatId('Historical'), getCatId('Religious')],
        cost: 400,
        duration: '2 hours',
        rating: 4.8,
        time: '09:00 AM'
      },

      // ==================== ADDIS ABABA ACTIVITIES ====================
      {
        name: 'National Museum Highlights Tour',
        description: 'Guided tour featuring Lucy skeleton and Ethiopian historical artifacts.',
        type: 'activity',
        destination: getDestId('Addis Ababa City Tours'),
        category: [getCatId('Historical'), getCatId('Educational')],
        cost: 300,
        duration: '2.5 hours',
        rating: 4.7,
        time: '10:00 AM'
      },
      {
        name: 'Merkato Market Adventure',
        description: 'Guided exploration of Africa\'s largest open-air market.',
        type: 'activity',
        destination: getDestId('Addis Ababa City Tours'),
        category: [getCatId('Shopping'), getCatId('Cultural')],
        cost: 250,
        duration: '3 hours',
        rating: 4.6,
        time: '09:00 AM'
      },
      {
        name: 'Ethiopian Coffee Tasting Tour',
        description: 'Coffee tasting at multiple traditional coffee houses across the city.',
        type: 'activity',
        destination: getDestId('Addis Ababa City Tours'),
        category: [getCatId('Food'), getCatId('Cultural')],
        cost: 350,
        duration: '3 hours',
        rating: 4.8,
        time: '03:00 PM'
      },
      {
        name: 'Holy Trinity Cathedral Visit',
        description: 'Tour of the cathedral and mausoleum of Emperor Haile Selassie.',
        type: 'activity',
        destination: getDestId('Addis Ababa City Tours'),
        category: [getCatId('Religious'), getCatId('Historical')],
        cost: 200,
        duration: '2 hours',
        rating: 4.6,
        time: '11:00 AM'
      },
      {
        name: 'Traditional Restaurant Experience',
        description: 'Dining at authentic Ethiopian restaurant with cultural performances.',
        type: 'activity',
        destination: getDestId('Addis Ababa City Tours'),
        category: [getCatId('Food'), getCatId('Entertainment')],
        cost: 400,
        duration: '2 hours',
        rating: 4.7,
        time: '07:00 PM'
      },
      {
        name: 'Mount Entoto Day Hike',
        description: 'Scenic hike to Mount Entoto for panoramic views of Addis Ababa.',
        type: 'activity',
        destination: getDestId('Addis Ababa City Tours'),
        category: [getCatId('Adventure'), getCatId('Natural')],
        cost: 300,
        duration: '3 hours',
        rating: 4.6,
        time: '08:30 AM'
      },
      {
        name: 'Contemporary Art Gallery Tour',
        description: 'Tour of Addis Ababa\'s vibrant contemporary art scene.',
        type: 'activity',
        destination: getDestId('Addis Ababa City Tours'),
        category: [getCatId('Art'), getCatId('Cultural')],
        cost: 250,
        duration: '2 hours',
        rating: 4.5,
        time: '02:30 PM'
      },

      // ==================== BALE MOUNTAINS ACTIVITIES ====================
      {
        name: 'Ethiopian Wolf Tracking',
        description: 'Guided expedition to spot the rare Ethiopian wolf in its natural habitat.',
        type: 'activity',
        destination: getDestId('Bale Mountains National Park'),
        category: [getCatId('Wildlife'), getCatId('Adventure')],
        cost: 900,
        duration: '5 hours',
        rating: 4.8,
        time: '06:00 AM'
      },
      {
        name: 'Sanetti Plateau Trek',
        description: 'High-altitude trek across Africa\'s largest alpine plateau.',
        type: 'activity',
        destination: getDestId('Bale Mountains National Park'),
        category: [getCatId('Adventure'), getCatId('Natural')],
        cost: 700,
        duration: '4 hours',
        rating: 4.7,
        time: '08:00 AM'
      },
      {
        name: 'Harenna Forest Exploration',
        description: 'Guided hike through the mysterious Harenna cloud forest.',
        type: 'activity',
        destination: getDestId('Bale Mountains National Park'),
        category: [getCatId('Natural'), getCatId('Adventure')],
        cost: 600,
        duration: '3 hours',
        rating: 4.6,
        time: '10:00 AM'
      },
      {
        name: 'Bird Watching Special',
        description: 'Specialized bird watching for endemic Bale Mountain species.',
        type: 'activity',
        destination: getDestId('Bale Mountains National Park'),
        category: [getCatId('Wildlife'), getCatId('Natural')],
        cost: 500,
        duration: '3 hours',
        rating: 4.7,
        time: '07:30 AM'
      },
      {
        name: 'Multi-Day Wilderness Camping',
        description: '2-day camping expedition through diverse Bale Mountain ecosystems.',
        type: 'activity',
        destination: getDestId('Bale Mountains National Park'),
        category: [getCatId('Adventure'), getCatId('Natural')],
        cost: 2000,
        duration: '2 days',
        rating: 4.9,
        time: '09:00 AM'
      },
      {
        name: 'Photography Safari',
        description: 'Guided photography tour focusing on landscapes and wildlife.',
        type: 'activity',
        destination: getDestId('Bale Mountains National Park'),
        category: [getCatId('Photography'), getCatId('Natural')],
        cost: 800,
        duration: '4 hours',
        rating: 4.8,
        time: '05:30 AM'
      },

      // ==================== MEALS & TRANSPORT ACTIVITIES ====================
      {
        name: 'Traditional Ethiopian Breakfast',
        description: 'Authentic Ethiopian breakfast with coffee, eggs, and local breads.',
        type: 'meal',
        destination: getDestId('Lalibela Rock Churches'),
        category: [getCatId('Food')],
        cost: 120,
        duration: '1 hour',
        rating: 4.5,
        time: '08:00 AM'
      },
      {
        name: 'Lunch with Local Family',
        description: 'Home-cooked traditional lunch in a local family home.',
        type: 'meal',
        destination: getDestId('Omo Valley Cultural Tours'),
        category: [getCatId('Food'), getCatId('Cultural')],
        cost: 180,
        duration: '1.5 hours',
        rating: 4.7,
        time: '01:00 PM'
      },
      {
        name: 'Fine Dining Ethiopian Cuisine',
        description: 'Upscale dining experience with modern Ethiopian cuisine.',
        type: 'meal',
        destination: getDestId('Addis Ababa City Tours'),
        category: [getCatId('Food')],
        cost: 450,
        duration: '2 hours',
        rating: 4.6,
        time: '07:30 PM'
      },
      {
        name: 'Scenic Drive to Destination',
        description: 'Comfortable vehicle transfer with scenic stops along the route.',
        type: 'transport',
        destination: getDestId('Simien Mountains National Park'),
        category: [getCatId('Transport')],
        cost: 800,
        duration: '2 hours',
        rating: 4.5,
        time: '09:00 AM'
      },
      {
        name: 'Domestic Flight Transfer',
        description: 'Quick and convenient flight between major destinations.',
        type: 'transport',
        destination: getDestId('Addis Ababa City Tours'),
        category: [getCatId('Transport')],
        cost: 2500,
        duration: '1 hour',
        rating: 4.4,
        time: '11:00 AM'
      }
    ];

    // Filter out any activities where destination or category was not found
    const validActivities = activitiesData.filter(act => {
      const hasDestination = act.destination !== undefined && act.destination !== null;
      const hasValidCategories = act.category.every(c => c !== undefined && c !== null);
      return hasDestination && hasValidCategories;
    });

    // Log any activities that were filtered out
    const invalidActivities = activitiesData.filter(act => !validActivities.includes(act));
    if (invalidActivities.length > 0) {
      console.log(`Filtered out ${invalidActivities.length} activities due to missing destination or category references.`);
    }

    // 4. Insert the new activities
    await Activity.insertMany(validActivities);

    console.log(`✅ Successfully seeded ${validActivities.length} activities.`);
    
    // Log breakdown by destination
    const activityCounts = {};
    validActivities.forEach(act => {
      const destName = destinations.find(d => d._id.equals(act.destination))?.name || 'Unknown';
      activityCounts[destName] = (activityCounts[destName] || 0) + 1;
    });
    
    console.log('\n📊 Activities by Destination:');
    Object.entries(activityCounts).forEach(([dest, count]) => {
      console.log(`   ${dest}: ${count} activities`);
    });

  } catch (error) {
    console.error('Error seeding activities:', error);
  } finally {
    mongoose.connection.close();
  }
};

connectDB().then(() => {
  seedActivities();
});