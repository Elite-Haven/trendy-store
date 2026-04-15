import { useState, useEffect, useRef } from 'react';
import { adminService, categoryService } from '../../services/api';
import { APP_URL } from '../../services/config';

const getProductImageUrl = (imagePath) => {
  if (!imagePath) return '/placeholder.png';
  if (typeof imagePath === 'object') imagePath = imagePath[0];
  if (!imagePath) return '/placeholder.png';
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
  if (imagePath.startsWith('/storage/')) return `${APP_URL}${imagePath}`;
  if (imagePath.startsWith('storage/')) return `${APP_URL}/${imagePath}`;
  if (imagePath.startsWith('products/')) return `${APP_URL}/storage/${imagePath}`;
  if (imagePath.includes('/')) return `${APP_URL}/storage/${imagePath}`;
  return `${APP_URL}/storage/products/${imagePath}`;
};

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showVariantsModal, setShowVariantsModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingVariant, setEditingVariant] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const fileInputRef = useRef(null);
  const [variantForm, setVariantForm] = useState({
    sku: '',
    size: '',
    color: '',
    price: '',
    stock_quantity: '',
    is_active: true,
  });
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    price: '',
    cost_price: '',
    sale_price: '',
    discount_percentage: '',
    stock_quantity: '',
    min_stock_alert: '10',
    sku: '',
    size: '',
    color: '',
    category_id: '',
    is_active: true,
    is_featured: false,
    is_on_sale: false,
    is_best_seller: false,
    is_new_arrival: false,
    is_special_offer: false,
    images: [],
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await adminService.getProducts();
      let prods = response.data;
      if (prods && prods.products) prods = prods.products;
      setProducts(Array.isArray(prods) ? prods : []);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await categoryService.getAllFlat();
      let cats = response.data;
      if (cats && cats.categories) cats = cats.categories;
      setCategories(Array.isArray(cats) ? cats : []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchVariants = async (productId) => {
    try {
      const response = await adminService.getVariants(productId);
      setVariants(response.data);
    } catch (error) {
      console.error('Error fetching variants:', error);
    }
  };

  const handleOpenVariants = (product) => {
    setSelectedProduct(product);
    fetchVariants(product.id);
    setShowVariantsModal(true);
  };

  const generateSlug = async (name) => {
    let slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    try {
      const response = await adminService.getProducts();
      const products = response.data.products || [];
      let counter = 1;
      while (products.some(p => p.slug === slug)) {
        slug = slug + '-' + counter;
        counter++;
      }
    } catch (_e) { /* slug generation failed */ }
    return slug;
  };

  const handleNameChange = (e) => {
    const name = e.target.value;
    setFormData({ 
      ...formData, 
      name, 
      sku: formData.sku || `SKU-${Date.now()}`
    });
  };
  
  const handleBlur = async () => {
    if (formData.name && !formData.slug) {
      const newSlug = await generateSlug(formData.name);
      setFormData(prev => ({ ...prev, slug: newSlug }));
    }
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);
    const uploadedUrls = [...formData.images];

    for (const file of files) {
      const formDataUpload = new FormData();
      formDataUpload.append('image', file);

      try {
        const response = await adminService.uploadImage(formDataUpload);
        uploadedUrls.push(response.data.url);
      } catch (_error) {
        const dataUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (event) => resolve(event.target.result);
          reader.readAsDataURL(file);
        });
        uploadedUrls.push(dataUrl);
      }
    }

    setFormData({ ...formData, images: uploadedUrls });
    setUploading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        name: formData.name,
        slug: formData.slug,
        description: formData.description,
        price: parseFloat(formData.price),
        cost_price: formData.cost_price ? parseFloat(formData.cost_price) : 0,
        sale_price: formData.sale_price ? parseFloat(formData.sale_price) : null,
        discount_percentage: formData.discount_percentage ? parseFloat(formData.discount_percentage) : 0,
        stock_quantity: parseInt(formData.stock_quantity),
        min_stock_alert: parseInt(formData.min_stock_alert),
        category_id: formData.category_id ? parseInt(formData.category_id) : null,
        sku: formData.sku,
        is_active: formData.is_active,
        is_on_sale: formData.sale_price ? true : false,
        is_featured: formData.is_featured || false,
        is_best_seller: formData.is_best_seller || false,
        is_new_arrival: formData.is_new_arrival || false,
        is_special_offer: formData.is_special_offer || false,
        images: formData.images,
      };
      
      if (editingProduct) {
        await adminService.updateProduct(editingProduct.id, data);
      } else {
        await adminService.createProduct(data);
      }
      setShowModal(false);
      setEditingProduct(null);
      resetForm();
      fetchProducts();
    } catch (error) {
      console.error('Error saving product:', error);
      alert(error.response?.data?.message || error.response?.data?.error || 'Error saving product');
    }
  };

   const handleEdit = (product) => {
     setEditingProduct(product);
     const productType = product.product_type || 
       (product.is_best_seller ? 'best_seller' : 
        product.is_new_arrival ? 'new_arrival' : 
        product.is_special_offer ? 'special_offer' : 'regular');
     
     setFormData({
       name: product.name,
       slug: product.slug,
       description: product.description || '',
       price: product.price,
       cost_price: product.cost_price || '',
       sale_price: product.sale_price || '',
       discount_percentage: product.discount_percentage || '',
       stock_quantity: product.stock_quantity,
       min_stock_alert: product.min_stock_alert || '10',
       sku: product.sku,
       size: product.size || '',
       color: product.color || '',
       category_id: product.category_id || '',
       is_active: product.is_active,
       is_featured: product.is_featured || false,
       is_on_sale: product.is_on_sale || false,
       is_best_seller: productType === 'best_seller' || product.is_best_seller || false,
       is_new_arrival: productType === 'new_arrival' || product.is_new_arrival || false,
       is_special_offer: productType === 'special_offer' || product.is_special_offer || false,
       images: product.images || [],
     });
     setShowModal(true);
   };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        await adminService.deleteProduct(id);
        fetchProducts();
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting product');
      }
    }
  };

  const handleVariantSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...variantForm,
        price: variantForm.price ? parseFloat(variantForm.price) : 0,
        stock_quantity: parseInt(variantForm.stock_quantity),
      };
      
      if (editingVariant) {
        await adminService.updateVariant(editingVariant.id, data);
      } else {
        await adminService.createVariant(selectedProduct.id, data);
      }
      setEditingVariant(null);
      setVariantForm({
        sku: '',
        size: '',
        color: '',
        price: '',
        stock_quantity: '',
        is_active: true,
      });
      fetchVariants(selectedProduct.id);
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving variant');
    }
  };

  const handleDeleteVariant = async (id) => {
    if (confirm('Are you sure you want to delete this variant?')) {
      try {
        await adminService.deleteVariant(id);
        fetchVariants(selectedProduct.id);
    } catch (_error) {
      alert('Error deleting variant');
    }
    }
  };

  const handleEditVariant = (variant) => {
    setEditingVariant(variant);
    setVariantForm({
      sku: variant.sku,
      size: variant.size || '',
      color: variant.color || '',
      price: variant.price,
      stock_quantity: variant.stock_quantity,
      is_active: variant.is_active,
    });
  };

   const resetForm = () => {
     setFormData({
       name: '',
       slug: '',
       description: '',
       price: '',
       cost_price: '',
       sale_price: '',
       discount_percentage: '',
       stock_quantity: '',
       min_stock_alert: '10',
       sku: '',
       size: '',
       color: '',
       category_id: '',
       is_active: true,
       is_featured: false,
       is_on_sale: false,
       is_best_seller: false,
       is_new_arrival: false,
       is_special_offer: false,
       images: [],
     });
   };

  const addImageUrl = (url) => {
    if (url && !formData.images.includes(url)) {
      setFormData({ ...formData, images: [...formData.images, url] });
    }
  };

  const removeImage = (index) => {
    const newImages = [...formData.images];
    newImages.splice(index, 1);
    setFormData({ ...formData, images: newImages });
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          product.sku?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !filterCategory || product.category_id === parseInt(filterCategory);
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Products Management</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your product inventory</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingProduct(null);
            setShowModal(true);
          }}
          className="px-5 py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl font-semibold hover:from-amber-400 hover:to-amber-500 transition-all shadow-lg shadow-amber-500/30 hover:shadow-xl flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-lg shadow-gray-200/50 border border-gray-100 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <svg className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10 transition-all"
              />
            </div>
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10 transition-all"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Table - Responsive */}
      <div className="bg-white rounded-2xl shadow-lg shadow-gray-200/50 border border-gray-100 overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-4 text-left text-sm font-semibold text-gray-600">Image</th>
                <th className="px-4 py-4 text-left text-sm font-semibold text-gray-600">Product</th>
                <th className="px-4 py-4 text-left text-sm font-semibold text-gray-600">Category</th>
                <th className="px-4 py-4 text-left text-sm font-semibold text-gray-600">Price</th>
                <th className="px-4 py-4 text-left text-sm font-semibold text-gray-600">Stock</th>
                <th className="px-4 py-4 text-left text-sm font-semibold text-gray-600">Status</th>
                <th className="px-4 py-4 text-left text-sm font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-xl overflow-hidden">
                       {Array.isArray(product.images) && product.images.length > 0 && product.images[0] ? (
                          <img 
                            src={getProductImageUrl(product.images[0])} 
                            alt={product.name} 
                            className="w-full h-full object-cover"
                            onError={(e) => { e.target.src = '/placeholder.png'; }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No Image</div>
                        )}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="font-medium text-gray-800">{product.name}</div>
                    <div className="text-xs text-gray-500">SKU: {product.sku}</div>
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {product.is_on_sale && (
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">SALE</span>
                      )}
                      {product.is_best_seller && (
                        <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">🏆 Best Seller</span>
                      )}
                      {product.is_new_arrival && (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">NEW</span>
                      )}
                      {product.is_special_offer && (
                        <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">⭐ Offer</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-gray-600">{product.category?.name || '-'}</td>
                  <td className="px-4 py-4">
                    {product.is_on_sale && product.sale_price ? (
                      <div>
                        <span className="text-gray-400 line-through text-sm">${product.price}</span>
                        <span className="text-amber-600 font-bold ml-2 block">${product.sale_price}</span>
                      </div>
                    ) : (
                      <span className="font-semibold text-gray-800">${product.price}</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <span className={product.is_low_stock ? 'text-red-500 font-bold' : 'text-gray-700'}>
                      {product.stock_quantity}
                    </span>
                    {product.is_low_stock && (
                      <span className="ml-2 text-xs text-red-500">Low Stock</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${product.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {product.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(product)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button onClick={() => handleDelete(product.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                      <button onClick={() => handleOpenVariants(product)} className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" title="Variants">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-gray-100">
          {filteredProducts.map((product) => (
            <div key={product.id} className="p-4">
              <div className="flex gap-4">
                <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                   {Array.isArray(product.images) && product.images.length > 0 && product.images[0] ? (
                      <img 
                        src={getProductImageUrl(product.images[0])} 
                        alt={product.name} 
                        className="w-full h-full object-cover"
                        onError={(e) => { e.target.src = '/placeholder.png'; }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No Image</div>
                    )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-800 truncate">{product.name}</div>
                  <div className="text-xs text-gray-500">SKU: {product.sku}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm font-semibold text-gray-800">${product.is_on_sale && product.sale_price ? product.sale_price : product.price}</span>
                    {product.is_on_sale && product.sale_price && (
                      <span className="text-xs text-gray-400 line-through">${product.price}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${product.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {product.is_active ? 'Active' : 'Inactive'}
                    </span>
                    <span className={`text-xs ${product.is_low_stock ? 'text-red-500' : 'text-gray-500'}`}>
                      Stock: {product.stock_quantity}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <button onClick={() => handleEdit(product)} className="flex-1 py-2 text-blue-600 bg-blue-50 rounded-lg text-sm font-medium">Edit</button>
                <button onClick={() => handleOpenVariants(product)} className="flex-1 py-2 text-amber-600 bg-amber-50 rounded-lg text-sm font-medium">Variants</button>
                <button onClick={() => handleDelete(product.id)} className="py-2 px-4 text-red-600 bg-red-50 rounded-lg text-sm font-medium">Delete</button>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <p className="text-lg font-medium">No products found</p>
            <p className="text-sm">Add your first product to get started!</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Product Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={handleNameChange}
                    onBlur={handleBlur}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10 transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">SKU *</label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10 transition-all"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10 transition-all"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Regular Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10 transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Sale Price</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.sale_price}
                    onChange={(e) => setFormData({ ...formData, sale_price: e.target.value, is_on_sale: !!e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10 transition-all"
                    placeholder="Discounted price"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Discount %</label>
                  <input
                    type="number"
                    value={formData.discount_percentage}
                    onChange={(e) => setFormData({ ...formData, discount_percentage: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10 transition-all"
                    placeholder="e.g., 20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Cost Price</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.cost_price}
                    onChange={(e) => setFormData({ ...formData, cost_price: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10 transition-all"
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Stock *</label>
                  <input
                    type="number"
                    value={formData.stock_quantity}
                    onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10 transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Min Stock Alert</label>
                  <input
                    type="number"
                    value={formData.min_stock_alert}
                    onChange={(e) => setFormData({ ...formData, min_stock_alert: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Slug</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Product Images</label>
                <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6">
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl font-medium hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 transition-all"
                    >
                      {uploading ? 'Uploading...' : 'Choose Files'}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <p className="text-sm text-gray-500 mt-2">or enter image URL below</p>
                  </div>
                  <div className="mt-4">
                    <input
                      type="url"
                      placeholder="Enter image URL and press Enter"
                      className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-xl focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/10 transition-all"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addImageUrl(e.target.value);
                          e.target.value = '';
                        }
                      }}
                    />
                  </div>
                </div>
                 {Array.isArray(formData.images) && formData.images.length > 0 && (
                   <div className="grid grid-cols-4 gap-3 mt-4">
                     {formData.images.map((img, idx) => (
                       <div key={idx} className="relative group">
                         <img src={getProductImageUrl(img)} alt={`Product ${idx + 1}`} className="w-full h-20 object-cover rounded-xl" onError={(e) => { e.target.src = '/placeholder.png'; }} />
                         <button
                           type="button"
                           onClick={() => removeImage(idx)}
                           className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm opacity-0 group-hover:opacity-100 transition-opacity"
                         >
                           ×
                         </button>
                       </div>
                     ))}
                   </div>
                 )}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <label className="flex items-center p-3 border-2 border-gray-100 rounded-xl cursor-pointer hover:bg-gray-50 transition-all">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="w-4 h-4 text-amber-600 rounded"
                  />
                  <span className="ml-2 text-sm font-medium">Active</span>
                </label>
                <label className="flex items-center p-3 border-2 border-gray-100 rounded-xl cursor-pointer hover:bg-gray-50 transition-all">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                    className="w-4 h-4 text-amber-600 rounded"
                  />
                  <span className="ml-2 text-sm font-medium">Featured</span>
                </label>
                <label className="flex items-center p-3 border-2 border-gray-100 rounded-xl cursor-pointer hover:bg-gray-50 transition-all">
                  <input
                    type="checkbox"
                    checked={formData.is_on_sale}
                    onChange={(e) => setFormData({ ...formData, is_on_sale: e.target.checked })}
                    className="w-4 h-4 text-amber-600 rounded"
                  />
                  <span className="ml-2 text-sm font-medium">On Sale</span>
                </label>
                <label className="flex items-center p-3 border-2 border-gray-100 rounded-xl cursor-pointer hover:bg-gray-50 transition-all">
                  <input
                    type="checkbox"
                    checked={formData.is_best_seller}
                    onChange={(e) => setFormData({ ...formData, is_best_seller: e.target.checked })}
                    className="w-4 h-4 text-amber-600 rounded"
                  />
                  <span className="ml-2 text-sm font-medium">Best Seller</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-3 border-2 border-gray-200 text-gray-600 rounded-xl font-medium hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <button type="submit" className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl font-medium hover:from-amber-400 hover:to-amber-500 transition-all shadow-lg shadow-amber-500/30">
                  {editingProduct ? 'Update Product' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Variants Modal */}
      {showVariantsModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  Variants
                </h2>
                <p className="text-gray-500">{selectedProduct?.name}</p>
              </div>
              <button onClick={() => setShowVariantsModal(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleVariantSubmit} className="bg-gray-50 p-4 rounded-2xl mb-6">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">SKU *</label>
                  <input
                    type="text"
                    value={variantForm.sku}
                    onChange={(e) => setVariantForm({ ...variantForm, sku: e.target.value })}
                    className="w-full px-3 py-2.5 bg-white border-2 border-gray-100 rounded-xl text-sm focus:border-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Size</label>
                  <input
                    type="text"
                    value={variantForm.size}
                    onChange={(e) => setVariantForm({ ...variantForm, size: e.target.value })}
                    placeholder="S, M, L, XL"
                    className="w-full px-3 py-2.5 bg-white border-2 border-gray-100 rounded-xl text-sm focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Color</label>
                  <input
                    type="text"
                    value={variantForm.color}
                    onChange={(e) => setVariantForm({ ...variantForm, color: e.target.value })}
                    placeholder="Red, Blue"
                    className="w-full px-3 py-2.5 bg-white border-2 border-gray-100 rounded-xl text-sm focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Price</label>
                  <input
                    type="number"
                    step="0.01"
                    value={variantForm.price}
                    onChange={(e) => setVariantForm({ ...variantForm, price: e.target.value })}
                    className="w-full px-3 py-2.5 bg-white border-2 border-gray-100 rounded-xl text-sm focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Stock *</label>
                  <input
                    type="number"
                    value={variantForm.stock_quantity}
                    onChange={(e) => setVariantForm({ ...variantForm, stock_quantity: e.target.value })}
                    className="w-full px-3 py-2.5 bg-white border-2 border-gray-100 rounded-xl text-sm focus:border-amber-500"
                    required
                  />
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={variantForm.is_active}
                    onChange={(e) => setVariantForm({ ...variantForm, is_active: e.target.checked })}
                    className="w-4 h-4 text-amber-600 rounded"
                  />
                  <span className="ml-2 text-sm">Active</span>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <button type="submit" className="flex-1 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl font-medium text-sm">
                  {editingVariant ? 'Update Variant' : 'Add Variant'}
                </button>
                {editingVariant && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingVariant(null);
                      setVariantForm({ sku: '', size: '', color: '', price: '', stock_quantity: '', is_active: true });
                    }}
                    className="px-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="max-h-64 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">SKU</th>
                    <th className="px-3 py-2 text-left font-medium">Size</th>
                    <th className="px-3 py-2 text-left font-medium">Color</th>
                    <th className="px-3 py-2 text-left font-medium">Price</th>
                    <th className="px-3 py-2 text-left font-medium">Stock</th>
                    <th className="px-3 py-2 text-left font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {variants.map((variant) => (
                    <tr key={variant.id} className="border-t border-gray-100">
                      <td className="px-3 py-2">{variant.sku}</td>
                      <td className="px-3 py-2">{variant.size || '-'}</td>
                      <td className="px-3 py-2">{variant.color || '-'}</td>
                      <td className="px-3 py-2">${variant.price}</td>
                      <td className="px-3 py-2">{variant.stock_quantity}</td>
                      <td className="px-3 py-2">
                        <button onClick={() => handleEditVariant(variant)} className="text-blue-600 hover:underline mr-2">Edit</button>
                        <button onClick={() => handleDeleteVariant(variant.id)} className="text-red-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))}
                  {variants.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-3 py-4 text-center text-gray-500">
                        No variants yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;