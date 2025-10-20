"use client";

import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

const slides = [
  {
    id: 1,
    title: "🔥 تورنومنت دوز آنلاین",
    subtitle: "با دوستانت رقابت کن و قهرمان شو 👑",
    image:
      "/images/bn.jpg",
    button: "ورود به رقابت",
  },
  {
    id: 2,
    title: "⚡ King of Dots",
    subtitle: "بهترین‌ها در میدان نبرد دوز 🎮",
    image:
     "/images/bn2.jpg",
    button: "شرکت در مسابقه",
  },
  {
    id: 3,
    title: "🏆 لیگ حرفه‌ای Duz Arena",
    subtitle: "هر هفته جوایز نقدی و افتخارات ویژه 💰",
    image:
      "/images/bn3.jpg",
    button: "ثبت‌نام سریع",
  },
];

export default function HeroSlider() {
  return (
   <div className="relative w-full overflow-hidden rounded-2xl shadow-[0_0_50px_#ff7b0070]">
  <Swiper
    modules={[Autoplay, Pagination, EffectFade]}
    spaceBetween={0}
    slidesPerView={1}
    effect="fade"
    pagination={{
      clickable: true,
      bulletActiveClass: "swiper-pagination-bullet-active-orange",
    }}
    autoplay={{ delay: 4000, disableOnInteraction: false }}
    loop
    className="h-[30vh] sm:h-[40vh] md:h-[50vh] lg:h-[50vh]"
  >
    {slides.map((slide) => (
      <SwiperSlide key={slide.id}>
        <div
          className="relative w-full h-full flex flex-col items-center justify-center text-center px-4"
          style={{
            backgroundImage: `url(${slide.image})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-[#1a0b00d9] to-black/50 backdrop-blur-[1px]" />

          <div className="relative z-10 text-white max-w-[90%] md:max-w-2xl">
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-extrabold mb-3 md:mb-5 text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-yellow-500 drop-shadow-[0_0_20px_rgba(255,123,0,0.8)]">
              {slide.title}
            </h2>
            <p className="text-gray-300 text-sm sm:text-base md:text-lg mb-4 md:mb-6 leading-relaxed drop-shadow-[0_0_10px_rgba(0,0,0,0.5)]">
              {slide.subtitle}
            </p>
            <button className="bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-black font-bold px-5 py-2 sm:px-6 sm:py-3 rounded-xl shadow-[0_0_25px_rgba(255,123,0,0.8)] hover:shadow-[0_0_35px_rgba(255,123,0,1)] transition-all duration-300 text-sm sm:text-base">
              {slide.button}
            </button>
          </div>
        </div>
      </SwiperSlide>
    ))}
  </Swiper>

  <style jsx global>{`
    .swiper-pagination-bullet {
      background: #555;
      opacity: 0.7;
      transition: all 0.3s ease;
    }
    .swiper-pagination-bullet-active-orange {
      background: linear-gradient(90deg, #ff7b00, #ffaa00);
      box-shadow: 0 0 10px #ff7b00;
      opacity: 1;
      transform: scale(1.3);
    }
  `}</style>
</div>

  );
}
