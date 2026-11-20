import React, { useState } from 'react';
import { overlay } from '../../shared/theme/colors.js';
import { useNavigate } from 'react-router-dom';
import { 
  Heart, 
  Globe, 
  Mountain, 
  Users, 
  Award, 
  ArrowRight,
  Star,
  MapPin,
  Calendar,
  Shield,
  Leaf,
  Compass,
  Sunrise,
  Coffee,
  BookOpen,
  Play,
  Pause,
  Clock,
  Calendar as CalendarIcon,
  Languages,
  Crown
} from 'lucide-react';

// About page. Presents the Guzo story through a hero, a mission block and a grid of facts about Ethiopia.
const About = () => {
  const navigate = useNavigate();
  const [activeExperience, setActiveExperience] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  // Static list of distinctive facts used to build the info cards in the uniqueness section.
  const ethiopiaFacts = [
    {
      icon: CalendarIcon,
      number: '13',
      suffix: 'months of sunshine',
      title: 'Unique Calendar System',
      description: 'Ethiopia follows its own ancient calendar with 13 months, each lasting 30 days plus a 5-6 day month. This makes us 7-8 years behind the Gregorian calendar, preserving our unique way of marking time.',
      gradient: 'from-info-100 to-info-200',
      iconColor: 'text-info-600',
      image: 'river.jpg'
    },
    {
      icon: Coffee,
      number: '3000',
      suffix: 'years of coffee heritage',
      title: 'Birthplace of Coffee',
      description: 'Coffee was first discovered in Ethiopia\'s Kaffa region. Our traditional coffee ceremony is a sacred social ritual that can last hours, symbolizing friendship, respect, and community bonds.',
      gradient: 'from-warning-100 to-warning-200',
      iconColor: 'text-warning-600',
      image: 'coffee.jpg'
    },
    {
      icon: Languages,
      number: '80+',
      suffix: 'languages spoken',
      title: 'Cultural Mosaic',
      description: 'With over 80 ethnic groups each with distinct languages and traditions, Ethiopia is a living museum of human diversity. This rich tapestry creates unique cultural experiences found nowhere else.',
      gradient: 'from-primary-100 to-primary-200',
      iconColor: 'text-primary-600',
      image: 'harar.jpg'
    },
    {
      icon: Crown,
      number: '0',
      suffix: 'colonial history',
      title: 'Never Colonized',
      description: 'Ethiopia proudly maintained its sovereignty throughout the colonial era, making it the only African country never colonized. This preserved our ancient traditions, religions, and cultural identity intact.',
      gradient: 'from-purple-100 to-purple-200',
      iconColor: 'text-purple-600',
      image: '4kilo.jpg'
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Full height hero banner with a photographic background and the page title. */}
      <section className="relative h-[70vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `linear-gradient(${overlay.dark}, ${overlay.dark}), url(https://images.unsplash.com/photo-1516426122078-c23e76319801?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80)`
          }}
        />
        
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
            Our <span className="text-success-400">Story</span>
          </h1>
          <p className="text-xl md:text-2xl font-light mb-8 leading-relaxed">
            Unveiling the hidden treasures of Ethiopia, one journey at a time
          </p>
          <div className="w-24 h-1 bg-success-400 mx-auto mb-8"></div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent"></div>
      </section>

      {/* Mission statement paired with a collage of landscape and culture images. */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold text-neutral-900 mb-8">
                Our <span className="text-success-600">Mission</span>
              </h2>
              <p className="text-lg text-neutral-600 mb-6 leading-relaxed">
                At Guzo, we believe in the transformative power of travel. Our mission is to 
                connect the world with Ethiopia's rich cultural heritage, breathtaking landscapes, and 
                warm-hearted people through authentic, sustainable, and unforgettable experiences.
              </p>
              <p className="text-lg text-neutral-600 mb-8 leading-relaxed">
                We're not just tour operators; we're storytellers, bridge-builders, and passionate 
                advocates for one of Africa's most diverse and captivating destinations.
              </p>
              
              <button onClick={() => navigate('/destinations/tours')} className="inline-flex items-center gap-3 bg-success-600 hover:bg-success-700 text-white px-8 py-4 rounded-full transition-all duration-300 transform hover:scale-105 group font-semibold">
                <span>Start Your Journey</span>
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="aspect-square rounded-2xl overflow-hidden">
                  <img 
                    src="shema.jpg" 
                    alt="Ethiopian landscape" 
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-700"
                  />
                </div>
                <div className="aspect-video rounded-2xl overflow-hidden">
                  <img 
                    src="merkato.jpg" 
                    alt="Ethiopian culture" 
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-700"
                  />
                </div>
              </div>
              <div className="space-y-4 mt-8">
                <div className="aspect-video rounded-2xl overflow-hidden">
                  <img 
                    src="gam.jpg" 
                    alt="Ethiopian people" 
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-700"
                  />
                </div>
                <div className="aspect-square rounded-2xl overflow-hidden">
                  <img 
                    src="lion.jpg" 
                    alt="Ethiopian heritage" 
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-700"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Uniqueness section that renders the facts list beside a second image collage. */}
      <section className="py-20 px-4 bg-gradient-to-br from-neutral-50 to-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="aspect-square rounded-2xl overflow-hidden">
                  <img 
                    src={ethiopiaFacts[0].image}
                    alt={ethiopiaFacts[0].title}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-700"
                  />
                </div>
                <div className="aspect-video rounded-2xl overflow-hidden">
                  <img 
                    src={ethiopiaFacts[1].image}
                    alt={ethiopiaFacts[1].title}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-700"
                  />
                </div>
              </div>
              <div className="space-y-4 mt-8">
                <div className="aspect-video rounded-2xl overflow-hidden">
                  <img 
                    src={ethiopiaFacts[2].image}
                    alt={ethiopiaFacts[2].title}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-700"
                  />
                </div>
                <div className="aspect-square rounded-2xl overflow-hidden">
                  <img 
                    src={ethiopiaFacts[3].image}
                    alt={ethiopiaFacts[3].title}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-700"
                  />
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 mb-8">
                Why Ethiopia is <span className="text-success-600">Unique</span>
              </h2>
              <p className="text-lg text-neutral-600 mb-8 leading-relaxed">
                Ethiopia stands apart as one of the world's most distinctive destinations, 
                where ancient traditions meet living cultures in a landscape of breathtaking beauty.
              </p>
              
              <div className="space-y-6">
                {ethiopiaFacts.map((fact, index) => (
                  <div key={index} className="flex items-start gap-4 p-4 rounded-2xl hover:bg-white hover:shadow-lg transition-all duration-300 group">
                    <div className={`p-3 rounded-xl bg-gradient-to-r ${fact.gradient} shadow-sm group-hover:shadow-md transition-all duration-300`}>
                      <fact.icon className={`w-6 h-6 ${fact.iconColor}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="text-2xl font-bold text-neutral-900">{fact.number}</span>
                        <span className="text-neutral-600 font-medium">{fact.suffix}</span>
                      </div>
                      <h3 className="font-semibold text-neutral-900 mb-2">{fact.title}</h3>
                      <p className="text-neutral-600 text-sm leading-relaxed">{fact.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
