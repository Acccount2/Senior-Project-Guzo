import { Map, Heart, Users, Award, Shield, Star, ArrowRight, ChevronLeft, ChevronRight, Quote, Mail, Send, Gift,
  Calendar, MapPin, Play, Pause, X, Menu, Search, User } from "lucide-react";
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const WhyChooseUs = () => {
  const features = [
    {
      icon: Map,
      title: "Authentic Experiences",
      description: "Immerse yourself in Ethiopia's rich cultural heritage with experiences crafted by local communities.",
      image: "coffee.jpg"
    },
    {
      icon: Heart,
      title: "Sustainable Tourism",
      description: "Travel responsibly while supporting local economies and preserving Ethiopia's natural wonders.",
      image: "l2.jpg"
    },
    {
      icon: Users,
      title: "Expert Local Guides",
      description: "Learn from knowledgeable guides who share insider perspectives on Ethiopia's hidden treasures.",
      image: "omo.jpg"
    }
  ];

  return (
    <section className="relative py-20 bg-gradient-to-br from-neutral-50 to-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-5 py-2 bg-success-100 rounded-full text-sm font-medium text-success-800 mb-6"
          >
            <Award size={16} />
            Why Guzo
          </motion.div>

          <motion.h3
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl md:text-4xl font-bold text-neutral-900 mb-6"
          >
            Discover the Land of
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-success-600 to-black"> Origins</span>
          </motion.h3>
        </div>

        {/* Features with text separated below images */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-14">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group flex flex-col"
              >
                {/* Image Container - Separate Card */}
                <div className="relative h-[350px] overflow-hidden rounded-3xl shadow-lg mb-6">
                  <img
                    src={feature.image}
                    alt={feature.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                  
                  {/* Icon Badge on Image */}
                  <div className="absolute top-5 left-5 w-12 h-12 bg-transparent rounded-xl flex items-center justify-center shadow-lg">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  
                
                </div>

                {/* Text Content - Separate from image with clear separation */}
                <div className="text-center px-2">
                  {/* Title */}
                  <h3 className="text-2xl font-bold text-neutral-900 mb-4">{feature.title}</h3>
                  
                  {/* Description */}
                  <p className="text-neutral-600 leading-relaxed mb-5">{feature.description}</p>
                  
                
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {[
            { number: "3000+", label: "Years of History" },
            { number: "9", label: "UNESCO Sites" },
            { number: "80+", label: "Ethnic Groups" },
            { number: "12", label: "Unique Months" }
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white rounded-2xl p-6 shadow-lg border border-neutral-100"
            >
              <div className="text-3xl font-bold text-success-600 mb-2">{stat.number}</div>
              <div className="text-sm text-neutral-700 font-medium">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Background Decorative Elements */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-success-200/20 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-info-200/15 rounded-full blur-3xl -z-10" />
    </section>
  );
};

export default WhyChooseUs;