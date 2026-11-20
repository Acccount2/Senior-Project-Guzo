// Full screen hero slider for the landing page.
// It cycles through showcase destinations, animates the background image and
// text block, and lets travelers jump between slides from several controls.

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Renders the animated hero with an auto advancing slide list.
const Hero = () => {
  const navigate = useNavigate();
  // Tracks which destination slide is currently shown.
  const [currentSlide, setCurrentSlide] = useState(0);

  // Showcase destinations used by the hero slider.
  const destinations = [
    {
      id: 1,
      title: "Gonder",
      subtitle: "Gonder",
      location: "Historic Churches",
      image: "gonder.jpg",
      rating: 4.8,
      description:
        "Ethiopia, a Northeast African nation made up of thousands of years of history, is home to hundreds of ancient rock-hewn churches and UNESCO World Heritage sites."
    },
    {
      id: 2,
      title: "Simien Mountains",
      subtitle: "Simien Mountains",
      location: "Dramatic Peaks",
      image: "simien-mountains.jpg",
      rating: 4.9,
      description:
        "The Simien Mountains offer breathtaking landscapes, unique wildlife like the Gelada baboons, and some of Africa's most spectacular highland scenery."
    },
    {
      id: 3,
      title: "Danakil Depression",
      subtitle: "Danakil Depression",
      location: "Geological Wonder",
      image: "afar.jpg",
      rating: 4.7,
      description:
        "One of the hottest and lowest places on Earth, featuring active volcanoes, colorful salt formations, and otherworldly landscapes in the Afar region."
    },
    {
      id: 4,
      title: "Axum",
      subtitle: "Axum",
      location: "Natural Wonder",
      image: "axum.jpg",
      rating: 4.6,
      description:
        "Known locally as Tis Issat, these magnificent waterfalls on the Blue Nile River create a spectacular display of power and natural beauty."
    }
  ];

  // Advances the active slide on a fixed interval while the component is mounted.
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % destinations.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const goToSlide = (index) => setCurrentSlide(index);
  const prevSlide = () =>
    setCurrentSlide((prev) => (prev - 1 + destinations.length) % destinations.length);
  const nextSlide = () =>
    setCurrentSlide((prev) => (prev + 1) % destinations.length);

  const currentDestination = destinations[currentSlide];

  return (
    <div className="relative h-screen w-full overflow-hidden">
      <AnimatePresence>
        <motion.div
          key={currentDestination.id}
          initial={{ scale: 1.1, filter: "blur(8px)", opacity: 0 }}
          animate={{ scale: 1, filter: "blur(0px)", opacity: 1 }}
          exit={{ scale: 0.95, filter: "blur(8px)", opacity: 0 }}
          transition={{ duration: 1, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <img
            src={currentDestination.image}
            alt={currentDestination.subtitle}
            className="w-full h-full object-cover"
          />
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/20" />

      <div className="absolute left-8 top-1/2 transform -translate-y-1/2 flex flex-col gap-6 z-20">
        <div className="text-6xl font-light text-white/20 leading-none">
          {String(currentSlide + 1).padStart(2, "0")}
        </div>
        {destinations.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-4 h-4 rounded-full transition-all duration-300 ${
              index === currentSlide ? "bg-white" : "bg-white/30 hover:bg-white/50"
            }`}
          />
        ))}
        <div className="text-6xl font-light text-white/20 leading-none mt-8">
          {String(destinations.length).padStart(2, "0")}
        </div>
      </div>

      <div className="relative z-10 h-full flex items-center">
        <div className="max-w-7xl mx-auto px-8 w-full flex justify-between items-center">
          <motion.div
            key={currentDestination.id + "-text"}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="space-y-8 max-w-xl"
          >
            <div className="space-y-4">
              <p className="text-white/80 text-sm font-light tracking-[0.3em] uppercase">
                Explore
              </p>
              <h1 className="text-6xl lg:text-8xl font-light text-white leading-none tracking-tight">
                {currentDestination.title}
              </h1>
            </div>

            <p className="text-white/90 text-xl font-light leading-relaxed">
              {currentDestination.description}
            </p>

            <button
              onClick={() => navigate("/destinations")}
              className="inline-flex items-center gap-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white px-10 py-4 rounded-full transition-all duration-300 group font-light tracking-wide"
            >
              <span>Explore</span>
              <ArrowRight
                size={20}
                className="group-hover:translate-x-1 transition-transform"
              />
            </button>
          </motion.div>

          <div className="hidden lg:flex relative w-[60%] h-80 justify-center items-center">
            {destinations.map((dest, index) => {
              const offset = (index - currentSlide + destinations.length) % destinations.length;
              const distance = offset === 0 ? 0 : offset === 1 ? 120 : offset === 2 ? -120 : 0;
              const scale = offset === 0 ? 1 : 0.8;
              const opacity = offset === 0 ? 1 : 0.4;
              const zIndex = offset === 0 ? 20 : 10;

              return (
                <motion.div
                  key={dest.id}
                  className="absolute top-0 rounded-2xl overflow-hidden shadow-2xl cursor-pointer"
                  style={{ width: "16rem", height: offset === 0 ? "20rem" : "16rem", zIndex }}
                  animate={{ x: distance, scale, opacity }}
                  transition={{ duration: 0.8, ease: "easeInOut" }}
                  onClick={() => goToSlide(index)}
                >
                  <img
                    src={dest.image}
                    alt={dest.subtitle}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-white text-2xl font-light mb-2">{dest.subtitle}</h3>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span
                          key={i}
                          className={`text-sm ${
                            i < Math.floor(dest.rating)
                              ? "text-yellow-400"
                              : "text-white/30"
                          }`}
                        >
                          ★
                        </span>
                      ))}
                      <span className="text-white/60 text-sm ml-2">
                        {dest.rating}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 flex items-center gap-8 z-20">
        <button
          onClick={prevSlide}
          className="w-14 h-14 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 rounded-full flex items-center justify-center text-white transition-all duration-300 group"
        >
          <ChevronLeft
            size={20}
            className="group-hover:-translate-x-0.5 transition-transform"
          />
        </button>

        <div className="flex gap-3">
          {destinations.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-1 transition-all duration-300 rounded-full ${
                index === currentSlide
                  ? "w-12 bg-white"
                  : "w-3 bg-white/40 hover:bg-white/60"
              }`}
            />
          ))}
        </div>

        <button
          onClick={nextSlide}
          className="w-14 h-14 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 rounded-full flex items-center justify-center text-white transition-all duration-300 group"
        >
          <ChevronRight
            size={20}
            className="group-hover:translate-x-0.5 transition-transform"
          />
        </button>
      </div>
    </div>
  );
};

export default Hero;
