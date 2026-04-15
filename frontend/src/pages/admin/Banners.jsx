import { useState, useEffect, useRef } from 'react';
import { adminService } from '../../services/api';

function Banners() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    image: '',
    link: '',
    order: 0,
    is_active: true,
  });

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      const response = await adminService.getBanners();
      setBanners(response.data);
    } catch (error) {
      console.error('Error fetching banners:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBanner) {
        await adminService.updateBanner(editingBanner.id, formData);
      } else {
        await adminService.createBanner(formData);
      }
      setShowModal(false);
      setEditingBanner(null);
      resetForm();
      fetchBanners();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving banner');
    }
  };

  const handleEdit = (banner) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title,
      subtitle: banner.subtitle || '',
      image: banner.image,
      link: banner.link || '',
      order: banner.order,
      is_active: banner.is_active,
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this banner?')) {
      try {
        await adminService.deleteBanner(id);
        fetchBanners();
    } catch (_error) {
      alert('Error deleting banner');
    }
    }
  };

  const handleToggleActive = async (banner) => {
    try {
      await adminService.updateBanner(banner.id, { ...banner, is_active: !banner.is_active });
      fetchBanners();
    } catch (_error) {
      alert('Error updating banner');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      subtitle: '',
      image: '',
      link: '',
      order: 0,
      is_active: true,
    });
  };

  const handleImageUrl = (e) => {
    const url = e.target.value;
    setFormData({ ...formData, image: url });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const uploadData = new FormData();
      uploadData.append('image', file);
      const response = await adminService.uploadImage(uploadData);
      setFormData({ ...formData, image: response.data.url });
    } catch {
      alert('Error uploading image');
    } finally {
      setUploading(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Banners & Sliders</h1>
        <button
          onClick={() => {
            resetForm();
            setEditingBanner(null);
            setShowModal(true);
          }}
          className="bg-[#8B5A2B] text-white px-4 py-2 rounded-lg hover:bg-[#6B4423] transition"
        >
          Add Banner
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {banners.map((banner) => (
          <div key={banner.id} className="bg-white rounded-lg border border-gray-100 overflow-hidden">
            <div className="h-48 bg-gray-200 relative">
              {banner.image ? (
                <img src={banner.image} alt={banner.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
              )}
              <div className="absolute top-2 right-2">
                <span className={`px-2 py-1 rounded text-xs ${banner.is_active ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'}`}>
                  {banner.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-semibold text-lg mb-1">{banner.title}</h3>
              <p className="text-gray-500 text-sm mb-2">{banner.subtitle}</p>
              <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                <span>Order: {banner.order}</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(banner)}
                  className="flex-1 bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleToggleActive(banner)}
                  className={`flex-1 py-2 rounded transition ${banner.is_active ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-green-500 hover:bg-green-600'} text-white`}
                >
                  {banner.is_active ? 'Disable' : 'Enable'}
                </button>
                <button
                  onClick={() => handleDelete(banner.id)}
                  className="flex-1 bg-red-500 text-white py-2 rounded hover:bg-red-600 transition"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {banners.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No banners found. Add your first banner!
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-2xl font-bold mb-4">
              {editingBanner ? 'Edit Banner' : 'Add Banner'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#8B5A2B] focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Subtitle</label>
                <input
                  type="text"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#8B5A2B] focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Image *</label>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <div className="flex gap-2 mb-2">
                  <button
                    type="button"
                    onClick={triggerFileInput}
                    disabled={uploading}
                    className="px-4 py-2 bg-[#8B5A2B] text-white rounded-lg hover:bg-[#6B4423] disabled:opacity-50 flex items-center gap-2"
                  >
                    {uploading ? 'Uploading...' : '📁 Choose File'}
                  </button>
                  <input
                    type="url"
                    value={formData.image}
                    onChange={handleImageUrl}
                    placeholder="Or paste image URL"
                    className="flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#8B5A2B] focus:border-transparent"
                  />
                </div>
                {formData.image && (
                  <div className="mt-2">
                    <img src={formData.image} alt="Preview" className="h-32 object-cover rounded" />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Link URL</label>
                <input
                  type="url"
                  value={formData.link}
                  onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                  placeholder="/products or https://example.com"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#8B5A2B] focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Order</label>
                  <input
                    type="number"
                    value={formData.order}
                    onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#8B5A2B] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="flex items-center mt-6">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                      className="mr-2"
                    />
                    Active
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#8B5A2B] text-white rounded-lg hover:bg-[#6B4423]"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Banners;
