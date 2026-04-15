import { Link } from 'react-router-dom';
import HeroSlider from '../components/HeroSlider';

function ReturnsPolicy() {
  const heroSlides = [
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600" alt="Returns" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">↩️ Returns Policy</h1>
          <p className="text-sm sm:text-base text-white/90">Easy & hassle-free returns</p>
        </div>
      </div>
    </div>,
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600" alt="Refund" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">💰 Refund Process</h1>
          <p className="text-sm sm:text-base text-white/90">Quick & easy refunds</p>
        </div>
      </div>
    </div>,
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600" alt="Support" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">📞 Need Help?</h1>
          <p className="text-sm sm:text-base text-white/90">Contact our support team</p>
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
          <span className="text-[#8B5A2B]">Returns & Refunds</span>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 space-y-6">
          <section className="animate-slideUp">
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Eligibility for Returns</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              We offer a 30-day return policy for most items. To be eligible for a return, your item must be unused and in the same condition that you received it. It must also be in the original packaging.
            </p>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.1s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Non-Returnable Items</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              Certain items are not eligible for return, including:
            </p>
            <ul className="list-disc list-inside text-gray-600 mt-2 space-y-1 text-sm md:text-base">
              <li>Custom-made or personalized furniture</li>
              <li>Items that have been assembled or installed</li>
              <li>Items damaged due to misuse or improper care</li>
              <li>Sale or clearance items</li>
            </ul>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.2s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Return Process</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              Once we receive your returned item, we will inspect it and notify you of the approval or rejection of your return. If approved, your refund will be processed within 5-7 business days.
            </p>
            <div className="mt-4 p-4 bg-gray-50 rounded-xl">
              <h4 className="font-semibold mb-2 text-sm">Refund Timeline:</h4>
              <ul className="text-gray-600 text-sm space-y-1">
                <li>• Inspection: 1-2 business days</li>
                <li>• Processing: 3-5 business days</li>
                <li>• Bank transfer: 5-10 business days</li>
              </ul>
            </div>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.3s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Shipping Costs</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              You will be responsible for paying for your own shipping costs for returning your item. Shipping costs are non-refundable. If you receive a refund, the cost of return shipping will be deducted from your refund.
            </p>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.4s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Exchange</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              We only replace items if they are defective or damaged. If you need to exchange it for the same item, send us an email at buyquickly6195@gmail.com.
            </p>
          </section>

          <section className="animate-slideUp" style={{animationDelay: '0.5s'}}>
            <h2 className="text-xl md:text-2xl font-semibold mb-4 text-[#8B5A2B]">Contact Us</h2>
            <p className="text-gray-600 leading-relaxed text-sm md:text-base">
              If you have any questions about our Returns & Refunds Policy, please contact us at{' '}
              <span className="text-[#8B5A2B] font-medium">buyquickly6195@gmail.com</span> or call{' '}
              <span className="text-[#8B5A2B] font-medium">03072480451</span>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export default ReturnsPolicy;