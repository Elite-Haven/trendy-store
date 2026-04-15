import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { productService } from '../services/api';
import { useCartStore } from '../stores/cartStore';
import { getStorageUrl } from '../services/config';
import Price from '../components/Price';

function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCartStore();
  
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);
  const [activeTab, setActiveTab] = useState('description');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await productService.getBySlug(slug);
        setProduct(response.data);
        
        const allProducts = await productService.getAll({ category_id: response.data.category_id });
        setRelatedProducts(allProducts.data.data?.filter(p => p.id !== response.data.id).slice(0, 8) || []);
      } catch (error) {
        console.error('Error fetching product:', error);
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug, navigate]);

  const handleAddToCart = async (prod = null, qty = null) => {
    setAdding(true);
    const productToAdd = prod || product;
    const success = await addItem(productToAdd.id, qty || quantity);
    setAdding(false);
    
    if (success) {
      alert('Product added to cart!');
    } else {
      alert('Failed to add to cart');
    }
  };

  const handleBuyNow = async (prod = null) => {
    await handleAddToCart(prod || product);
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <div className="spinner mb-4"></div>
        <div className="text-xl text-gray-500 animate-pulse">Loading product...</div>
      </div>
    );
  }

  if (!product) {
    return null;
  }

   const images = Array.isArray(product.images) && product.images.length > 0 ? product.images : [];

  return (
    <div className="min-h-screen bg-gray-50 animate-fadeIn">
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link to="/" className="hover:text-[#8B5A2B]">Home</Link>
            <span>/</span>
            <Link to="/products" className="hover:text-[#8B5A2B]">Products</Link>
            <span>/</span>
            <span className="text-[#8B5A2B] font-medium">{product.name}</span>
          </div>
        </div>
      </div>

      {/* Main Product Section */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
          {/* Image Gallery - Mobile: small, PC: large */}
          <div className="animate-slideRight">
           {/* Main Image */}
           <div className="bg-white rounded-2xl overflow-hidden mb-4">
             {images.length > 0 ? (
               <div className="relative">
                 <img
                   src={images[currentImage].startsWith('http') ? images[currentImage] : getStorageUrl(images[currentImage])}
                   alt={product.name}
                   className="w-full h-64 sm:h-80 md:h-96 lg:h-[500px] object-cover"
                   loading="lazy"
                   onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                 />
                 {product.is_on_sale && (
                   <span className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                     {product.discount_percentage}% OFF
                   </span>
                 )}
                 {images.length > 1 && (
                   <>
                     <button 
                       onClick={() => setCurrentImage((prev) => (prev - 1 + images.length) % images.length)}
                       className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 bg-white/80 rounded-full flex items-center justify-center hover:bg-white transition"
                     >
                       ❮
                     </button>
                     <button 
                       onClick={() => setCurrentImage((prev) => (prev + 1) % images.length)}
                       className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 bg-white/80 rounded-full flex items-center justify-center hover:bg-white transition"
                     >
                       ❯
                     </button>
                   </>
                 )}
               </div>
             ) : (
               <div className="w-full h-64 sm:h-80 md:h-96 lg:h-[500px] bg-gray-100 flex items-center justify-center">
                 <span className="text-6xl">🪑</span>
               </div>
             )}
           </div>

             {/* Thumbnails */}
             {images.length > 1 && (
               <div className="flex gap-2 md:gap-3 overflow-x-auto pb-2">
                 {images.map((img, index) => (
                   <button
                     key={index}
                     onClick={() => setCurrentImage(index)}
                     className={`flex-shrink-0 w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden border-2 transition-all ${
                       currentImage === index ? 'border-[#8B5A2B]' : 'border-transparent hover:border-gray-300'
                     }`}
                   >
                     <img src={img.startsWith('http') ? img : getStorageUrl(img)} alt={`${product.name} ${index + 1}`} className="w-full h-full object-cover" loading="lazy" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                     <div className="w-full h-full flex items-center justify-center text-4xl hidden">🪑</div>
                   </button>
                 ))}
               </div>
             )}
          </div>

          {/* Product Info */}
          <div className="animate-slideLeft">
            <span className="text-sm text-[#8B5A2B] font-medium bg-[#8B5A2B]/10 px-3 py-1 rounded-full">
              {product.category?.name}
            </span>
            
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold mt-3 mb-4">{product.name}</h1>
            
            {/* Rating */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex text-yellow-400">
                {'★★★★★'.split('').map((star, i) => (
                  <span key={i} className="text-lg">{star}</span>
                ))}
              </div>
              <span className="text-gray-500 text-sm">(128 reviews)</span>
            </div>

            {/* Price */}
            {product.is_on_sale && product.sale_price ? (
              <div className="mb-4">
                <Price amount={product.sale_price} originalPrice={product.price} className="text-3xl md:text-4xl" />
              </div>
            ) : (
              <Price amount={product.price} className="text-3xl md:text-4xl mb-4" />
            )}

            {/* Stock */}
            <div className="mb-4">
              <span className={`px-3 py-1 rounded-full text-sm ${
                product.stock_quantity > 10 ? 'bg-green-100 text-green-800' : 
                product.stock_quantity > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
              }`}>
                {product.stock_quantity > 10 ? `✓ In Stock (${product.stock_quantity})` : 
                 product.stock_quantity > 0 ? `⚠️ Only ${product.stock_quantity} left!` : '✗ Out of Stock'}
              </span>
            </div>

            {/* Short Description */}
            <p className="text-gray-600 mb-6 line-clamp-3">{product.description}</p>

            {/* Quantity Selector */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Quantity</label>
              <div className="flex items-center gap-4">
                <div className="flex items-center border-2 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-2 md:px-5 md:py-3 hover:bg-gray-100 text-xl font-bold transition"
                  >
                    −
                  </button>
                  <span className="px-4 py-2 md:px-6 md:py-3 font-semibold text-lg">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                    className="px-4 py-2 md:px-5 md:py-3 hover:bg-gray-100 text-xl font-bold transition"
                  >
                    +
                  </button>
                </div>
                <span className="text-gray-500 text-sm">
                  {product.stock_quantity} available
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 mb-6">
              <button
                onClick={() => handleAddToCart()}
                disabled={product.stock_quantity === 0 || adding}
                className="flex-1 bg-[#8B5A2B] text-white py-2 px-4 rounded-lg font-semibold text-sm md:text-base hover:bg-[#6B4423] transition-all duration-300 disabled:opacity-50"
              >
                {adding ? 'Adding...' : '🛒 Add to Cart'}
              </button>
              <button
                onClick={() => handleBuyNow()}
                disabled={product.stock_quantity === 0 || adding}
                className="flex-1 bg-gray-900 text-white py-2 px-4 rounded-lg font-semibold text-sm md:text-base hover:bg-gray-800 transition-all duration-300 disabled:opacity-50"
              >
                ⚡ Buy Now
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {[
                { icon: '🚚', text: 'Free Shipping' },
                { icon: '🔄', text: '30 Day Returns' },
                { icon: '🛡️', text: '2 Year Warranty' },
                { icon: '🔒', text: 'Secure Payment' },
              ].map((feature, index) => (
                <div key={index} className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                  <span>{feature.icon}</span>
                  <span>{feature.text}</span>
                </div>
              ))}
            </div>

            {/* Product Meta */}
            <div className="border-t pt-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">SKU:</span>
                  <span className="ml-2 font-medium">{product.sku}</span>
                </div>
                <div>
                  <span className="text-gray-500">Category:</span>
                  <Link to={`/products?category=${product.category_id}`} className="ml-2 font-medium text-[#8B5A2B] hover:underline">
                    {product.category?.name}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Section */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <div className="bg-white rounded-2xl p-6 md:p-8">
          {/* Tab Headers */}
          <div className="flex gap-4 md:gap-8 border-b mb-6 overflow-x-auto">
            {[
              { id: 'description', label: 'Description' },
              { id: 'specifications', label: 'Specifications' },
              { id: 'reviews', label: 'Reviews' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 px-2 text-sm md:text-base font-semibold whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'text-[#8B5A2B] border-b-2 border-[#8B5A2B]'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'description' && (
            <div className="animate-fadeIn">
              <h3 className="text-xl font-bold mb-4">Product Description</h3>
              <p className="text-gray-600 leading-relaxed">{product.description}</p>
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">Key Features:</h4>
                  <ul className="space-y-2 text-gray-600">
                    <li className="flex items-center gap-2">
                      <span className="text-green-500">✓</span> Premium quality materials
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-green-500">✓</span> Modern design
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-green-500">✓</span> Durable construction
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-green-500">✓</span> Easy to maintain
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-3">What's Included:</h4>
                  <ul className="space-y-2 text-gray-600">
                    <li className="flex items-center gap-2">
                      <span className="text-[#8B5A2B]">•</span> {product.name}
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-[#8B5A2B]">•</span> Assembly instructions
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-[#8B5A2B]">•</span> Warranty card
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-[#8B5A2B]">•</span> Care guide
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'specifications' && (
            <div className="animate-fadeIn">
              <h3 className="text-xl font-bold mb-4">Specifications</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { label: 'SKU', value: product.sku },
                  { label: 'Category', value: product.category?.name },
                  { label: 'Price', value: `$${product.price}` },
                  { label: 'Stock', value: `${product.stock_quantity} units` },
                  { label: 'Status', value: product.is_active ? 'Active' : 'Inactive' },
                  { label: 'On Sale', value: product.is_on_sale ? 'Yes' : 'No' },
                ].map((spec, index) => (
                  <div key={index} className="flex justify-between py-3 border-b">
                    <span className="text-gray-500">{spec.label}</span>
                    <span className="font-medium">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="animate-fadeIn">
              <h3 className="text-xl font-bold mb-4">Customer Reviews</h3>
              <div className="space-y-6">
                {[
                  { name: 'John D.', rating: 5, text: 'Excellent quality! Exactly as described. Fast shipping too!', date: '2 days ago' },
                  { name: 'Sarah M.', rating: 5, text: 'Beautiful piece of furniture. Very sturdy and well-made.', date: '1 week ago' },
                  { name: 'Mike R.', rating: 4, text: 'Great value for money. Assembly was easy.', date: '2 weeks ago' },
                ].map((review, index) => (
                  <div key={index} className="border-b pb-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-[#8B5A2B] rounded-full flex items-center justify-center text-white font-bold">
                          {review.name[0]}
                        </div>
                        <div>
                          <p className="font-semibold">{review.name}</p>
                          <p className="text-sm text-gray-500">{review.date}</p>
                        </div>
                      </div>
                      <div className="text-yellow-400">
                        {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                      </div>
                    </div>
                    <p className="text-gray-600">{review.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products - More Cards */}
      {relatedProducts.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold gradient-text">Related Products</h2>
            <Link 
              to={`/products?category=${product.category_id}`}
              className="text-[#8B5A2B] font-medium hover:underline"
            >
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4 md:gap-6">
            {relatedProducts.map((related, index) => (
              <div 
                key={related.id} 
                className="bg-white rounded-2xl overflow-hidden card-hover animate-slideUp"
                style={{animationDelay: `${index * 0.1}s`}}
              >
                <Link to={`/products/${related.slug}`}>
                  <div className="h-40 md:h-48 bg-gray-100 overflow-hidden hover-zoom">
                    {related.images && related.images[0] ? (
                      <img src={related.images[0].startsWith('http') ? related.images[0] : getStorageUrl(related.images[0])} alt={related.name} className="w-full h-full object-cover" loading="lazy" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                    ) : null}
                    <div className="w-full h-full flex items-center justify-center text-4xl hidden">🪑</div>
                    {related.is_on_sale && (
                      <span className="absolute top-2 right-2 bg-red-500 text-white px-2 py-0.5 text-xs font-bold rounded">
                        SALE
                      </span>
                    )}
                  </div>
                </Link>
                <div className="p-3 md:p-4">
                  <Link to={`/products/${related.slug}`}>
                    <h3 className="font-semibold text-sm mb-1 truncate hover:text-[#8B5A2B]">{related.name}</h3>
                  </Link>
                  <p className="text-[#8B5A2B] font-bold mb-3">
                    {related.is_on_sale && related.sale_price ? `$${related.sale_price}` : `$${related.price}`}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAddToCart(related, 1)}
                      className="flex-1 bg-[#8B5A2B] text-white text-xs py-2 rounded-lg hover:bg-[#6B4423] transition-all hover:scale-105"
                    >
                      Add to Cart
                    </button>
                    <button
                      onClick={() => handleBuyNow(related)}
                      className="flex-1 bg-gray-900 text-white text-xs py-2 rounded-lg hover:bg-gray-800 transition-all hover:scale-105"
                    >
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* You Might Also Like */}
      <div className="bg-gray-100 py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center gradient-text">You Might Also Like</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
            {relatedProducts.slice(0, 4).map((related, index) => (
              <div 
                key={related.id} 
                className="bg-white rounded-2xl overflow-hidden card-hover animate-slideUp"
                style={{animationDelay: `${index * 0.1}s`}}
              >
                <Link to={`/products/${related.slug}`}>
                  <div className="h-36 md:h-44 bg-gray-100 overflow-hidden hover-zoom">
                    {related.images && related.images[0] ? (
                      <img src={related.images[0].startsWith('http') ? related.images[0] : getStorageUrl(related.images[0])} alt={related.name} className="w-full h-full object-cover" loading="lazy" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                    ) : null}
                    <div className="w-full h-full flex items-center justify-center text-3xl hidden">🪑</div>
                  </div>
                </Link>
                <div className="p-3">
                  <Link to={`/products/${related.slug}`}>
                    <h3 className="font-semibold text-sm mb-1 truncate">{related.name}</h3>
                  </Link>
                  <p className="text-[#8B5A2B] font-bold text-sm">${related.price}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Trust Badges */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {[
            { icon: '🚚', title: 'Free Shipping', desc: 'On orders over $500' },
            { icon: '🔄', title: 'Easy Returns', desc: '30 day return policy' },
            { icon: '🛡️', title: 'Secure Payment', desc: '100% protected' },
            { icon: '💬', title: '24/7 Support', desc: 'Always here to help' },
          ].map((badge, index) => (
            <div key={index} className="text-center p-4 md:p-6 bg-white rounded-2xl card-hover animate-slideUp">
              <div className="text-3xl md:text-4xl mb-2">{badge.icon}</div>
              <h3 className="font-semibold text-sm md:text-base">{badge.title}</h3>
              <p className="text-gray-500 text-xs md:text-sm">{badge.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
