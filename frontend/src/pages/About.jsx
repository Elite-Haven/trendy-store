import HeroSlider from '../components/HeroSlider';

function About() {
  const heroSlides = [
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600" alt="About" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">🏪 About Us</h1>
          <p className="text-sm sm:text-base text-white/90">Learn our story</p>
        </div>
      </div>
    </div>,
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600" alt="Furniture" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">🎯 Our Mission</h1>
          <p className="text-sm sm:text-base text-white/90">Quality furniture for every home</p>
        </div>
      </div>
    </div>,
    <div className="relative h-40 sm:h-56 md:h-64 lg:h-72 w-full">
      <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600" alt="Team" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">👥 Our Team</h1>
          <p className="text-sm sm:text-base text-white/90">Dedicated professionals</p>
        </div>
      </div>
    </div>,
  ];

  const teamMembers = [
    {
      name: "Ahmed Khan",
      role: "Founder & CEO",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400",
      bio: "Visionary leader with 15+ years in furniture design and retail"
    },
    {
      name: "Sarah Ahmed",
      role: "Head of Design",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
      bio: "Award-winning designer specializing in modern furniture aesthetics"
    },
    {
      name: "Mohammed Ali",
      role: "Operations Manager",
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400",
      bio: "Expert in supply chain management and quality assurance"
    },
    {
      name: "Fatima Noor",
      role: "Customer Experience Director",
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400",
      bio: "Dedicated to ensuring exceptional customer satisfaction"
    }
  ];

  return (
    <div className="min-h-screen animate-fadeIn">
      {/* Hero Slider */}
      <HeroSlider 
        slides={heroSlides}
        settings={{ autoplay: true, delay: 5000, showArrows: true, showDots: true }}
      />

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        {/* Welcome Section */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
          <div className="animate-slideRight">
            <h2 className="text-3xl md:text-4xl font-bold mb-6 gradient-text">Welcome to Furniture Shop</h2>
            <p className="text-gray-600 mb-4 text-lg leading-relaxed">
              We are dedicated to providing high-quality furniture for every room in your home. 
              Our collection features modern, classic, and contemporary designs that blend 
              functionality with elegance.
            </p>
            <p className="text-gray-600 text-lg leading-relaxed">
              With years of experience in the furniture industry, we understand that your home 
              is your sanctuary. That's why we carefully curate our selection to ensure every 
              piece meets our high standards of quality and design.
            </p>
          </div>
          <div className="animate-slideLeft">
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600"
                alt="Furniture"
                className="rounded-2xl border border-gray-100"
              />
              <div className="absolute -bottom-6 -left-6 bg-[#8B5A2B] text-white p-6 rounded-2xl border border-gray-100">
                <p className="text-3xl font-bold">10+</p>
                <p className="text-sm">Years of Excellence</p>
              </div>
            </div>
          </div>
        </section>

        {/* Mission Section */}
        <section className="bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] rounded-3xl p-12 text-white mb-20 animate-zoomIn">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Our Mission</h2>
            <p className="text-xl text-white/90 leading-relaxed">
              Our mission is to transform houses into homes by providing premium furniture 
              that combines comfort, durability, and style. We strive to make quality furniture 
              accessible to everyone while maintaining exceptional customer service.
            </p>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-3 gradient-text animate-slideUp">Why Choose Us</h2>
            <p className="text-gray-600 animate-slideUp" style={{animationDelay: '0.1s'}}>
              What makes us different from the rest
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: '🏆', title: 'Quality Guaranteed', desc: 'Every piece comes with our quality guarantee. We source only the finest materials.', delay: 0 },
              { icon: '🚚', title: 'Fast Delivery', desc: 'Quick and reliable shipping to your door. Most items delivered within 3-5 days.', delay: 0.1 },
              { icon: '💬', title: '24/7 Support', desc: 'Always here to help you with any questions. Our team is available round the clock.', delay: 0.2 },
            ].map((item, index) => (
              <div 
                key={index}
                className="bg-white p-8 rounded-2xl border border-gray-100 card-hover text-center animate-slideUp"
                style={{animationDelay: `${item.delay}s`}}
              >
                <div className="text-5xl mb-4 animate-float" style={{animationDelay: `${item.delay + 0.5}s`}}>{item.icon}</div>
                <h3 className="font-bold text-xl mb-3">{item.title}</h3>
                <p className="text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

         {/* Stats */}
         <section className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
           {[
             { number: '10K+', label: 'Happy Customers', delay: 0 },
             { number: '500+', label: 'Products', delay: 0.1 },
             { number: '50+', label: 'Brands', delay: 0.2 },
             { number: '24/7', label: 'Support', delay: 0.3 },
           ].map((stat, index) => (
             <div 
               key={index}
               className="bg-white p-6 rounded-2xl border border-gray-100 text-center card-hover animate-slideUp"
               style={{animationDelay: `${stat.delay}s`}}
             >
               <p className="text-4xl md:text-5xl font-bold gradient-text mb-2">{stat.number}</p>
               <p className="text-gray-600">{stat.label}</p>
             </div>
           ))}
         </section>

         {/* Our Team */}
         <section className="mb-20">
           <div className="text-center mb-12">
             <h2 className="text-3xl md:text-4xl font-bold mb-3 gradient-text animate-slideUp">Meet Our Team</h2>
             <p className="text-gray-600 animate-slideUp" style={{animationDelay: '0.1s'}}>
               The passionate people behind our success
             </p>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
             {teamMembers.map((member, index) => (
               <div 
                 key={index}
                 className="bg-white rounded-2xl border border-gray-100 overflow-hidden card-hover animate-slideUp"
                 style={{animationDelay: `${index * 0.1}s`}}
               >
                 <div className="relative">
                   <img
                     src={member.image}
                     alt={member.name}
                     className="w-full h-48 object-cover"
                   />
                   <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white px-4 py-2">
                     <h3 className="font-bold">{member.name}</h3>
                     <p className="text-sm">{member.role}</p>
                   </div>
                 </div>
                 <div className="p-6">
                   <p className="text-gray-600 text-sm mb-4">{member.bio}</p>
                   <div className="flex gap-3">
                     {[
                       { icon: '📘', name: 'Facebook' },
                       { icon: '📸', name: 'Instagram' },
                       { icon: '🐦', name: 'Twitter' },
                       { icon: '💼', name: 'LinkedIn' },
                     ].map((social) => (
                       <button
                         key={social.name}
                         className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-sm hover:bg-[#8B5A2B] transition-all"
                         title={social.name}
                       >
                         {social.icon}
                       </button>
                     ))}
                   </div>
                 </div>
               </div>
             ))}
           </div>
         </section>

         {/* Our Values */}
        <section>
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-3 gradient-text">Our Values</h2>
            <p className="text-gray-600">The principles that guide everything we do</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: '😊', title: 'Customer First', desc: 'Customer satisfaction is our top priority in everything we do.' },
              { icon: '🔨', title: 'Quality Craftsmanship', desc: 'Every piece is crafted with attention to detail and care.' },
              { icon: '🌱', title: 'Sustainability', desc: 'We offer sustainable and eco-friendly furniture options.' },
              { icon: '💎', title: 'Transparent Pricing', desc: 'No hidden fees. What you see is what you pay.' },
              { icon: '🚀', title: 'Innovation', desc: 'Continuously improving our products and services.' },
              { icon: '❤️', title: 'Passion', desc: 'We are passionate about furniture and interior design.' },
            ].map((value, index) => (
              <div 
                key={index}
                className="flex items-start gap-4 p-6 bg-white rounded-2xl border border-gray-100 card-hover animate-slideUp"
                style={{animationDelay: `${index * 0.1}s`}}
              >
                <div className="text-3xl">{value.icon}</div>
                <div>
                  <h3 className="font-bold text-lg mb-1">{value.title}</h3>
                  <p className="text-gray-600 text-sm">{value.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default About;
