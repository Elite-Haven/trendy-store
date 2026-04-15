import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productService, categoryService, bannerService } from '../services/api';
import { useCartStore } from '../stores/cartStore';
import { useSettingsStore } from '../stores/settingsStore';
import Price from '../components/Price';
import HeroSlider from '../components/HeroSlider';
import { getImageSrc, getStorageUrl } from '../services/config';

const CACHE_KEY = 'home_data_cache';
const CACHE_DURATION = 5 * 60 * 1000;

function getCachedData(key) {
  try {
    const cached = localStorage.getItem(key);
    if (cached) {
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp < CACHE_DURATION) {
        return data;
      }
    }
  } catch { /* ignore cache errors */ }
  return null;
}

function setCachedData(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify({ data, timestamp: Date.now() }));
  } catch { /* ignore cache errors */ }
}

function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [flashSaleProducts, setFlashSaleProducts] = useState([]);
  const [specialOffers, setSpecialOffers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCartStore();
  const { settings } = useSettingsStore();

  useEffect(() => {
    const fetchData = async () => {
      const cached = getCachedData(CACHE_KEY);
      if (cached) {
        setFeaturedProducts(cached.products || []);
        setNewArrivals(cached.newArrivals || []);
        setBestSellers(cached.bestSellers || []);
        setFlashSaleProducts(cached.flashSaleProducts || []);
        setSpecialOffers(cached.specialOffers || []);
        setCategories(cached.categories || []);
        setBanners(cached.banners || []);
        setLoading(false);
        return;
      }

      try {
        const [productsRes, categoriesRes, bannersRes] = await Promise.all([
          productService.getFeatured(),
          categoryService.getAll(),
          bannerService.getBanners(),
        ]);
        
        let prods = productsRes.data;
        if (prods && prods.data) prods = prods.data;
        const products = Array.isArray(prods) ? prods : [];
        
        let cats = categoriesRes.data;
        if (cats && cats.categories) cats = cats.categories;
        const categoriesData = Array.isArray(cats) ? cats : [];

        let bans = bannersRes.data;
        if (bans && bans.banners) bans = bans.banners;
        const bannersData = Array.isArray(bans) ? bans.filter(b => b.is_active) : [];

        setFeaturedProducts(products);
        setNewArrivals(products.slice(0, 8));
        setBestSellers(products.filter(p => p.is_featured).slice(0, 8));
        setFlashSaleProducts(products.filter(p => p.is_on_sale).slice(0, 8));
        setSpecialOffers(products.filter(p => p.is_on_sale && p.discount_percentage > 20).slice(0, 8));
        setCategories(categoriesData);
        setBanners(bannersData);
        
        setCachedData(CACHE_KEY, { 
          products, 
          newArrivals: products.slice(0, 8),
          bestSellers: products.filter(p => p.is_featured).slice(0, 8),
          flashSaleProducts: products.filter(p => p.is_on_sale).slice(0, 8),
          specialOffers: products.filter(p => p.is_on_sale && p.discount_percentage > 20).slice(0, 8),
          categories: categoriesData, 
          banners: bannersData 
        });
      } catch (error) {
        console.error('Error fetching data:', error);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const shouldShow = (key) => settings[key] !== '0' && settings[key] !== false;

  const handleAddToCart = async (productId) => {
    await addItem(productId, 1);
    alert('Product added to cart!');
  };

  const handleBuyNow = async (productId) => {
    await addItem(productId, 1);
    window.location.href = '/checkout';
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
        <div className="spinner mb-4"></div>
        <div className="text-xl text-gray-500 animate-pulse">Loading amazing furniture...</div>
      </div>
    );
  }

  const heroSlides = banners.length > 0 ? banners.map((banner) => (
    <div key={banner.id} className="relative w-full h-48 sm:h-64 md:h-80 lg:h-96">
      {banner.image && <img src={getImageSrc(banner.image)} alt={banner.title} className="absolute inset-0 w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />}
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-8">
          <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-4">{banner.title}</h2>
          <p className="text-base sm:text-lg md:text-xl mb-6">{banner.subtitle}</p>
          {banner.link && (
            <Link to={banner.link} className="inline-block bg-white text-[#8B5A2B] px-6 sm:px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all">
              Shop Now →
            </Link>
          )}
        </div>
      </div>
    </div>
  )) : [
    <div key="1" className="relative w-full h-48 sm:h-64 md:h-80 lg:h-96">
      <img src={settings.hero_background_image || "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600"} alt="Furniture" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="text-center text-white p-8">
          <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-4">{settings.hero_title || 'Welcome to Furniture Shop'}</h2>
          <p className="text-base sm:text-lg md:text-xl mb-6">{settings.hero_subtitle || 'Discover premium furniture for your dream home'}</p>
          <Link to={settings.hero_button_link || '/products'} className="inline-block bg-white text-[#8B5A2B] px-6 sm:px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all">
            {settings.hero_button_text || 'Shop Now →'}
          </Link>
        </div>
      </div>
    </div>,
  ];

  const ProductCard = ({ product, index }) => (
    <div 
      key={product.id} 
      className="bg-white rounded-xl border border-gray-100 overflow-hidden card-hover animate-slideUp"
      style={{animationDelay: `${index * 0.05}s`}}
    >
      <Link to={`/products/${product.slug}`}>
        <div className="aspect-square bg-gray-200 relative overflow-hidden hover-zoom">
          {product.images && product.images[0] ? (
            <img src={product.images[0].startsWith('http') ? product.images[0] : getStorageUrl(product.images[0])} alt={product.name} loading="lazy" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
          ) : null}
          <div className="w-full h-full flex items-center justify-center text-gray-400 hidden">
            <span className="text-4xl">🪑</span>
          </div>
          {product.is_on_sale && product.discount_percentage > 0 && (
            <span className="absolute top-2 right-2 bg-red-500 text-white px-2 py-0.5 text-[10px] font-bold rounded-full">
              {product.discount_percentage}% OFF
            </span>
          )}
        </div>
      </Link>
      <div className="p-3">
        <p className="text-gray-500 text-[10px] md:text-xs mb-1">{product.category?.name}</p>
        <Link to={`/products/${product.slug}`}>
          <h3 className="font-semibold text-xs md:text-sm mb-2 line-clamp-2 hover:text-[#8B5A2B] transition-colors leading-tight">
            {product.name}
          </h3>
        </Link>
        <div className="mb-2">
          {product.is_on_sale && product.sale_price ? (
            <Price amount={product.sale_price} originalPrice={product.price} />
          ) : (
            <Price amount={product.price} />
          )}
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => handleAddToCart(product.id)} 
            className="flex-1 bg-[#8B5A2B] text-white text-xs py-2 rounded-lg hover:bg-[#6B4423] transition-all font-medium"
          >
            Add to Cart
          </button>
          <button 
            onClick={() => handleBuyNow(product.id)} 
            className="flex-1 bg-gray-900 text-white text-xs py-2 rounded-lg hover:bg-gray-800 transition-all font-medium"
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Slider */}
      <HeroSlider 
        slides={heroSlides} 
        settings={{
          autoplay: settings.slider_autoplay !== '0',
          delay: (parseInt(settings.slider_delay) || 5) * 1000,
          showArrows: settings.slider_show_arrows !== '0',
          showDots: settings.slider_show_dots !== '0',
        }}
      />

      {/* Categories Section */}
      {shouldShow('show_categories') && categories.length > 0 && (
        <div className="py-12 px-4 bg-white">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 text-gray-800">Shop by Category</h2>
            <div className="flex flex-wrap justify-center gap-6 md:gap-8">
              {categories.map((category) => (
                <Link key={category.id} to={`/products?category=${category.id}`} className="group">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-24 h-24 md:w-28 md:h-28 rounded-full overflow-hidden shadow-lg border-4 border-white group-hover:border-[#8B5A2B] transition-all duration-300 group-hover:scale-110">
                      {category.image ? (
                        <img src={category.image} alt={category.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl bg-gradient-to-br from-[#F5E6D3] to-[#E8D5C0]">🪑</div>
                      )}
                    </div>
                    <span className="text-sm md:text-base font-semibold text-gray-700 group-hover:text-[#8B5A2B] transition-colors">{category.name}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Featured Products */}
      {shouldShow('show_featured_products') && featuredProducts.length > 0 && (
        <div className="py-12 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-2xl md:text-3xl font-bold mb-2 text-gray-800">{settings.featured_title || 'Featured Products'}</h2>
              <p className="text-gray-500">{settings.featured_subtitle || 'Handpicked favorites for you'}</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
              {featuredProducts.slice(0, 10).map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
            <div className="text-center mt-10">
              <Link to="/products" className="inline-flex items-center gap-2 bg-[#8B5A2B] text-white px-8 py-3 rounded-lg text-base font-semibold hover:bg-[#6B4423] transition-all duration-300">
                View All Products →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* New Arrivals */}
      {shouldShow('show_new_arrivals') && newArrivals.length > 0 && (
        <div className="py-12 px-4 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-2xl md:text-3xl font-bold mb-2 text-gray-800">{settings.new_arrivals_title || '🆕 New Arrivals'}</h2>
              <p className="text-gray-500">{settings.new_arrivals_subtitle || 'Check out our latest additions'}</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {newArrivals.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Flash Sale */}
      {shouldShow('show_flash_sale') && flashSaleProducts.length > 0 && (
        <div className="py-12 px-4 bg-gradient-to-r from-red-50 to-orange-50">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-2xl md:text-3xl font-bold mb-2 text-red-600">⚡ Flash Sale</h2>
              <p className="text-gray-500">Limited time offers - Up to {Math.max(...flashSaleProducts.map(p => p.discount_percentage || 0))}% off!</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {flashSaleProducts.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Best Sellers */}
      {shouldShow('show_best_sellers') && bestSellers.length > 0 && (
        <div className="py-12 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-2xl md:text-3xl font-bold mb-2 text-gray-800">🏆 Best Sellers</h2>
              <p className="text-gray-500">Our most popular products</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {bestSellers.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Special Offers */}
      {shouldShow('show_special_offers') && specialOffers.length > 0 && (
        <div className="py-12 px-4 bg-yellow-50">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-2xl md:text-3xl font-bold mb-2 text-gray-800">⭐ Special Offers</h2>
              <p className="text-gray-500">Exclusive deals for you</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {specialOffers.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Banner Section */}
      {shouldShow('show_banner_section') && (
        <div className="py-8 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] rounded-2xl overflow-hidden">
              <div className="relative h-48 md:h-64">
                <img 
                  src={settings.cta_banner_image || "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200"} 
                  alt="Sale" 
                  className="absolute inset-0 w-full h-full object-cover opacity-30"
                />
                <div className="relative z-10 flex flex-col items-center justify-center h-full text-center text-white p-6">
                  <h2 className="text-2xl md:text-4xl font-bold mb-3">{settings.cta_title || 'Transform Your Home Today'}</h2>
                  <p className="text-lg mb-6 opacity-90">{settings.cta_subtitle || 'Get up to 30% off on selected items'}</p>
                  <Link to={settings.cta_button_link || '/products'} className="bg-white text-[#8B5A2B] px-8 py-3 rounded-lg text-base font-semibold hover:bg-gray-100 transition">
                    {settings.cta_button_text || 'Shop Now →'}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Promo Banners */}
      {shouldShow('show_promo_banners') && (
        <div className="py-8 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
                <h3 className="text-xl font-bold mb-2">Free Shipping</h3>
                <p className="text-blue-100">On orders over $500</p>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
                <h3 className="text-xl font-bold mb-2">Easy Returns</h3>
                <p className="text-green-100">30-day return policy</p>
              </div>
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
                <h3 className="text-xl font-bold mb-2">Secure Payment</h3>
                <p className="text-purple-100">100% secure checkout</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Why Choose Us */}
      {shouldShow('show_why_choose_us') && (
        <div className="py-12 px-4 bg-white">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-10 text-gray-800">Why Choose Us</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center p-4">
                <div className="w-16 h-16 mx-auto mb-4 bg-[#8B5A2B]/10 rounded-full flex items-center justify-center text-3xl">🚚</div>
                <h3 className="font-semibold text-gray-800 mb-2">Free Shipping</h3>
                <p className="text-sm text-gray-500">On orders over $500</p>
              </div>
              <div className="text-center p-4">
                <div className="w-16 h-16 mx-auto mb-4 bg-[#8B5A2B]/10 rounded-full flex items-center justify-center text-3xl">🛡️</div>
                <h3 className="font-semibold text-gray-800 mb-2">Quality Guaranteed</h3>
                <p className="text-sm text-gray-500">All products tested</p>
              </div>
              <div className="text-center p-4">
                <div className="w-16 h-16 mx-auto mb-4 bg-[#8B5A2B]/10 rounded-full flex items-center justify-center text-3xl">🔄</div>
                <h3 className="font-semibold text-gray-800 mb-2">Easy Returns</h3>
                <p className="text-sm text-gray-500">30-day return policy</p>
              </div>
              <div className="text-center p-4">
                <div className="w-16 h-16 mx-auto mb-4 bg-[#8B5A2B]/10 rounded-full flex items-center justify-center text-3xl">💬</div>
                <h3 className="font-semibold text-gray-800 mb-2">24/7 Support</h3>
                <p className="text-sm text-gray-500">Always here to help</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Newsletter */}
      {shouldShow('show_newsletter') && (
        <div className="py-12 px-4 bg-gray-100">
          <div className="max-w-xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-3 text-gray-800">{settings.newsletter_title || 'Subscribe to Our Newsletter'}</h2>
            <p className="text-gray-500 mb-6">{settings.newsletter_subtitle || 'Get the latest updates on new products and upcoming sales'}</p>
            <form className="flex flex-col sm:flex-row gap-3" onSubmit={(e) => e.preventDefault()}>
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="flex-1 px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-[#8B5A2B]"
              />
              <button className="bg-[#8B5A2B] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#6B4423] transition-all">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Testimonials */}
      {shouldShow('show_testimonials') && (
        <div className="py-12 px-4 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-2xl md:text-3xl font-bold mb-2 text-gray-800">💬 What Our Customers Say</h2>
              <p className="text-gray-500">Don't just take our word for it</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { name: 'John D.', text: 'Amazing quality furniture! Fast delivery and excellent customer service.', rating: 5 },
                { name: 'Sarah M.', text: 'Beautiful designs and great prices. Highly recommended!', rating: 5 },
                { name: 'Mike R.', text: 'The best furniture shopping experience. Will definitely buy again.', rating: 5 },
              ].map((testimonial, idx) => (
                <div key={idx} className="bg-gray-50 p-6 rounded-xl">
                  <div className="flex text-yellow-400 mb-3">{'★'.repeat(testimonial.rating)}</div>
                  <p className="text-gray-600 mb-4">"{testimonial.text}"</p>
                  <p className="font-semibold">{testimonial.name}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Brands */}
      {shouldShow('show_brands') && (
        <div className="py-12 px-4 bg-gray-50">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-2xl md:text-3xl font-bold mb-2 text-gray-800">🏢 Our Partners</h2>
              <p className="text-gray-500">Trusted brands we work with</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {['IKEA', 'Ashley', 'Wayfair', 'West Elm', 'CB2', 'Pottery Barn'].map((brand, idx) => (
                <div key={idx} className="bg-white p-4 rounded-xl flex items-center justify-center shadow-sm">
                  <span className="text-gray-400 font-semibold">{brand}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Amenities */}
      {shouldShow('show_amenities') && (
        <div className="py-12 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-2xl md:text-3xl font-bold mb-2 text-gray-800">✨ Why Shop With Us</h2>
              <p className="text-gray-500">Premium benefits for our customers</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { icon: '🚚', title: 'Free Delivery', desc: 'On orders $500+' },
                { icon: '🛡️', title: '2 Year Warranty', desc: 'On all furniture' },
                { icon: '🔒', title: 'Secure Checkout', desc: '100% Protected' },
                { icon: '↩️', title: 'Easy Returns', desc: '30-day policy' },
                { icon: '🎁', title: 'Gift Cards', desc: 'Perfect gift' },
                { icon: '⭐', title: 'Rewards', desc: 'Earn points' },
                { icon: '📦', title: 'White Glove', desc: 'Setup service' },
                { icon: '💬', title: 'Live Chat', desc: '24/7 support' },
              ].map((amenity, idx) => (
                <div key={idx} className="text-center p-4">
                  <div className="text-4xl mb-2">{amenity.icon}</div>
                  <h3 className="font-semibold text-gray-800">{amenity.title}</h3>
                  <p className="text-sm text-gray-500">{amenity.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
