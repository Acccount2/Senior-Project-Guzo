import React from "react";
import Hero from "../components/Hero";
import WhyChooseUs from "../components/WhyChooseUs";
import Partners from "../components/Partners";
import Destinations from "../components/Destinations";
import TravelGuides from "../components/TravelGuides";
import {Testimonials,CulturalHighlights} from "../../engagement/components/Testimonials";
import Newsletter from "../components/Newsletter";
import FeaturedDestinations from "../components/FeaturedDestinations";
import AIChatWidget from "../../ai/components/AIChatWidget";


function Home() {
  return (
    <div className="min-h-screen bg-black">
      <Hero />
      <WhyChooseUs />
      <FeaturedDestinations />
      <Testimonials />
      
      <CulturalHighlights/>
      <Newsletter />
      <AIChatWidget />
    </div>
  );
}

export default Home;
