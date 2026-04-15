import { Link } from 'react-router-dom';
import HeroSlider from '../components/HeroSlider';

function CookiePolicy() {
  const heroSlides = [
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img src="https://images.unsplash.com/photo-1558494879-429b89d3d1c1?w=1600" alt="Cookie" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">🍪 Cookie Policy</h1>
          <p className="text-sm sm:text-base text-white/90">How we use cookies</p>
        </div>
      </div>
    </div>,
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600" alt="Privacy" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">🔒 Privacy</h1>
          <p className="text-sm sm:text-base text-white/90">Your data matters to us</p>
        </div>
      </div>
    </div>,
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600" alt="Security" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">🛡️ Data Security</h1>
          <p className="text-sm sm:text-base text-white/90">Your information is safe</p>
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
          <span className="text-[#8B5A2B]">Cookie Policy</span>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 space-y-6">
          <section className="animate-slideUp">
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">What Are Cookies?</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              Cookies are small text files that are placed on your computer or mobile device when you visit a website. They are widely used to make websites work more efficiently and provide information to the site owners.
            </p>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.1s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">How We Use Cookies</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              We use cookies for various purposes including: remembering your preferences, analyzing site traffic, personalizing content and ads, and providing social media features.
            </p>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.2s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Types of Cookies We Use</h2>
            <div className="mt-4 space-y-3">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <span className="text-[#8B5A2B] font-medium">•</span>
                </div>
                <div className="ml-3">
                  <h3 className="font-semibold text-sm text-[#8B5A2B]">Essential Cookies</h3>
                  <p className="text-gray-600 text-sm">These cookies are necessary for the website to function properly. They enable core functionality such as security, network management, and accessibility.</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <span className="text-[#8B5A2B] font-medium">•</span>
                </div>
                <div className="ml-3">
                  <h3 className="font-semibold text-sm text-[#8B5A2B]">Analytics Cookies</h3>
                  <p className="text-gray-600 text-sm">These cookies help us understand how visitors interact with our website by collecting and reporting information anonymously.</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <span className="text-[#8B5A2B] font-medium">•</span>
                </div>
                <div className="ml-3">
                  <h3 className="font-semibold text-sm text-[#8B5A2B]">Marketing Cookies</h3>
                  <p className="text-gray-600 text-sm">These cookies track visitors across websites to display ads that are relevant and engaging for individual users.</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <span className="text-[#8B5A2B] font-medium">•</span>
                </div>
                <div className="ml-3">
                  <h3 className="font-semibold text-sm text-[#8B5A2B]">Preference Cookies</h3>
                  <p className="text-gray-600 text-sm">These cookies allow our website to remember information that changes the way the site behaves or looks, such as your preferred language or region.</p>
                </div>
              </div>
            </div>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.3s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Managing Cookies</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              You can control and manage cookies in various ways. Please keep in mind that removing or blocking cookies can impact your user experience and certain features may not function properly.
            </p>
            <div className="mt-4 p-4 bg-gray-50 rounded-xl">
              <h4 className="font-semibold mb-2 text-sm">To manage cookies:</h4>
              <ul className="text-gray-600 text-sm space-y-1">
                <li>• Most web browsers allow you to control cookies through their settings</li>
                <li>• You can block or delete cookies by changing your browser settings</li>
                <li>• Some browsers offer "private browsing" modes that limit cookie storage</li>
                <li>• You can opt-out of third-party advertising cookies through various online tools</li>
              </ul>
            </div>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.4s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Contact Us</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              If you have any questions about our Cookie Policy, please contact us at{' '}
              <span className="text-[#8B5A2B] font-medium">buyquickly6195@gmail.com</span> or call{' '}
              <span className="text-[#8B5A2B] font-medium">03072480451</span>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export default CookiePolicy;