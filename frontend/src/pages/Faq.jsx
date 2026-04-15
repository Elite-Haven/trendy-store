import { Link } from 'react-router-dom';
import HeroSlider from '../components/HeroSlider';

function Faq() {
  const heroSlides = [
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img src="https://images.unsplash.com/photo-1554995207-c18c203602cb?w=1600" alt="FAQ" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">❓ FAQ</h1>
          <p className="text-sm sm:text-base text-white/90">Common questions answered</p>
        </div>
      </div>
    </div>,
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600" alt="Help" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">💡 Need Help?</h1>
          <p className="text-sm sm:text-base text-white/90">We're here to assist you</p>
        </div>
      </div>
    </div>,
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600" alt="Support" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">📞 Contact Support</h1>
          <p className="text-sm sm:text-base text-white/90">We're always ready to help</p>
        </div>
      </div>
    </div>,
  ];

  return (
    <div className="min-h-screen bg-gray-50 animate-fadeIn">
      {/* Hero Slider */}
      <HeroSlider 
        slides={heroSlides}
        settings={{ autoplay: true, delay: 5000, showArrows: true, showDots: true }}
      />

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 md:py-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link to="/" className="hover:text-[#8B5A2B]">Home</Link>
          <span>/</span>
          <span className="text-[#8B5A2B]">FAQ</span>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 space-y-6">
          <section className="animate-slideUp">
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Ordering & Payments</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              How do I place an order? Simply browse our products, add items to your cart, and proceed to checkout. 
              You can pay using credit/debit cards, bank transfer, or cash on delivery.
            </p>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.1s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Shipping & Delivery</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              We offer free shipping on orders over $500. Standard delivery takes 3-7 business days depending on your location.
            </p>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.2s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Returns & Exchanges</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              We accept returns within 30 days of delivery for unused items in original packaging. 
              Exchanges are subject to availability.
            </p>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.3s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Warranty & Guarantees</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              All furniture comes with a 1-year manufacturing warranty. 
              We guarantee quality and craftsmanship on all our products.
            </p>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.4s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Contact Us</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              If you have any other questions, please contact us at{' '}
              <span className="text-[#8B5A2B] font-medium">buyquickly6195@gmail.com</span> or call{' '}
              <span className="text-[#8B5A2B] font-medium">03072480451</span>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Faq;