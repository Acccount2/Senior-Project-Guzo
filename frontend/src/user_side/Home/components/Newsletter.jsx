// Cultural insight section that converts a Gregorian date into the Ethiopian
// calendar and shows interesting facts about the Ethiopian timekeeping system.
// It keeps a live clock, converts the selected date, and renders the result
// alongside supporting background information.

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, RefreshCw, Zap, History, Sun, Moon, ChevronRight } from 'lucide-react';

// Renders the Ethiopian calendar converter and the surrounding fact cards.
const Newsletter = () => {
  // Holds the live clock, the date chosen by the user, and the converted result.
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [ethiopianDate, setEthiopianDate] = useState(null);
  const [isConverting, setIsConverting] = useState(false);

  // Converts a Gregorian date into an approximate Ethiopian day, month, and year.
  const convertToEthiopian = (gregorianDate) => {
    const gYear = gregorianDate.getFullYear();
    const gMonth = gregorianDate.getMonth() + 1;
    const gDay = gregorianDate.getDate();

    // Works out the Ethiopian New Year day for the given Gregorian year.
    const isLeapYear = (year) => (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
    const newYearDay = isLeapYear(gYear) ? 12 : 11;

    let ethYear = gYear - 8;
    if (gMonth > 9 || (gMonth === 9 && gDay >= newYearDay)) {
      ethYear = gYear - 7;
    }

    // Counts the days since the Ethiopian New Year to derive month and day.
    const newYearDate = new Date(gYear, 8, newYearDay);
    let diffDays = Math.floor((gregorianDate - newYearDate) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) {
      // Before the New Year, count from the previous Ethiopian year instead.
      const prevNewYearDay = isLeapYear(gYear - 1) ? 12 : 11;
      const prevNewYearDate = new Date(gYear - 1, 8, prevNewYearDay);
      diffDays = Math.floor((gregorianDate - prevNewYearDate) / (1000 * 60 * 60 * 24));
    }

    const months = [
      "Meskerem", "Tikimt", "Hidar", "Tahesas", "Tir", "Yekatit",
      "Megabit", "Miyazya", "Ginbot", "Sene", "Hamle", "Nehase", "Pagume"
    ];

    let ethMonth = Math.floor(diffDays / 30);
    let ethDay = (diffDays % 30) + 1;

    // Clamps the short thirteenth month to its five or six allowed days.
    if (ethMonth > 12) {
      ethMonth = 12;
      const ethLeap = ethYear % 4 === 3;
      if (ethDay > (ethLeap ? 6 : 5)) ethDay = (ethLeap ? 6 : 5);
    }

    return {
      day: ethDay,
      month: months[ethMonth],
      monthNumber: ethMonth + 1,
      year: ethYear,
      fullDate: `${ethDay} ${months[ethMonth]} ${ethYear}`,
      amharicDate: getAmharicDate(ethDay, months[ethMonth], ethYear)
    };
  };

  // Converts a small number into its Amharic numeral representation.
  const getAmharicNumber = (num) => {
    const amharicNumbers = ['፩', '፪', '፫', '፬', '፭', '፮', '፯', '፰', '፱', '፲'];
    if (num <= 10) return amharicNumbers[num - 1];
    if (num < 20) return '፲' + amharicNumbers[num - 11];
    if (num < 30) return '፳' + (num > 20 ? amharicNumbers[num - 21] : '');
    return num.toString();
  };

  // Builds the full Amharic date string for the given day, month, and year.
  const getAmharicDate = (day, month, year) => {
    const amharicMonths = {
      'Meskerem': 'መስከረም',
      'Tikimt': 'ጥቅምት',
      'Hidar': 'ኅዳር',
      'Tahesas': 'ታኅሣሥ',
      'Tir': 'ጥር',
      'Yekatit': 'የካቲት',
      'Megabit': 'መጋቢት',
      'Miyazya': 'ሚያዝያ',
      'Ginbot': 'ግንቦት',
      'Sene': 'ሰኔ',
      'Hamle': 'ሐምሌ',
      'Nehase': 'ነሐሴ',
      'Pagume': 'ጳጉሜ'
    };
    return `${getAmharicNumber(day)} ${amharicMonths[month]} ${year}`;
  };

  // Updates the live clock every second.
  useEffect(() => {
    const timer = setInterval(() => setCurrentDate(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Recomputes the Ethiopian date shortly after the selected date changes.
  useEffect(() => {
    setIsConverting(true);
    const timer = setTimeout(() => {
      setEthiopianDate(convertToEthiopian(selectedDate));
      setIsConverting(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [selectedDate]);

  // Stores the date picked in the input.
  const handleDateChange = (event) => setSelectedDate(new Date(event.target.value));

  // Fact cards that explain the Ethiopian calendar.
  const ethiopianFacts = [
    {
      icon: History,
      title: "7-8 Years Behind",
      description: "Ethiopian calendar is approximately 7-8 years behind the Gregorian calendar"
    },
    {
      icon: Sun,
      title: "13 Months System",
      description: "12 months of 30 days plus a 13th month of 5-6 days (Pagume)"
    },
    {
      icon: Zap,
      title: "Unique New Year",
      description: "New Year falls on September 11th (or 12th in leap years)"
    },
    {
      icon: Moon,
      title: "Ancient Heritage",
      description: "Based on the ancient Coptic calendar, dating back 1700+ years"
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-neutral-50 to-neutral-100 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMzAgMTVMMTUgMzBMMzAgNDVMNDUgMzBMMzAgMTVaIiBmaWxsPSIjMzMzIiBmaWxsLW9wYWNpdHk9IjAuMDMiLz48L3N2Zz4=')] bg-repeat" style={{ backgroundSize: '80px 80px' }}></div>
      </div>

      <div className="max-w-6xl mx-auto px-6 lg:px-8 relative">
        <div className="text-center mb-16">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="inline-flex items-center gap-2 px-5 py-2 bg-success-100 text-success-600 rounded-full text-sm font-medium mb-6">
            <Calendar size={16} /> Cultural Insight
          </motion.div>

          <motion.h2 initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="text-3xl md:text-4xl font-bold text-neutral-900 mb-4">
            Ethiopia's Unique <span className="text-neutral-700"> Calendar System</span>
          </motion.h2>

          <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="text-xl text-neutral-600 max-w-3xl mx-auto">
            Discover the ancient timekeeping tradition that sets Ethiopia apart
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }} className="space-y-8">
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-neutral-200">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-neutral-900 mb-2">Calendar Converter</h3>
                <p className="text-neutral-600">Convert between calendar systems</p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-neutral-700 mb-2">Select Date:</label>
                <input type="date" value={selectedDate.toISOString().split('T')[0]} onChange={handleDateChange} className="w-full p-3 border border-neutral-300 rounded-lg focus:border-neutral-500 focus:ring-2 focus:ring-neutral-200 transition-colors" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="text-center p-6 bg-success-50 rounded-xl border border-neutral-200">
                  <div className="text-sm text-neutral-600 font-medium mb-2">Gregorian</div>
                  <div className="text-lg font-semibold text-neutral-900 mb-1">
                    {selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                  <div className="text-xs text-neutral-500">International</div>
                </div>

                <div className="text-center p-6 bg-success-100 rounded-xl border border-neutral-200 relative">
                  <div className="text-sm text-neutral-600 font-medium mb-2">Ethiopian</div>
                  {isConverting ? (
                    <div className="flex justify-center items-center h-16"><RefreshCw className="w-5 h-5 text-neutral-400 animate-spin" /></div>
                  ) : ethiopianDate ? (
                    <>
                      <div className="text-lg font-semibold text-neutral-900 mb-1">{ethiopianDate.fullDate}</div>
                      <div className="text-xs text-neutral-500 font-mono">{ethiopianDate.amharicDate}</div>
                    </>
                  ) : null}
                </div>
              </div>

              <div className="bg-neutral-100 rounded-xl p-6">
                <h4 className="font-semibold mb-3 flex items-center gap-2 text-neutral-700"><Zap size={18} />Cultural Significance</h4>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Ethiopia maintains one of the world's few unique calendar systems, reflecting its rich cultural heritage and historical continuity.
                </p>
              </div>
            </div>

            <div className="bg-success-100 rounded-2xl p-6 text-black">
              <h4 className="font-semibold mb-3">Historical Context</h4>
              <p className="text-black text-sm leading-relaxed mb-4">
                The Ethiopian calendar is based on the ancient Alexandrian calendar and shares similarities with the Coptic calendar. It's a testament to Ethiopia's enduring cultural traditions and historical independence.
              </p>
              <div className="flex items-center justify-between text-xs text-black">
                <span>📜 Ancient origins</span>
                <span>🌍 Cultural preservation</span>
                <span>⏳ Living tradition</span>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }} className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
              {ethiopianFacts.map((fact, index) => {
                const Icon = fact.icon;
                return (
                  <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: index * 0.1 }} className="bg-white rounded-xl p-6 shadow-sm border border-neutral-200 hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-neutral-100 rounded-lg"><Icon className="w-5 h-5 text-neutral-600" /></div>
                      <div>
                        <h4 className="font-semibold text-neutral-900 mb-2">{fact.title}</h4>
                        <p className="text-neutral-600 text-sm leading-relaxed">{fact.description}</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.6 }} className="text-center mt-12">
              <div className="inline-flex items-center gap-3 bg-white border border-neutral-200 rounded-xl px-6 py-3 shadow-sm">
                <span className="text-neutral-600 text-sm">💡 <strong>Did you know:</strong> Ethiopia follows its own calendar system, making it unique among modern nations.</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;
