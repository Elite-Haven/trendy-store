import { Link } from 'react-router-dom';
import HeroSlider from '../components/HeroSlider';

function TermsConditions() {
  const slides = [
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img
        src="https://images.unsplash.com/photo-1450101499163-c8848e49e67e?w=1600"
        alt="Terms & Conditions"
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white px-4">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-2">Terms & Conditions</h1>
          <p className="text-sm sm:text-base text-white/80">Please read our terms carefully</p>
        </div>
      </div>
    </div>,
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img
        src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600"
        alt="Furniture"
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white px-4">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-2">Shop with Confidence</h1>
          <p className="text-sm sm:text-base text-white/80">Trusted by thousands of customers</p>
        </div>
      </div>
    </div>,
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img
        src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600"
        alt="Quality Furniture"
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white px-4">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-2">Premium Quality</h1>
          <p className="text-sm sm:text-base text-white/80">Furniture built to last</p>
        </div>
      </div>
    </div>,
  ];

  return (
    <div className="min-h-screen bg-gray-50 animate-fadeIn">
      {/* Hero Slider */}
      <HeroSlider 
        slides={slides} 
        settings={{ autoplay: true, delay: 5000, showArrows: true, showDots: true }}
      />

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 md:py-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link to="/" className="hover:text-[#8B5A2B]">Home</Link>
          <span>/</span>
          <span className="text-[#8B5A2B]">Terms & Conditions</span>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 space-y-6">
          <section>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Acceptance of Terms</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              By accessing and using this website, you accept and agree to be bound by the terms and provision of this agreement.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Product Information</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              We strive to provide accurate product descriptions and pricing. However, we reserve the right to correct any errors, inaccuracies, or omissions and to change information at any time without prior notice.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Ordering & Payment</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              All orders are subject to availability. Payment must be received before orders are processed. We accept major credit cards and other payment methods as listed on our website.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Shipping & Delivery</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              Delivery times vary based on location and product availability. We provide free shipping on orders over $500. Please ensure your delivery address is accurate and accessible.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Returns & Refunds</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              We offer a 30-day return policy for most items. Products must be in original condition and packaging. Refunds are processed within 5-7 business days after inspection.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Privacy Policy</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              We are committed to protecting your privacy. Your personal information is collected and used only for order processing and communication. We never share your data with third parties.
            </p>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Contact Us</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              If you have any questions about these Terms & Conditions, please contact us at support@furnitureshop.com or call us at 03072480451.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export default TermsConditions;