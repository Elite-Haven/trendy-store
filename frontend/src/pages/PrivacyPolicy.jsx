import { Link } from 'react-router-dom';
import HeroSlider from '../components/HeroSlider';

function PrivacyPolicy() {
  const heroSlides = [
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img src="https://images.unsplash.com/photo-1554995207-c18c203602cb?w=1600" alt="Privacy" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">🔒 Privacy Policy</h1>
          <p className="text-sm sm:text-base text-white/90">Your data is safe with us</p>
        </div>
      </div>
    </div>,
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600" alt="Security" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">🛡️ Data Protection</h1>
          <p className="text-sm sm:text-base text-white/90">How we protect your information</p>
        </div>
      </div>
    </div>,
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600" alt="Trust" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">✅ Your Trust</h1>
          <p className="text-sm sm:text-base text-white/90">Our top priority</p>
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
          <span className="text-[#8B5A2B]">Privacy Policy</span>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 space-y-6">
          <section className="animate-slideUp">
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Information We Collect</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              We collect information that you provide directly to us, including but not limited to your name, email address, phone number, and shipping address when you create an account or place an order.
            </p>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.1s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">How We Use Your Information</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              We use the information we collect to process your orders, communicate with you about your purchases, and provide you with customer support. We may also use your information to improve our services and send you promotional materials.
            </p>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.2s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Information Sharing</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              We do not sell, trade, or otherwise transfer your personal information to outside parties. We may share information with trusted third parties who assist us in operating our website, conducting our business, or servicing you.
            </p>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.3s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Data Security</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              We implement appropriate data collection, storage and processing practices and security measures to protect against unauthorized access, alteration, disclosure or destruction of your personal information.
            </p>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.4s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Cookies</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              We use cookies to enhance your browsing experience, analyze site traffic, and personalize content. You can choose to disable cookies through your browser settings.
            </p>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.5s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Contact Us</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              If you have any questions about this Privacy Policy, please contact us at{' '}
              <span className="text-[#8B5A2B] font-medium">buyquickly6195@gmail.com</span> or call{' '}
              <span className="text-[#8B5A2B] font-medium">03072480451</span>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export default PrivacyPolicy;
