// Landing page that assembles the main marketing sections of the site.
// It stacks the hero, value proposition, featured tours, testimonials,
// cultural highlights, newsletter, and the AI chat widget on one page.

import React from "react";
import Hero from "./components/Hero";
import WhyChooseUs from "./components/WhyChooseUs";
import Partners from "./components/Partners";
import Destinations from "./components/Destinations";
import TravelGuides from "./components/TravelGuides";
import {Testimonials,CulturalHighlights} from "./components/Testimonials";
import Newsletter from "./components/Newsletter";
import FeaturedDestinations from "./components/FeaturedDestinations";
import AIChatWidget from "./components/AIChatWidget";

// Composes the landing page from each presentational section.
function Home() {
  return (
    <div className="min-h-screen bg-black">
      <Hero />
      <WhyChooseUs />
      <FeaturedDestinations />
      <Testimonials />

      <CulturalHighlights />
      <Newsletter />
      <AIChatWidget />
    </div>
  );
}

export default Home;
