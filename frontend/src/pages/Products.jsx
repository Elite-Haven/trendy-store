import { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { productService, categoryService, bannerService } from '../services/api';
import { useCartStore } from '../stores/cartStore';
import Price from '../components/Price';
import HeroSlider from '../components/HeroSlider';
import { getStorageUrl } from '../services/config';

const CATEGORIES_CACHE_KEY = 'categories_cache';
const CACHE_DURATION = 10 * 60 * 1000;

function getCachedCategories() {
  try {
    const cached = localStorage.getItem(CATEGORIES_CACHE_KEY);
    if (cached) {
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp < CACHE_DURATION) {
        return data;
      }
    }
  } catch { /* ignore cache errors */ }
  return null;
}

function setCachedCategories(data) {
  try {
    localStorage.setItem(CATEGORIES_CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
  } catch { /* ignore cache errors */ }
}

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('newest');
  const [isGridView, setIsGridView] = useState(true);
  const [showQuickView, setShowQuickView] = useState(null);
  const scrollRef = useRef(null);
  const categoryScrollRef = useRef(null);
  const { addItem } = useCartStore();

  const search = searchParams.get('search');
  const page = parseInt(searchParams.get('page')) || 1;
  const categoryId = searchParams.get('category');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const params = { page, limit: 20 };
        if (search) params.search = search;
        if (categoryId) params.category_id = categoryId;

        const [productsRes, bannersRes] = await Promise.all([
          productService.getAll(params),
          bannerService.getBanners(),
        ]);
        
        let prods = productsRes.data;
        if (prods && prods.data) prods = prods.data;
        setProducts(Array.isArray(prods) ? prods : []);
        
        let bans = bannersRes.data;
        if (bans && bans.banners) bans = bans.banners;
        setBanners(Array.isArray(bans) ? bans.filter(b => b.is_active) : []);

        const cachedCats = getCachedCategories();
        if (cachedCats) {
          setCategories(cachedCats);
        } else {
          const categoriesRes = await categoryService.getAll();
          let cats = categoriesRes.data;
          if (cats && cats.categories) cats = cats.categories;
          const categoriesData = Array.isArray(cats) ? cats : [];
          setCategories(categoriesData);
          setCachedCategories(categoriesData);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [search, page, categoryId]);

  const getProductsByCategory = () => {
    const grouped = {};
    categories.forEach(cat => {
      grouped[cat.id] = {
        category: cat,
        products: products.filter(p => {
          const pCatId = p.category?.id || p.category_id;
          return pCatId === cat.id;
        })
      };
    });
    return grouped;
  };

  const productsByCategory = getProductsByCategory();

  const sortedProducts = [...products].sort((a, b) => {
    switch (sortBy) {
      case 'price-low': return a.price - b.price;
      case 'price-high': return b.price - a.price;
      case 'name': return a.name.localeCompare(b.name);
      default: return b.id - a.id;
    }
  });

  const handleAddToCart = async (e, productId) => {
    e.preventDefault();
    e.stopPropagation();
    await addItem(productId, 1);
    const btn = e.target;
    btn.textContent = '✓ Added!';
    btn.classList.add('bg-green-500');
    setTimeout(() => {
      btn.textContent = 'Add to Cart';
      btn.classList.remove('bg-green-500');
    }, 1500);
  };

  const handleBuyNow = async (e, productId) => {
    e.preventDefault();
    e.stopPropagation();
    await addItem(productId, 1);
    window.location.href = '/checkout';
  };

  const handleCategoryClick = (catId) => {
    if (catId) {
      setSearchParams({ category: catId });
    } else {
      setSearchParams({});
    }
  };

  const selectedCategory = categories.find(c => c.id === parseInt(categoryId));

  const scrollCategories = (direction) => {
    if (categoryScrollRef.current) {
      const scrollAmount = 250;
      categoryScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const ProductCard = ({ product, index }) => (
    <div 
      className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-gray-100 hover:border-[#8B5A2B]/30 relative"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <Link to={`/products/${product.slug}`}>
        <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
          <div className="aspect-square relative overflow-hidden">
            {Array.isArray(product.images) && product.images.length > 0 && product.images[0] ? (
              <img 
                src={product.images[0].startsWith('http') ? product.images[0] : getStorageUrl(product.images[0])}
                loading="lazy" 
                alt={product.name} 
                className="w-full h-full object-cover group-hover:scale-125 transition-transform duration-700" 
                onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
              />
            ) : null}
            <div className="w-full h-full flex items-center justify-center text-6xl hidden bg-gradient-to-br from-gray-100 to-gray-200">
              🛋️
            </div>
            
            {/* Sale Badge */}
            {product.is_on_sale && product.discount_percentage > 0 && (
              <div className="absolute top-3 left-3 bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-1.5 text-xs font-bold rounded-full shadow-lg animate-pulse">
                {product.discount_percentage}% OFF
              </div>
            )}
            
            {/* New Badge */}
            {product.is_new_arrival && (
              <div className="absolute top-3 right-3 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] text-white px-3 py-1 text-xs font-bold rounded-full shadow-lg">
                NEW
              </div>
            )}

            {/* Quick Actions Overlay */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
              <button 
                onClick={(e) => { e.preventDefault(); setShowQuickView(product.id); }}
                className="w-12 h-12 rounded-full bg-white/90 hover:bg-white text-[#8B5A2B] flex items-center justify-center transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 shadow-lg"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </button>
              <button 
                onClick={(e) => { e.preventDefault(); handleBuyNow(e, product.id); }}
                className="w-12 h-12 rounded-full bg-[#8B5A2B] hover:bg-[#6B4423] text-white flex items-center justify-center transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 shadow-lg"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </Link>
      
      <div className="p-4">
        <p className="text-xs text-[#8B5A2B] font-medium mb-1">{product.category?.name || 'Uncategorized'}</p>
        <Link to={`/products/${product.slug}`}>
          <h3 className="font-bold text-gray-800 line-clamp-2 hover:text-[#8B5A2B] mb-3 text-sm md:text-base leading-tight transition-colors">
            {product.name}
          </h3>
        </Link>
        
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center">
            {[1, 2, 3, 4, 5].map((star) => (
              <span key={star} className={`text-sm ${star <= (product.rating || 4) ? 'text-yellow-400' : 'text-gray-200'}`}>★</span>
            ))}
          </div>
          <span className="text-xs text-gray-400">({product.reviews_count || 0})</span>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {product.is_on_sale && product.sale_price ? (
              <>
                <span className="text-xl font-bold text-[#8B5A2B]">${product.sale_price}</span>
                <span className="text-sm text-gray-400 line-through">${product.price}</span>
              </>
            ) : (
              <span className="text-xl font-bold text-[#8B5A2B]">${product.price}</span>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={(e) => handleAddToCart(e, product.id)}
            className="flex-1 bg-[#8B5A2B] text-white py-3 rounded-xl font-semibold hover:bg-[#6B4423] transition-all text-sm flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add to Cart
          </button>
          <button 
            onClick={(e) => handleBuyNow(e, product.id)}
            className="px-4 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 transition-all text-sm flex items-center justify-center"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-gray-200 rounded-full"></div>
          <div className="absolute top-0 left-0 w-20 h-20 border-4 border-[#8B5A2B] rounded-full border-t-transparent animate-spin"></div>
        </div>
        <div className="mt-6 text-xl text-gray-500 font-medium">Loading amazing products...</div>
      </div>
    );
  }

  const heroSlides = banners.length > 0 ? banners.map((banner) => (
    <div key={banner.id} className="relative w-full h-48 sm:h-56 md:h-72 lg:h-80 xl:h-96">
      {banner.image && <img src={banner.image} alt={banner.title} className="absolute inset-0 w-full h-full object-cover" />}
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent flex items-center">
        <div className="text-white p-8 md:p-12 max-w-xl">
          <span className="inline-block px-4 py-1.5 bg-[#8B5A2B] rounded-full text-sm font-medium mb-4">Featured</span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 leading-tight">{banner.title}</h2>
          <p className="text-lg text-white/80 mb-6">{banner.subtitle}</p>
          <button className="px-8 py-3 bg-white text-[#8B5A2B] rounded-full font-semibold hover:bg-[#8B5A2B] hover:text-white transition-all duration-300">
            Shop Now
          </button>
        </div>
      </div>
    </div>
  )) : [
    <div key="1" className="relative w-full h-48 sm:h-56 md:h-72 lg:h-80 xl:h-96">
      <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600" alt="Shop" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent flex items-center">
        <div className="text-white p-8 md:p-12 max-w-xl">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 leading-tight">Discover Beautiful Furniture</h2>
          <p className="text-lg text-white/80 mb-6">Transform your home with our curated collection</p>
          <button className="px-8 py-3 bg-white text-[#8B5A2B] rounded-full font-semibold hover:bg-[#8B5A2B] hover:text-white transition-all duration-300">
            Explore Now
          </button>
        </div>
      </div>
    </div>
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
      <HeroSlider 
        slides={heroSlides}
        settings={{ autoplay: true, delay: 5000, showArrows: true, showDots: true }}
      />

      {/* Categories Section */}
      <div className="bg-white shadow-lg relative z-10 -mt-8 mx-4 rounded-2xl">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <span className="text-2xl">🏷️</span> Shop by Category
            </h2>
            <div className="flex gap-2">
              <button 
                onClick={() => scrollCategories('left')} 
                className="w-10 h-10 rounded-full bg-gray-100 hover:bg-[#8B5A2B] hover:text-white transition-all flex items-center justify-center shadow-md"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button 
                onClick={() => scrollCategories('right')} 
                className="w-10 h-10 rounded-full bg-gray-100 hover:bg-[#8B5A2B] hover:text-white transition-all flex items-center justify-center shadow-md"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
          <div ref={categoryScrollRef} className="flex gap-4 md:gap-6 overflow-x-auto pb-4 scrollbar-hide snap-x scroll-smooth">
            <button
              onClick={() => handleCategoryClick(null)}
              className={`flex-shrink-0 snap-center group ${!categoryId ? 'ring-4 ring-[#8B5A2B] ring-offset-4' : ''}`}
            >
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-gradient-to-br from-[#8B5A2B] to-[#6B4423] flex items-center justify-center text-white shadow-xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                <span className="text-3xl md:text-4xl">✨</span>
              </div>
              <p className={`text-center mt-3 text-sm font-bold ${!categoryId ? 'text-[#8B5A2B]' : 'text-gray-600 group-hover:text-[#8B5A2B]'}`}>All</p>
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategoryClick(cat.id)}
                className={`flex-shrink-0 snap-center group ${parseInt(categoryId) === cat.id ? 'ring-4 ring-[#8B5A2B] ring-offset-4' : ''}`}
              >
                <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl overflow-hidden shadow-xl border-4 border-white group-hover:border-[#8B5A2B] group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                  {cat.image ? (
                    <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-125 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#F5E6D3] to-[#E8D5C0] flex items-center justify-center text-3xl md:text-4xl">🛋️</div>
                  )}
                </div>
                <p className={`text-center mt-3 text-sm font-bold truncate max-w-24 ${parseInt(categoryId) === cat.id ? 'text-[#8B5A2B]' : 'text-gray-600 group-hover:text-[#8B5A2B]'}`}>{cat.name}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search & Filter Bar */}
        <div className="bg-white rounded-2xl shadow-lg p-4 mb-8">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="flex-1 w-full relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search for products..."
                defaultValue={search || ''}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setSearchParams({ search: e.target.value });
                  }
                }}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border-0 rounded-xl text-gray-800 focus:ring-2 focus:ring-[#8B5A2B] focus:bg-white transition-all"
              />
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-3 bg-gray-50 border-0 rounded-xl text-gray-600 focus:ring-2 focus:ring-[#8B5A2B] cursor-pointer"
              >
                <option value="newest">🆕 Newest First</option>
                <option value="price-low">💰 Price: Low to High</option>
                <option value="price-high">💵 Price: High to Low</option>
                <option value="name">📝 Name A-Z</option>
              </select>
              <div className="flex bg-gray-50 rounded-xl p-1">
                <button
                  onClick={() => setIsGridView(true)}
                  className={`p-2 rounded-lg transition-all ${isGridView ? 'bg-[#8B5A2B] text-white' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </button>
                <button
                  onClick={() => setIsGridView(false)}
                  className={`p-2 rounded-lg transition-all ${!isGridView ? 'bg-[#8B5A2B] text-white' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Section Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800">
                {selectedCategory ? selectedCategory.name : 'All Products'}
              </h1>
              <p className="text-gray-500 mt-2 flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                {sortedProducts.length} amazing products found
              </p>
            </div>
            {selectedCategory && (
              <button 
                onClick={() => setSearchParams({})}
                className="text-[#8B5A2B] hover:text-[#6B4423] font-medium flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Clear Filter
              </button>
            )}
          </div>
        </div>

        {/* Products Grid */}
        {sortedProducts.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-lg p-16 text-center">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
              <span className="text-5xl">🔍</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">No products found</h3>
            <p className="text-gray-500 mb-6">Try adjusting your search or browse different categories</p>
            <button 
              onClick={() => setSearchParams({})}
              className="px-8 py-3 bg-[#8B5A2B] text-white rounded-full font-semibold hover:bg-[#6B4423] transition-all"
            >
              View All Products
            </button>
          </div>
        ) : (
          <div className={`grid gap-6 mb-12 ${isGridView ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5' : 'grid-cols-1 md:grid-cols-2'}`}>
            {sortedProducts.map((product, index) => (
              <div key={product.id} className="animate-fadeIn" style={{ animationDelay: `${index * 0.05}s` }}>
                <ProductCard product={product} index={index} />
              </div>
            ))}
          </div>
        )}

        {/* Category Sections */}
        {!categoryId && Object.values(productsByCategory).filter(g => g.products.length > 0).slice(0, 3).map((group) => (
          <div key={group.category.id} className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-lg">
                  {group.category.image ? (
                    <img src={group.category.image} alt={group.category.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#F5E6D3] to-[#E8D5C0] flex items-center justify-center text-2xl">🛋️</div>
                  )}
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-bold text-gray-800">{group.category.name}</h2>
                  <p className="text-gray-500 text-sm">{group.products.length} products</p>
                </div>
              </div>
              <Link 
                to={`/products?category=${group.category.id}`} 
                className="px-6 py-2.5 bg-[#8B5A2B] text-white rounded-full font-medium hover:bg-[#6B4423] transition-all flex items-center gap-2"
              >
                View All
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {group.products.slice(0, 4).map((product, index) => (
                <div key={product.id} className="animate-fadeIn" style={{ animationDelay: `${index * 0.05}s` }}>
                  <ProductCard product={product} index={index} />
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Pagination */}
        {products.length > 0 && (
          <div className="mt-12 flex justify-center">
            <div className="flex items-center gap-2 bg-white rounded-2xl shadow-lg p-2">
              {page > 1 && (
                <button
                  onClick={() => setSearchParams({ ...Object.fromEntries(searchParams), page: page - 1 })}
                  className="px-4 py-2 rounded-xl hover:bg-gray-100 transition-all flex items-center gap-2 text-gray-600"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Prev
                </button>
              )}
              <div className="flex items-center gap-1">
                {[...Array(Math.min(5, Math.ceil(products.length / 12)))].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setSearchParams({ ...Object.fromEntries(searchParams), page: i + 1 })}
                    className={`w-10 h-10 rounded-xl font-semibold transition-all ${page === i + 1 ? 'bg-[#8B5A2B] text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              {products.length >= 12 && (
                <button
                  onClick={() => setSearchParams({ ...Object.fromEntries(searchParams), page: page + 1 })}
                  className="px-4 py-2 rounded-xl hover:bg-gray-100 transition-all flex items-center gap-2 text-gray-600"
                >
                  Next
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Products;