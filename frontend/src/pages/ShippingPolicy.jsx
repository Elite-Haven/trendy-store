import { Link } from 'react-router-dom';
import HeroSlider from '../components/HeroSlider';

function ShippingPolicy() {
  const heroSlides = [
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=1600" alt="Shipping" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">🚚 Shipping Policy</h1>
          <p className="text-sm sm:text-base text-white/90">Fast & reliable delivery</p>
        </div>
      </div>
    </div>,
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600" alt="Delivery" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">📦 Delivery Options</h1>
          <p className="text-sm sm:text-base text-white/90">Choose what works for you</p>
        </div>
      </div>
    </div>,
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600" alt="Free Shipping" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">🎉 Free Shipping</h1>
          <p className="text-sm sm:text-base text-white/90">On orders over $500</p>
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
          <span className="text-[#8B5A2B]">Shipping Policy</span>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 space-y-6">
          <section className="animate-slideUp">
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Shipping Methods</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              We offer standard and express shipping options. Standard shipping takes 3-7 business days, while express shipping delivers within 1-3 business days.
            </p>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.1s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Shipping Rates</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              Shipping costs are calculated based on order value, weight, and destination. Free standard shipping is available on orders over $500.
            </p>
            <div className="mt-4 p-4 bg-gray-50 rounded-xl">
              <h4 className="font-semibold mb-2 text-sm">Standard Rates:</h4>
              <ul className="text-gray-600 text-sm space-y-1">
                <li>• Orders under $100: $15 flat rate</li>
                <li>• Orders $100-$499: $25 flat rate</li>
                <li>• Orders $500 and above: Free shipping</li>
              </ul>
            </div>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.2s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Processing Time</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              All orders are processed within 1-2 business days. You'll receive a confirmation email with tracking information once your order ships.
            </p>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.3s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Delivery Information</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              We deliver to most locations within the country. For large furniture items, we offer white-glove delivery service which includes room placement and basic assembly.
            </p>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.4s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Tracking Your Order</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              You can track your order using the tracking number provided in your shipping confirmation email. Tracking updates are available 24 hours after shipment.
            </p>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.5s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Contact Us</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              If you have any questions about our Shipping Policy, please contact us at{' '}
              <span className="text-[#8B5A2B] font-medium">buyquickly6195@gmail.com</span> or call{' '}
              <span className="text-[#8B5A2B] font-medium">03072480451</span>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export default ShippingPolicy;