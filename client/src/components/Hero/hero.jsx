import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const slides = [
  {
    name: "Snake Plant",
    category: "Nature's Favourite",
    description: "Perfect for modern homes",
    image:
      "https://images.unsplash.com/photo-1593482892290-f54927ae2b69?auto=format&fit=crop&w=1000&q=90",
  },
  {
    name: "Monstera Plant",
    category: "Trending Indoor Plant",
    description: "Bring tropical beauty home",
    image:
      "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=1000&q=90",
  },
  {
    name: "Peace Lily",
    category: "Elegant Green Collection",
    description: "A beautiful touch of nature",
    image:
      "https://images.unsplash.com/photo-1593691509543-c55fb32e5cee?auto=format&fit=crop&w=1000&q=90",
  },
  {
    name: "Aloe Vera",
    category: "Easy Care Favourite",
    description: "Simple, fresh and beautiful",
    image:
      "https://images.unsplash.com/photo-1509423350716-97f2360af3e4?auto=format&fit=crop&w=1000&q=90",
  },
];

function Hero() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);

  const plant = slides[current];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrent((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const findPlant = () => {
    document
      .getElementById("plant-finder")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative isolate min-h-[520px] overflow-hidden bg-[#123524] text-[#F5F7F0] lg:min-h-[570px]">
      {/* ROOM BACKGROUND */}
      <div
        className="absolute inset-0 -z-30 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=2200&q=90')",
        }}
      />

      {/* GREEN OVERLAY - ORIGINAL COLORS */}
      <div className="absolute inset-0 -z-20 bg-[#123524]/75" />

      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#123524] via-[#123524]/95 to-[#123524]/45" />

      {/* RIGHT SIDE LIGHT */}
      <div className="absolute -right-20 top-10 -z-10 h-96 w-96 rounded-full bg-[#3F7D4A]/30 blur-[100px]" />

      {/* CONTENT */}
      <div className="mx-auto grid min-h-[520px] max-w-[1450px] items-center gap-5 px-6 py-10 sm:px-10 lg:min-h-[570px] lg:grid-cols-[1.05fr_0.95fr] lg:px-12">
        {/* LEFT SIDE */}
        <div className="relative z-20 max-w-[650px]">
          <p className="mb-7 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[4px] text-[#A8C3A0]">
            <span className="h-px w-8 bg-[#A8C3A0]" />
            DISCOVER YOUR GREEN WORLD
          </p>

          <h1 className="font-serif text-5xl font-bold leading-[1.05] sm:text-6xl lg:text-[76px]">
            Make Your
            <br />
            <span className="font-normal italic text-[#A8C3A0]">
              Space Natural.
            </span>
          </h1>

          <p className="mt-7 max-w-lg text-sm leading-7 text-white/80 sm:text-base">
            Add a refreshing natural touch to your favourite corner. Discover
            beautiful plants for your home.
          </p>

          {/* BUTTONS */}
          <div className="mt-8 flex flex-wrap gap-4">
            <button
              onClick={() => navigate("/plants")}
              className="rounded-lg bg-[#3F7D4A] px-7 py-3.5 text-sm font-bold shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-[#4D8E58]"
            >
              Explore Plants <span className="ml-2">↗</span>
            </button>

            <button
              onClick={findPlant}
              className="rounded-lg border border-[#A8C3A0]/70 bg-white/5 px-7 py-3.5 text-sm font-semibold transition hover:bg-white/10"
            >
              Find My Plant
            </button>
          </div>

          {/* SLIDER */}
          <div className="mt-9 flex items-center gap-3">
            <button
              onClick={prevSlide}
              aria-label="Previous slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-xl transition hover:bg-white/15"
            >
              ←
            </button>

            <div className="flex items-center gap-2">
              {slides.map((item, index) => (
                <button
                  key={item.name}
                  onClick={() => setCurrent(index)}
                  aria-label={`Show ${item.name}`}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    current === index ? "w-10 bg-[#A8C3A0]" : "w-3 bg-white/40"
                  }`}
                />
              ))}
            </div>

            <button
              onClick={nextSlide}
              aria-label="Next slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-xl transition hover:bg-white/15"
            >
              →
            </button>

            <span className="ml-1 text-xs tracking-widest text-white/70">
              0{current + 1} / 0{slides.length}
            </span>
          </div>

          {/* FEATURES */}
          <div className="mt-9 flex flex-wrap gap-6 text-xs text-white/75 sm:text-sm">
            <span>✳ Easy Plant Care</span>
            <span>✳ Beautiful Green Spaces</span>
          </div>
        </div>

        {/* RIGHT SIDE PLANT SHOWCASE */}
        <div className="relative mx-auto h-[440px] w-full max-w-[570px] sm:h-[490px] lg:h-[530px]">
          {/* OUTER 3D CIRCLE */}
          <div className="absolute right-4 top-5 h-[320px] w-[320px] rounded-full border border-[#A8C3A0]/30 shadow-[0_0_60px_rgba(168,195,160,0.15)] sm:right-10 sm:h-[410px] sm:w-[410px]" />

          {/* SOFT GLOW */}
          <div className="absolute right-8 top-10 h-[300px] w-[300px] rounded-full bg-[#3F7D4A]/20 blur-[70px] sm:right-14 sm:h-[380px] sm:w-[380px]" />

          {/* ROUND PLANT IMAGE */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative h-[300px] w-[300px] overflow-hidden rounded-full border-[8px] border-[#A8C3A0]/20 shadow-[0_25px_70px_rgba(0,0,0,0.55)] transition duration-700 hover:scale-105 sm:h-[380px] sm:w-[380px] lg:h-[410px] lg:w-[410px]">
              <img
                key={plant.image}
                src={plant.image}
                alt={plant.name}
                onError={(e) => {
                  e.currentTarget.src =
                    "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1000&q=90";
                }}
                className="h-full w-full rounded-full object-cover object-center transition-transform duration-700 hover:scale-110"
              />

              {/* IMAGE LIGHT OVERLAY */}
              <div className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-[#123524]/20 via-transparent to-white/10" />
            </div>
          </div>

          {/* PRODUCT CARD */}
          <div className="absolute right-0 top-[25%] z-20 w-[205px] rounded-2xl border border-white/20 bg-[#123524]/90 p-4 shadow-2xl backdrop-blur-xl sm:right-1 sm:w-[225px]">
            <p className="text-[11px] text-[#A8C3A0]">{plant.category}</p>

            <h2 className="mt-2 text-lg font-bold text-white">{plant.name}</h2>

            <p className="mt-1 text-xs text-white/70">{plant.description}</p>

            <button
              onClick={() => navigate("/plants")}
              className="mt-4 flex w-full items-center justify-between rounded-lg bg-[#3F7D4A] px-3 py-3 text-xs font-bold transition hover:bg-[#4D8E58]"
            >
              Explore Plant <span className="text-lg">→</span>
            </button>
          </div>

          {/* CUSTOMER REVIEW CARD */}
          <div className="absolute bottom-5 left-0 z-20 w-[220px] rounded-2xl border border-white/20 bg-[#123524]/90 p-4 shadow-2xl backdrop-blur-xl sm:bottom-7 sm:w-[245px]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#A8C3A0] text-lg">
                🌱
              </div>

              <div>
                <p className="text-xs font-bold text-white">
                  PlantNest Customer
                </p>

                <p className="text-xs text-[#A8C3A0]">★★★★★</p>
              </div>
            </div>

            <p className="mt-3 text-xs leading-5 text-white/80">
              Green vibes, better mood! Bring nature into your home.
            </p>
          </div>

          {/* HAPPINESS BADGE */}
          <div className="absolute bottom-0 right-0 z-30 rounded-full bg-[#F5F7F0] px-5 py-3 shadow-xl">
            <p className="text-xs font-semibold text-[#123524]">
              🌱 Plant your happiness
            </p>
          </div> 
        </div>
      </div>
    </section>
  );
}

export default Hero;
