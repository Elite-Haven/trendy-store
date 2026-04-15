import { useState, useEffect, useRef } from 'react';

const Slider = ({ slides, options = {} }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const timeoutRef = useRef(null);
  const sliderRef = useRef(null);

  const {
    autoplay = true,
    delay = 5000,
    showArrows = true,
    showDots = true,
    infinite = true
  } = options;

  useEffect(() => {
    if (autoplay && slides.length > 1) {
      timeoutRef.current = setTimeout(() => {
        setCurrentIndex(prev => {
          if (infinite) {
            return (prev + 1) % slides.length;
          } else {
            return prev + 1 < slides.length ? prev + 1 : prev;
          }
        });
      }, delay);
    }
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [autoplay, slides.length, delay, infinite, currentIndex]);

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  const nextSlide = () => {
    setCurrentIndex(prev => {
      if (infinite) {
        return (prev + 1) % slides.length;
      } else {
        return prev + 1 < slides.length ? prev + 1 : prev;
      }
    });
  };

  const prevSlide = () => {
    setCurrentIndex(prev => {
      if (infinite) {
        return (prev - 1 + slides.length) % slides.length;
      } else {
        return prev - 1 >= 0 ? prev - 1 : prev;
      }
    });
  };

  return (
    <div className="relative overflow-hidden">
      <div 
        ref={sliderRef}
        className="flex transition-transform duration-700 ease-in-out" 
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {slides.map((slide, index) => (
          <div 
            key={index} 
            className="flex-shrink-0 w-full animate-fadeIn"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            {slide}
          </div>
        ))}
      </div>
      
      {showArrows && slides.length > 1 && (
        <>
          <button 
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all hover:scale-110 z-10 animate-float"
          >
            ❮
          </button>
          <button 
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all hover:scale-110 z-10 animate-float"
          >
            ❯
          </button>
        </>
      )}
      
      {showDots && slides.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 animate-slideUp">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-2 w-2 rounded-full transition-all duration-300 ${
                currentIndex === index ? 'bg-white w-6' : 'bg-white/50'
              } hover:bg-white/70 animate-pulse`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Slider;