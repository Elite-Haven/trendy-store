import { useState, useEffect } from 'react';
import { settingsService } from '../../services/api';
import { Link } from 'react-router-dom';
import { useSettingsStore } from '../../stores/settingsStore';
import { getApiUrl } from '../../services/config';

function Settings() {
  const { settings: storeSettings, fetchSettings: refreshSettings, updateSettings: saveToStore, isLoading: storeLoading } = useSettingsStore();
  const [settings, setSettings] = useState({});
  const [activeTab, setActiveTab] = useState('general');
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);
  const [stats, setStats] = useState({ products: 0, orders: 0, users: 0, categories: 0 });
  const [userRoles, setUserRoles] = useState({ super_admin: 0, admin: 0, manager: 0, support: 0, customer: 0 });
  const [backups, setBackups] = useState([]);
  const [backupLoading, setBackupLoading] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [cmsPages, setCmsPages] = useState([]);
  const [editingPage, setEditingPage] = useState(null);
  const [pageContent, setPageContent] = useState('');
  const [pageSaving, setPageSaving] = useState(false);

  useEffect(() => {
    if (storeSettings && Object.keys(storeSettings).length > 0) {
      setStats({
        products: storeSettings.total_products || 0,
        orders: storeSettings.total_orders || 0,
        users: storeSettings.total_customers || 0,
        categories: storeSettings.total_categories || 0
      });
    }
  }, [storeSettings]);

  useEffect(() => {
    const fetchUserRoles = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(getApiUrl('/admin/users'), {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          const users = data.data || data;
          setUserRoles({
            super_admin: users.filter(u => u.role === 'super_admin').length,
            admin: users.filter(u => u.role === 'admin').length,
            manager: users.filter(u => u.role === 'manager').length,
            support: users.filter(u => u.role === 'support').length,
            customer: users.filter(u => u.role === 'customer').length,
          });
        }
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };
    fetchUserRoles();
  }, []);

  useEffect(() => {
    if (storeSettings && Object.keys(storeSettings).length > 0 && initialLoad) {
      setSettings(storeSettings);
      setInitialLoad(false);
    }
  }, [storeSettings, initialLoad]);

  const handleSave = async () => {
    setSaving(true);
    try {
      // Save to backend
      await settingsService.updateSettings(settings);
      
      // Refresh from store (which fetches from API)
      await refreshSettings();
      
      setSavedMessage('Settings saved successfully!');
      setTimeout(() => setSavedMessage(null), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      setSavedMessage('Error saving settings: ' + error.message);
      setTimeout(() => setSavedMessage(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  // Sync from store when it updates
  useEffect(() => {
    if (storeSettings && Object.keys(storeSettings).length > 0) {
      setSettings(prev => ({...prev, ...storeSettings}));
    }
  }, [storeSettings]);

  useEffect(() => {
    if (activeTab === 'backup') {
      fetchBackups();
    }
    if (activeTab === 'pages') {
      fetchCmsPages();
    }
  }, [activeTab]);

   const handleQuickToggle = async (key, value) => {
     const stringValue = value ? '1' : '0';
     setSettings(prev => ({ ...prev, [key]: stringValue }));
     saveToStore({ [key]: stringValue });
     
     try {
       await settingsService.updateSettings({ [key]: stringValue });
     } catch (error) {
       console.error('Error:', error);
       setSettings(prev => ({ ...prev, [key]: value ? '0' : '1' }));
     }
   };

  const fetchBackups = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(getApiUrl('/admin/backups'), {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBackups(data.backups || []);
      }
    } catch {}
  };

  const handleExportDatabase = async () => {
    const token = localStorage.getItem('token');
    window.open(getApiUrl('/admin/export/db_sql'), '_blank');
  };

  const handleExportProducts = async (format) => {
    const token = localStorage.getItem('token');
    window.open(getApiUrl(`/admin/export/products_${format}`), '_blank');
  };

  const handleCreateBackup = async () => {
    setBackupLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(getApiUrl('/admin/backups'), {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Backup created successfully!');
        fetchBackups();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to create backup');
      }
    } catch {
      alert('Failed to create backup');
    } finally {
      setBackupLoading(false);
    }
  };

  const handleCloudBackup = async () => {
    setBackupLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(getApiUrl('/admin/backups/cloud'), {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      alert(data.message || data.error);
    } catch {
      alert('Failed to upload cloud backup');
    } finally {
      setBackupLoading(false);
    }
  };

  const handleDownloadBackup = async (filename) => {
    const token = localStorage.getItem('token');
    window.open(getApiUrl(`/admin/backups/${filename}/download`), '_blank');
  };

  const handleDeleteBackup = async (filename) => {
    if (!confirm(`Delete backup "${filename}"?`)) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(getApiUrl(`/admin/backups/${filename}`), {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchBackups();
        alert('Backup deleted');
      }
    } catch {
      alert('Failed to delete backup');
    }
  };

  const handleImportSql = async () => {
    if (!importFile) {
      alert('Please select a file first');
      return;
    }
    setBackupLoading(true);
    try {
      const formData = new FormData();
      formData.append('sql_file', importFile);
      const token = localStorage.getItem('token');
      const res = await fetch(getApiUrl('/admin/import-sql'), {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (res.ok) {
        alert('Database imported successfully!');
        setImportFile(null);
      } else {
        alert(data.error || 'Import failed');
      }
    } catch {
      alert('Failed to import database');
    } finally {
      setBackupLoading(false);
    }
  };

  const handleClearCache = async () => {
    if (!confirm('Clear all cache?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(getApiUrl('/admin/clear-cache'), {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Cache cleared successfully!');
      }
    } catch {
      alert('Failed to clear cache');
    }
  };

  const handleClearData = async () => {
    const code = prompt('Type DELETE_ALL to confirm clearing all data:');
    if (code !== 'DELETE_ALL') return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(getApiUrl('/admin/clear-data'), {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm_code: code })
      });
      const data = await res.json();
      if (res.ok) {
        alert('All data cleared!');
      } else {
        alert(data.error || 'Failed to clear data');
      }
    } catch {
      alert('Failed to clear data');
    }
  };

  const fetchCmsPages = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(getApiUrl('/admin/cms/pages'), {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCmsPages(data.pages || []);
      }
    } catch {}
  };

  const handleEditPage = (page) => {
    setEditingPage(page);
    setPageContent(page.content || '');
  };

  const handleSavePage = async () => {
    if (!editingPage) return;
    setPageSaving(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(getApiUrl(`/admin/cms/pages/${editingPage.slug}`), {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: pageContent })
      });
      if (res.ok) {
        alert('Page saved successfully!');
        fetchCmsPages();
        setEditingPage(null);
      } else {
        alert('Failed to save page');
      }
    } catch {
      alert('Failed to save page');
    } finally {
      setPageSaving(false);
    }
  };

  const handleTogglePageActive = async (page) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(getApiUrl(`/admin/cms/pages/${page.slug}`), {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: page.content, is_active: page.is_active === '1' ? false : true })
      });
      if (res.ok) {
        fetchCmsPages();
      }
    } catch {}
  };

  const tabs = [
    { id: 'general', label: 'General', icon: '⚙️', desc: 'Site config' },
    { id: 'design', label: 'Design', icon: '🎨', desc: 'Layout & style' },
    { id: 'theme', label: 'Theme', icon: '🌈', desc: 'Colors & theme' },
    { id: 'typography', label: 'Typography', icon: '🔤', desc: 'Fonts & text' },
    { id: 'homepage', label: 'Homepage', icon: '🏠', desc: 'Home sections' },
    { id: 'banners', label: 'Banners', icon: '🎞️', desc: 'Sliders' },
    { id: 'pages', label: 'Pages', icon: '📄', desc: 'CMS pages' },
    { id: 'payment', label: 'Payment', icon: '💳', desc: 'Gateways' },
    { id: 'shipping', label: 'Shipping', icon: '🚚', desc: 'Delivery' },
    { id: 'email', label: 'Email', icon: '✉️', desc: 'SMTP config' },
    { id: 'social', label: 'Social', icon: '📱', desc: 'Social links' },
    { id: 'seo', label: 'SEO', icon: '🔍', desc: 'Analytics' },
    { id: 'language', label: 'Language', icon: '🌍', desc: 'Multi-language' },
    { id: 'notifications', label: 'Notifications', icon: '🔔', desc: 'Alerts' },
    { id: 'users', label: 'Users', icon: '👥', desc: 'Roles & perms' },
    { id: 'security', label: 'Security', icon: '🔒', desc: 'Protection' },
    { id: 'backup', label: 'Backup', icon: '💾', desc: 'Data backup' },
    { id: 'api', label: 'API', icon: '🔗', desc: 'API settings' },
    { id: 'advanced', label: 'Advanced', icon: '🔧', desc: 'Expert options' },
  ];

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'ur', name: 'Urdu', flag: '🇵🇰' },
    { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
    { code: 'es', name: 'Spanish', flag: '🇪🇸' },
    { code: 'fr', name: 'French', flag: '🇫🇷' },
    { code: 'de', name: 'German', flag: '🇩🇪' },
    { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
    { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  ];

  const fontOptions = [
    { value: 'Inter', label: 'Inter (Default)' },
    { value: 'Poppins', label: 'Poppins' },
    { value: 'Roboto', label: 'Roboto' },
    { value: 'Open Sans', label: 'Open Sans' },
    { value: 'Lato', label: 'Lato' },
    { value: 'Montserrat', label: 'Montserrat' },
    { value: 'Nunito', label: 'Nunito' },
    { value: 'Raleway', label: 'Raleway' },
    { value: 'Playfair Display', label: 'Playfair Display' },
  ];

  if (storeLoading) return (
    <div className="flex items-center justify-center h-screen bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#8B5A2B] mx-auto mb-4"></div>
        <p className="text-gray-500 text-lg">Loading Settings...</p>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] text-white p-6 rounded-xl">
              <h3 className="text-xl font-bold">⚙️ General Settings</h3>
              <p className="text-white/80 text-sm">Basic website configuration</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <SettingCard title="🏢 Site Information" icon="🏢">
                <InputField label="Site Name" value={settings.site_name} onChange={(v) => setSettings({...settings, site_name: v})} placeholder="Furniture Shop" />
                <InputField label="Site Email" value={settings.site_email} onChange={(v) => setSettings({...settings, site_email: v})} type="email" />
                <InputField label="Tagline" value={settings.site_tagline} onChange={(v) => setSettings({...settings, site_tagline: v})} />
              </SettingCard>

              <SettingCard title="💱 Currency & Region" icon="💱">
                <SelectField label="Currency" value={settings.currency} onChange={(v) => setSettings({...settings, currency: v})}
                  options={[
                    {value:'USD',label:'USD ($)'}, {value:'EUR',label:'EUR (€)'}, {value:'GBP',label:'GBP (£)'},
                    {value:'PKR',label:'PKR (₨)'}, {value:'INR',label:'INR (₹)'}, {value:'AUD',label:'AUD'}
                  ]} />
                <SelectField label="Timezone" value={settings.timezone} onChange={(v) => setSettings({...settings, timezone: v})}
                  options={[
                    {value:'UTC',label:'UTC'}, {value:'Asia/Karachi',label:'Asia/Karachi (PKT)'},
                    {value:'Asia/Kolkata',label:'Asia/Kolkata (IST)'}, {value:'America/New_York',label:'New York (EST)'}
                  ]} />
                <SelectField label="Language" value={settings.language} onChange={(v) => setSettings({...settings, language: v})}
                  options={languages.map(l => ({value:l.code, label:l.name}))} />
              </SettingCard>

              <SettingCard title="🛠️ System Status" icon="🛠️">
                <ToggleField label="Maintenance Mode" value={settings.maintenance_mode} onChange={(v) => handleQuickToggle('maintenance_mode', v)} />
                <ToggleField label="User Registration" value={settings.allow_registration} onChange={(v) => handleQuickToggle('allow_registration', v)} />
                <ToggleField label="Email Verification" value={settings.require_email_verification} onChange={(v) => handleQuickToggle('require_email_verification', v)} />
              </SettingCard>

              <SettingCard title="🔔 Announcement Bar" icon="📢">
                <ToggleField 
                  label="Show Bar" 
                  value={settings.show_announcement_bar === true || settings.show_announcement_bar === 'true' || settings.show_announcement_bar === '1' || settings.show_announcement_bar === 1} 
                  onChange={(v) => handleQuickToggle('show_announcement_bar', v)} 
                />
                <InputField label="Bar Text" value={settings.announcement_text} onChange={(v) => setSettings({...settings, announcement_text: v})} />
              </SettingCard>

              <SettingCard title="📞 Contact Defaults" icon="📞">
                <InputField label="Default Phone" value={settings.phone} onChange={(v) => setSettings({...settings, phone: v})} />
                <InputField label="Default Email" value={settings.contact_email} onChange={(v) => setSettings({...settings, contact_email: v})} />
              </SettingCard>

              <SettingCard title="📊 Quick Stats" icon="📊">
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="p-3 bg-green-50 rounded-lg"><div className="text-xl font-bold text-green-600">{stats.products}</div><div className="text-xs">Products</div></div>
                  <div className="p-3 bg-blue-50 rounded-lg"><div className="text-xl font-bold text-blue-600">{stats.orders}</div><div className="text-xs">Orders</div></div>
                  <div className="p-3 bg-purple-50 rounded-lg"><div className="text-xl font-bold text-purple-600">{stats.users}</div><div className="text-xs">Users</div></div>
                  <div className="p-3 bg-orange-50 rounded-lg"><div className="text-xl font-bold text-orange-600">{stats.categories}</div><div className="text-xs">Categories</div></div>
                </div>
              </SettingCard>
            </div>
          </div>
        );

      case 'design':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-xl">
              <h3 className="text-xl font-bold">🎨 Design & Layout</h3>
              <p className="text-white/80 text-sm">Control website layout and appearance</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <SettingCard title="🏠 Header" icon="🏠">
                <SelectField label="Style" value={settings.header_style} onChange={(v) => setSettings({...settings, header_style: v})}
                  options={[{value:'standard',label:'Standard'}, {value:'transparent',label:'Transparent'}, {value:'sticky',label:'Sticky'}]} />
                <ToggleField label="Show Search" value={settings.show_search} onChange={(v) => handleQuickToggle('show_search', v)} />
                <ToggleField label="Show Cart" value={settings.show_cart_icon} onChange={(v) => handleQuickToggle('show_cart_icon', v)} />
                <ToggleField label="Show Login" value={settings.show_login_button} onChange={(v) => handleQuickToggle('show_login_button', v)} />
                <ToggleField label="Sticky Header" value={settings.sticky_header} onChange={(v) => handleQuickToggle('sticky_header', v)} />
              </SettingCard>

              <SettingCard title="🦶 Footer" icon="🦶">
                <SelectField label="Style" value={settings.footer_style} onChange={(v) => setSettings({...settings, footer_style: v})}
                  options={[{value:'standard',label:'Standard'}, {value:'simple',label:'Simple'}, {value:'expanded',label:'Expanded'}]} />
                <ToggleField label="Show Newsletter" value={settings.show_newsletter} onChange={(v) => handleQuickToggle('show_newsletter', v)} />
                <ToggleField label="Show Social Icons" value={settings.show_social_icons} onChange={(v) => handleQuickToggle('show_social_icons', v)} />
                <ToggleField label="Show Payment Icons" value={settings.show_payment_icons} onChange={(v) => handleQuickToggle('show_payment_icons', v)} />
              </SettingCard>

              <SettingCard title="🛍️ Products" icon="🛍️">
                <SelectField label="Grid Columns" value={settings.product_columns} onChange={(v) => setSettings({...settings, product_columns: v})}
                  options={[{value:'3',label:'3 Columns'}, {value:'4',label:'4 Columns'}, {value:'5',label:'5 Columns'}]} />
                <InputField label="Per Page" type="number" value={settings.products_per_page} onChange={(v) => setSettings({...settings, products_per_page: v})} />
                <SelectField label="Card Style" value={settings.product_card_style} onChange={(v) => setSettings({...settings, product_card_style: v})}
                  options={[{value:'standard',label:'Standard'}, {value:'modern',label:'Modern'}, {value:'compact',label:'Compact'}]} />
                <ToggleField label="Show Quick View" value={settings.show_quick_view} onChange={(v) => handleQuickToggle('show_quick_view', v)} />
                <ToggleField label="Show Wishlist" value={settings.show_wishlist} onChange={(v) => handleQuickToggle('show_wishlist', v)} />
              </SettingCard>

              <SettingCard title="🖼️ Banners" icon="🖼️">
                <SelectField label="Type" value={settings.banner_type} onChange={(v) => setSettings({...settings, banner_type: v})}
                  options={[{value:'slider',label:'Slider'}, {value:'static',label:'Static'}, {value:'carousel',label:'Carousel'}]} />
                <ToggleField label="Auto Play" value={settings.slider_autoplay} onChange={(v) => handleQuickToggle('slider_autoplay', v)} />
                <InputField label="Delay (sec)" type="number" value={settings.slider_delay} onChange={(v) => setSettings({...settings, slider_delay: v})} />
                <ToggleField label="Show Arrows" value={settings.slider_show_arrows} onChange={(v) => handleQuickToggle('slider_show_arrows', v)} />
                <ToggleField label="Show Dots" value={settings.slider_show_dots} onChange={(v) => handleQuickToggle('slider_show_dots', v)} />
              </SettingCard>

              <SettingCard title="📱 Mobile" icon="📱">
                <ToggleField label="Mobile Responsive" value={settings.mobile_responsive} onChange={(v) => handleQuickToggle('mobile_responsive', v)} />
                <SelectField label="Mobile Menu" value={settings.mobile_menu_style} onChange={(v) => setSettings({...settings, mobile_menu_style: v})}
                  options={[{value:'hamburger',label:'Hamburger'}, {value:'fullscreen',label:'Full Screen'}, {value:'slideout',label:'Slide Out'}]} />
                <ToggleField label="Show Back to Top" value={settings.show_back_to_top} onChange={(v) => handleQuickToggle('show_back_to_top', v)} />
              </SettingCard>

              <SettingCard title="🎚️ Sidebar" icon="🎚️">
                <SelectField label="Shop Sidebar" value={settings.sidebar_position} onChange={(v) => setSettings({...settings, sidebar_position: v})}
                  options={[{value:'left',label:'Left'}, {value:'right',label:'Right'}, {value:'none',label:'None'}]} />
                <ToggleField label="Show Filters" value={settings.show_filters} onChange={(v) => handleQuickToggle('show_filters', v)} />
                <ToggleField label="Filter by Price" value={settings.filter_by_price} onChange={(v) => handleQuickToggle('filter_by_price', v)} />
                <ToggleField label="Filter by Category" value={settings.filter_by_category} onChange={(v) => handleQuickToggle('filter_by_category', v)} />
              </SettingCard>
            </div>
          </div>
        );

      case 'theme':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-white p-6 rounded-xl flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold">🌈 Theme & Colors</h3>
                <p className="text-white/80 text-sm">Customize your color scheme</p>
              </div>
              <button onClick={() => setShowPreview(!showPreview)} className="bg-white text-purple-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition">
                {showPreview ? '👁️ Hide Preview' : '👁️ Live Preview'}
              </button>
            </div>

            {showPreview && (
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 bg-gray-50">
                <div className="text-center mb-4 text-gray-500">Live Preview (Changes apply in real-time)</div>
                <div 
                  className="rounded-lg p-4 text-center"
                  style={{ backgroundColor: settings.primary_color || '#8B5A2B', color: settings.text_color || '#fff', padding: '20px' }}
                >
                  <h4 className="text-xl font-bold">Primary Button</h4>
                  <p style={{ color: settings.text_color }}>Primary Color: {settings.primary_color}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              <ColorPicker label="Primary Color" value={settings.primary_color} defaultValue="#8B5A2B" onChange={(v) => setSettings({...settings, primary_color: v})} />
              <ColorPicker label="Secondary Color" value={settings.secondary_color} defaultValue="#6B4423" onChange={(v) => setSettings({...settings, secondary_color: v})} />
              <ColorPicker label="Accent Color" value={settings.accent_color} defaultValue="#D4C4A8" onChange={(v) => setSettings({...settings, accent_color: v})} />
              <ColorPicker label="Header BG" value={settings.header_bg_color} defaultValue="#8B5A2B" onChange={(v) => setSettings({...settings, header_bg_color: v})} />
              <ColorPicker label="Header Text" value={settings.header_text_color} defaultValue="#FFFFFF" onChange={(v) => setSettings({...settings, header_text_color: v})} />
              <ColorPicker label="Footer BG" value={settings.footer_bg_color} defaultValue="#2C1810" onChange={(v) => setSettings({...settings, footer_bg_color: v})} />
              <ColorPicker label="Footer Text" value={settings.footer_text_color} defaultValue="#FFFFFF" onChange={(v) => setSettings({...settings, footer_text_color: v})} />
              <ColorPicker label="Button Primary" value={settings.button_primary_color} defaultValue="#8B5A2B" onChange={(v) => setSettings({...settings, button_primary_color: v})} />
              <ColorPicker label="Button Hover" value={settings.button_hover_color} defaultValue="#6B4423" onChange={(v) => setSettings({...settings, button_hover_color: v})} />
              <ColorPicker label="Body BG" value={settings.body_bg_color} defaultValue="#FFFFFF" onChange={(v) => setSettings({...settings, body_bg_color: v})} />
              <ColorPicker label="Body Text" value={settings.text_color} defaultValue="#1a1a1a" onChange={(v) => setSettings({...settings, text_color: v})} />
              <ColorPicker label="Link Color" value={settings.link_color} defaultValue="#8B5A2B" onChange={(v) => setSettings({...settings, link_color: v})} />
            </div>

            <div className="bg-gradient-to-r from-gray-800 to-black text-white p-6 rounded-xl">
              <h4 className="font-bold mb-3">🎨 Dark/Light Mode</h4>
              <div className="flex gap-4 flex-wrap">
                <ToggleField label="Enable Dark Mode" value={settings.enable_dark_mode} onChange={(v) => handleQuickToggle('enable_dark_mode', v)} />
                <SelectField label="Default Theme" value={settings.default_theme} onChange={(v) => setSettings({...settings, default_theme: v})}
                  options={[{value:'light',label:'Light'}, {value:'dark',label:'Dark'}, {value:'system',label:'System Preferred'}]} />
              </div>
            </div>
          </div>
        );

      case 'typography':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white p-6 rounded-xl">
              <h3 className="text-xl font-bold">🔤 Typography</h3>
              <p className="text-white/80 text-sm">Fonts and text styling</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SettingCard title="🔤 Primary Font" icon="🔤">
                <SelectField label="Heading Font" value={settings.heading_font} onChange={(v) => setSettings({...settings, heading_font: v})}
                  options={fontOptions} />
                <SelectField label="Body Font" value={settings.body_font} onChange={(v) => setSettings({...settings, body_font: v})}
                  options={fontOptions} />
                <InputField label="Heading Size H1" value={settings.h1_size} onChange={(v) => setSettings({...settings, h1_size: v})} />
                <InputField label="Heading Size H2" value={settings.h2_size} onChange={(v) => setSettings({...settings, h2_size: v})} />
                <InputField label="Body Size" value={settings.body_size} onChange={(v) => setSettings({...settings, body_size: v})} />
              </SettingCard>

              <SettingCard title="🔘 Button Styles" icon="🔘">
                <SelectField label="Button Style" value={settings.button_style} onChange={(v) => setSettings({...settings, button_style: v})}
                  options={[{value:'rounded',label:'Rounded'}, {value:'square',label:'Square'}, {value:'pill',label:'Pill Shape'}, {value:'modern',label:'Modern'}]} />
                <SelectField label="Button Size" value={settings.button_size} onChange={(v) => setSettings({...settings, button_size: v})}
                  options={[{value:'small',label:'Small'}, {value:'medium',label:'Medium'}, {value:'large',label:'Large'}]} />
                <ToggleField label="Show Icons on Buttons" value={settings.button_show_icons} onChange={(v) => handleQuickToggle('button_show_icons', v)} />
              </SettingCard>

              <SettingCard title="📝 Text Styles" icon="📝">
                <ToggleField label="Uppercase Headings" value={settings.uppercase_headings} onChange={(v) => handleQuickToggle('uppercase_headings', v)} />
                <ToggleField label="Italic Subtitles" value={settings.italic_subtitles} onChange={(v) => handleQuickToggle('italic_subtitles', v)} />
                <ToggleField label="Link Underline" value={settings.link_underline} onChange={(v) => handleQuickToggle('link_underline', v)} />
              </SettingCard>

              <SettingCard title="📏 Spacing" icon="📏">
                <SelectField label="Section Spacing" value={settings.section_spacing} onChange={(v) => setSettings({...settings, section_spacing: v})}
                  options={[{value:'small',label:'Small'}, {value:'medium',label:'Medium'}, {value:'large',label:'Large'}]} />
                <SelectField label="Card Padding" value={settings.card_padding} onChange={(v) => setSettings({...settings, card_padding: v})}
                  options={[{value:'compact',label:'Compact'}, {value:'normal',label:'Normal'}, {value:'spacious',label:'Spacious'}]} />
              </SettingCard>
            </div>
          </div>
        );

      case 'homepage':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-green-500 to-teal-500 text-white p-6 rounded-xl">
              <h3 className="text-xl font-bold">🏠 Homepage Sections</h3>
              <p className="text-white/80 text-sm">Enable/disable homepage sections</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {[
                { key: 'show_hero_section', label: '🎯 Hero Section' },
                { key: 'show_featured_products', label: '⭐ Featured Products' },
                { key: 'show_new_arrivals', label: '🆕 New Arrivals' },
                { key: 'show_categories', label: '📁 Categories' },
                { key: 'show_banner_section', label: '🖼️ CTA Banner' },
                { key: 'show_flash_sale', label: '⚡ Flash Sale' },
                { key: 'show_best_sellers', label: '🏆 Best Sellers' },
                { key: 'show_special_offers', label: '⭐ Special Offers' },
                { key: 'show_testimonials', label: '💬 Testimonials' },
                { key: 'show_brands', label: '🏢 Brands' },
                { key: 'show_newsletter_section', label: '📧 Newsletter' },
                { key: 'show_blog_section', label: '📝 Blog Section' },
                { key: 'show_why_choose_us', label: '✅ Why Choose Us' },
                { key: 'show_recently_viewed', label: '👁️ Recently Viewed' },
                { key: 'show_related_products', label: '🔗 Related Products' },
                { key: 'show_promo_banners', label: '🎁 Promo Banners' },
                { key: 'show_amenities', label: '✨ Amenities/Features' },
              ].map(item => (
                <div key={item.key} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                  <ToggleField 
                    label={item.label} 
                    value={settings[item.key]} 
                    onChange={(v) => handleQuickToggle(item.key, v)} 
                  />
                </div>
              ))}
            </div>

            <SettingCard title="🎯 Hero Section Config" icon="🎯">
              <InputField label="Hero Title" value={settings.hero_title} onChange={(v) => setSettings({...settings, hero_title: v})} placeholder="Welcome to Furniture Shop" />
              <InputField label="Hero Subtitle" value={settings.hero_subtitle} onChange={(v) => setSettings({...settings, hero_subtitle: v})} placeholder="Discover premium furniture for your dream home" />
              <InputField label="Hero Button Text" value={settings.hero_button_text} onChange={(v) => setSettings({...settings, hero_button_text: v})} placeholder="Shop Now" />
              <InputField label="Hero Button Link" value={settings.hero_button_link} onChange={(v) => setSettings({...settings, hero_button_link: v})} placeholder="/products" />
              <InputField label="Background Image URL" value={settings.hero_background_image} onChange={(v) => setSettings({...settings, hero_background_image: v})} placeholder="https://..." />
            </SettingCard>

            <SettingCard title="🖼️ CTA Banner Config" icon="🖼️">
              <InputField label="CTA Title" value={settings.cta_title} onChange={(v) => setSettings({...settings, cta_title: v})} placeholder="Transform Your Home Today" />
              <InputField label="CTA Subtitle" value={settings.cta_subtitle} onChange={(v) => setSettings({...settings, cta_subtitle: v})} placeholder="Get up to 30% off on selected items" />
              <InputField label="CTA Button Text" value={settings.cta_button_text} onChange={(v) => setSettings({...settings, cta_button_text: v})} placeholder="Shop Now" />
              <InputField label="CTA Button Link" value={settings.cta_button_link} onChange={(v) => setSettings({...settings, cta_button_link: v})} placeholder="/products" />
              <InputField label="CTA Banner Image URL" value={settings.cta_banner_image} onChange={(v) => setSettings({...settings, cta_banner_image: v})} placeholder="https://..." />
            </SettingCard>

            <SettingCard title="⭐ Featured Products Config" icon="⭐">
              <InputField label="Section Title" value={settings.featured_title} onChange={(v) => setSettings({...settings, featured_title: v})} placeholder="Featured Products" />
              <InputField label="Section Subtitle" value={settings.featured_subtitle} onChange={(v) => setSettings({...settings, featured_subtitle: v})} placeholder="Handpicked favorites for you" />
            </SettingCard>

            <SettingCard title="🆕 New Arrivals Config" icon="🆕">
              <InputField label="Section Title" value={settings.new_arrivals_title} onChange={(v) => setSettings({...settings, new_arrivals_title: v})} placeholder="New Arrivals" />
              <InputField label="Section Subtitle" value={settings.new_arrivals_subtitle} onChange={(v) => setSettings({...settings, new_arrivals_subtitle: v})} placeholder="Check out our latest additions" />
            </SettingCard>

            <SettingCard title="📧 Newsletter Config" icon="📧">
              <InputField label="Newsletter Title" value={settings.newsletter_title} onChange={(v) => setSettings({...settings, newsletter_title: v})} placeholder="Subscribe to Our Newsletter" />
              <InputField label="Newsletter Subtitle" value={settings.newsletter_subtitle} onChange={(v) => setSettings({...settings, newsletter_subtitle: v})} placeholder="Get the latest updates on new products" />
            </SettingCard>
          </div>
        );

      case 'banners':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-6 rounded-xl flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold">🎞️ Banner Management</h3>
                <p className="text-white/80 text-sm">Manage all banners and sliders</p>
              </div>
              <Link to="/admin/banners" className="bg-white text-orange-500 px-6 py-2 rounded-lg font-semibold hover:bg-gray-100 transition">
                ↗️ Full Manager
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-white p-6 rounded-xl border-2 border-dashed border-gray-200 text-center py-12">
                <div className="text-4xl mb-3">🎞️</div>
                <p className="font-medium mb-2">Homepage Banners</p>
                <p className="text-sm text-gray-500 mb-4">Manage main slider</p>
                <Link to="/admin/banners" className="text-[#8B5A2B] font-medium">Manage →</Link>
              </div>
              <div className="bg-white p-6 rounded-xl border-2 border-dashed border-gray-200 text-center py-12">
                <div className="text-4xl mb-3">📁</div>
                <p className="font-medium mb-2">Category Banners</p>
                <p className="text-sm text-gray-500 mb-4">Category page banners</p>
                <Link to="/admin/banners" className="text-[#8B5A2B] font-medium">Manage →</Link>
              </div>
              <div className="bg-white p-6 rounded-xl border-2 border-dashed border-gray-200 text-center py-12">
                <div className="text-4xl mb-3">🎁</div>
                <p className="font-medium mb-2">Promo Banners</p>
                <p className="text-sm text-gray-500 mb-4">Special offers</p>
                <Link to="/admin/banners" className="text-[#8B5A2B] font-medium">Manage →</Link>
              </div>
            </div>
          </div>
        );

      case 'pages':
        const cmsPagesList = cmsPages.length > 0 ? cmsPages : [
          { slug: 'privacy-policy', name: 'Privacy Policy', icon: '🔒', is_active: '1' },
          { slug: 'terms-conditions', name: 'Terms & Conditions', icon: '📝', is_active: '1' },
          { slug: 'refund-policy', name: 'Refund Policy', icon: '💵', is_active: '1' },
          { slug: 'shipping-policy', name: 'Shipping Policy', icon: '🚚', is_active: '1' },
          { slug: 'cookie-policy', name: 'Cookie Policy', icon: '🍪', is_active: '1' },
          { slug: 'faq', name: 'FAQ', icon: '❓', is_active: '1' },
          { slug: 'about', name: 'About Us', icon: 'ℹ️', is_active: '1' },
          { slug: 'contact', name: 'Contact Us', icon: '📞', is_active: '1' },
        ];

        if (editingPage) {
          return (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white p-6 rounded-xl flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold">📝 Edit: {editingPage.name}</h3>
                  <p className="text-white/80 text-sm">Use HTML tags for formatting</p>
                </div>
                <button onClick={() => setEditingPage(null)} className="bg-white text-teal-500 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100">
                  ← Back to Pages
                </button>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-100">
                <label className="block text-sm font-medium mb-2">Page Content (HTML)</label>
                <textarea 
                  className="w-full px-4 py-3 border rounded-lg font-mono text-sm" 
                  rows={20} 
                  value={pageContent}
                  onChange={(e) => setPageContent(e.target.value)}
                  placeholder="<h1>Your Title</h1><p>Your content here...</p>"
                />
                <div className="mt-4 flex gap-3">
                  <button 
                    onClick={handleSavePage} 
                    disabled={pageSaving}
                    className="bg-[#8B5A2B] text-white px-6 py-2 rounded-lg font-semibold hover:bg-[#6B4423] disabled:opacity-50"
                  >
                    {pageSaving ? 'Saving...' : '💾 Save Page'}
                  </button>
                  <button onClick={() => setEditingPage(null)} className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg font-semibold hover:bg-gray-300">
                    Cancel
                  </button>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-xl">
                <h4 className="font-semibold mb-2">Quick Formatting Tips:</h4>
                <div className="text-sm text-gray-600 space-y-1">
                  <code>&lt;h1&gt;Title&lt;/h1&gt;</code> - Main heading<br/>
                  <code>&lt;h2&gt;Subtitle&lt;/h2&gt;</code> - Section heading<br/>
                  <code>&lt;p&gt;Text&lt;/p&gt;</code> - Paragraph<br/>
                  <code>&lt;strong&gt;Bold&lt;/strong&gt;</code> - Bold text<br/>
                  <code>&lt;em&gt;Italic&lt;/em&gt;</code> - Italic text<br/>
                  <code>&lt;ul&gt;&lt;li&gt;Item&lt;/li&gt;&lt;/ul&gt;</code> - Bullet list<br/>
                  <code>&lt;a href="url"&gt;Link&lt;/a&gt;</code> - Hyperlink<br/>
                  <code>&lt;br/&gt;</code> - Line break
                </div>
              </div>
            </div>
          );
        }

        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white p-6 rounded-xl">
              <h3 className="text-xl font-bold">📄 CMS Pages</h3>
              <p className="text-white/80 text-sm">Manage all page content</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {cmsPagesList.map(page => (
                <div key={page.slug} className="bg-white p-5 rounded-xl border border-gray-100 hover:shadow-md transition">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-2xl">{page.icon}</span>
                    <button 
                      onClick={() => handleTogglePageActive(page)}
                      className={`px-2 py-1 text-xs rounded ${page.is_active === '1' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}
                    >
                      {page.is_active === '1' ? 'Active' : 'Inactive'}
                    </button>
                  </div>
                  <h4 className="font-semibold">{page.name}</h4>
                  <p className="text-gray-500 text-sm mb-3">/{page.slug}</p>
                  <div className="flex gap-2">
                    <Link to={`/${page.slug}`} target="_blank" className="flex-1 bg-gray-100 text-center py-2 rounded text-sm hover:bg-gray-200">View</Link>
                    <button onClick={() => handleEditPage(page)} className="flex-1 bg-[#8B5A2B] text-white py-2 rounded text-sm hover:bg-[#6B4423]">Edit</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'payment':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white p-6 rounded-xl">
              <h3 className="text-xl font-bold">💳 Payment Gateways</h3>
              <p className="text-white/80 text-sm">Configure payment methods</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <PaymentGateway 
                name="Stripe" 
                icon="💳" 
                enabled={settings.stripe_enabled} 
                onToggle={(v) => handleQuickToggle('stripe_enabled', v)}
              >
                <InputField label="Key" value={settings.stripe_key} onChange={(v) => setSettings({...settings, stripe_key: v})} />
                <InputField label="Secret" value={settings.stripe_secret} onChange={(v) => setSettings({...settings, stripe_secret: v})} type="password" />
              </PaymentGateway>
              
              <PaymentGateway 
                name="PayPal" 
                icon="🅿️" 
                enabled={settings.paypal_enabled} 
                onToggle={(v) => handleQuickToggle('paypal_enabled', v)}
              >
                <InputField label="Client ID" value={settings.paypal_client_id} onChange={(v) => setSettings({...settings, paypal_client_id: v})} />
                <InputField label="Secret" value={settings.paypal_secret} onChange={(v) => setSettings({...settings, paypal_secret: v})} type="password" />
                <SelectField label="Mode" value={settings.paypal_mode} onChange={(v) => setSettings({...settings, paypal_mode: v})}
                  options={[{value:'sandbox',label:'Sandbox'}, {value:'live',label:'Live'}]} />
              </PaymentGateway>

              <PaymentGateway 
                name="Cash on Delivery" 
                icon="💵" 
                enabled={settings.cod_enabled} 
                onToggle={(v) => handleQuickToggle('cod_enabled', v)}
              >
                <InputField label="COD Fee ($)" value={settings.cod_fee} onChange={(v) => setSettings({...settings, cod_fee: v})} />
                <InputField label="Min Order ($)" value={settings.cod_min_amount} onChange={(v) => setSettings({...settings, cod_min_amount: v})} />
              </PaymentGateway>

              <PaymentGateway 
                name="Bank Transfer" 
                icon="🏦" 
                enabled={settings.bank_transfer_enabled} 
                onToggle={(v) => handleQuickToggle('bank_transfer_enabled', v)}
              >
                <InputField label="Bank Details" value={settings.bank_details} onChange={(v) => setSettings({...settings, bank_details: v})} />
              </PaymentGateway>
            </div>
          </div>
        );

      case 'shipping':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white p-6 rounded-xl">
              <h3 className="text-xl font-bold">🚚 Shipping & Tax</h3>
              <p className="text-white/80 text-sm">Configure delivery and taxes</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SettingCard title="🚚 Shipping Rates" icon="🚚">
                <InputField label="Base Shipping ($)" value={settings.shipping_cost} onChange={(v) => setSettings({...settings, shipping_cost: v})} type="number" />
                <InputField label="Free Shipping Above ($)" value={settings.free_shipping_threshold} onChange={(v) => setSettings({...settings, free_shipping_threshold: v})} type="number" />
                <ToggleField label="Enable Free Shipping" value={settings.free_shipping_enabled} onChange={(v) => handleQuickToggle('free_shipping_enabled', v)} />
                <ToggleField label="Tax Included in Price" value={settings.tax_included} onChange={(v) => handleQuickToggle('tax_included', v)} />
                <ToggleField label="Standard Shipping" value={settings.enable_standard_shipping} onChange={(v) => handleQuickToggle('enable_standard_shipping', v)} />
                <ToggleField label="Express Shipping" value={settings.enable_express_shipping} onChange={(v) => handleQuickToggle('enable_express_shipping', v)} />
                <ToggleField label="Store Pickup" value={settings.enable_pickup} onChange={(v) => handleQuickToggle('enable_pickup', v)} />
                <ToggleField label="International" value={settings.enable_international} onChange={(v) => handleQuickToggle('enable_international', v)} />
              </SettingCard>
            </div>
          </div>
        );

      case 'email':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-blue-400 to-indigo-600 text-white p-6 rounded-xl">
              <h3 className="text-xl font-bold">✉️ Email Settings (SMTP)</h3>
              <p className="text-white/80 text-sm">Configure email server</p>
            </div>

            <SettingCard title="🖥️ SMTP Configuration" icon="🖥️">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField label="SMTP Host" value={settings.smtp_host} onChange={(v) => setSettings({...settings, smtp_host: v})} />
                <InputField label="SMTP Port" value={settings.smtp_port} onChange={(v) => setSettings({...settings, smtp_port: v})} />
                <InputField label="Username" value={settings.smtp_user} onChange={(v) => setSettings({...settings, smtp_user: v})} />
                <InputField label="Password" value={settings.smtp_password} onChange={(v) => setSettings({...settings, smtp_password: v})} type="password" />
                <InputField label="From Email" value={settings.smtp_from_email} onChange={(v) => setSettings({...settings, smtp_from_email: v})} type="email" />
                <InputField label="From Name" value={settings.smtp_from_name} onChange={(v) => setSettings({...settings, smtp_from_name: v})} />
                <SelectField label="Encryption" value={settings.smtp_encryption} onChange={(v) => setSettings({...settings, smtp_encryption: v})}
                  options={[{value:'',label:'None'}, {value:'ssl',label:'SSL'}, {value:'tls',label:'TLS'}]} />
                <div className="flex gap-2">
                  <button className="flex-1 bg-blue-500 text-white py-2 rounded hover:bg-blue-600">Test Email</button>
                </div>
              </div>
            </SettingCard>

            <SettingCard title="📧 Email Templates" icon="📧">
              <ToggleField label="Order Confirmation to Customer" value={settings.email_order_confirm} onChange={(v) => handleQuickToggle('email_order_confirm', v)} />
              <ToggleField label="New Order Notification to Admin" value={settings.email_admin_notification} onChange={(v) => handleQuickToggle('email_admin_notification', v)} />
              <ToggleField label="Shipping Notification" value={settings.email_shipping} onChange={(v) => handleQuickToggle('email_shipping', v)} />
              <ToggleField label="Order Delivered" value={settings.email_delivered} onChange={(v) => handleQuickToggle('email_delivered', v)} />
              <ToggleField label="Password Reset" value={settings.email_password_reset} onChange={(v) => handleQuickToggle('email_password_reset', v)} />
              <ToggleField label="Promotion Emails" value={settings.email_promotions} onChange={(v) => handleQuickToggle('email_promotions', v)} />
            </SettingCard>

            <SettingCard title="🧪 Test Email" icon="🧪">
              <InputField label="Test Email Address" value={settings.test_email} onChange={(v) => setSettings({...settings, test_email: v})} placeholder="your@email.com" />
              <button 
                onClick={async () => {
                  if (!settings.test_email) {
                    alert('Please enter a test email address');
                    return;
                  }
                  try {
                    const token = localStorage.getItem('token');
                    await fetch(getApiUrl('/admin/test-email'), {
                      method: 'POST',
                      headers: { 
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                      },
                      body: JSON.stringify({ email: settings.test_email })
                    });
                    alert('Test email sent! Check your inbox or logs.');
                  } catch (err) {
                    alert('Failed to send test email');
                  }
                }}
                className="w-full bg-green-500 text-white py-2 rounded hover:bg-green-600"
              >
                📧 Send Test Email
              </button>
            </SettingCard>
          </div>
        );

      case 'social':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-6 rounded-xl">
              <h3 className="text-xl font-bold">📱 Social Media Links</h3>
              <p className="text-white/80 text-sm">Connect your social profiles</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { key: 'facebook_url', label: 'Facebook', icon: '📘', color: '#1877F2' },
                { key: 'instagram_url', label: 'Instagram', icon: '📸', color: '#E4405F' },
                { key: 'twitter_url', label: 'Twitter', icon: '🐦', color: '#1DA1F2' },
                { key: 'youtube_url', label: 'YouTube', icon: '📺', color: '#FF0000' },
                { key: 'linkedin_url', label: 'LinkedIn', icon: '💼', color: '#0A66C2' },
                { key: 'pinterest_url', label: 'Pinterest', icon: '📌', color: '#BD081C' },
                { key: 'tiktok_url', label: 'TikTok', icon: '🎵', color: '#000000' },
                { key: 'whatsapp_url', label: 'WhatsApp', icon: '💬', color: '#25D366' },
                { key: 'snapchat_url', label: 'Snapchat', icon: '👻', color: '#FFFC00' },
                { key: 'reddit_url', label: 'Reddit', icon: '🤖', color: '#FF4500' },
              ].map(social => (
                <div key={social.key} className="bg-white p-4 rounded-xl border border-gray-100">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">{social.icon}</span>
                    <span className="font-medium">{social.label}</span>
                  </div>
                  <input
                    type="url"
                    value={settings[social.key] || ''}
                    onChange={(e) => {
                      setSettings({ ...settings, [social.key]: e.target.value });
                    }}
                    className="w-full px-4 py-2 border rounded-lg text-sm"
                    placeholder={`https://${social.label.toLowerCase()}.com/...`}
                  />
                </div>
              ))}
            </div>
          </div>
        );

      case 'seo':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-violet-600 to-purple-600 text-white p-6 rounded-xl">
              <h3 className="text-xl font-bold">🔍 SEO & Analytics</h3>
              <p className="text-white/80 text-sm">Search engine optimization settings</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SettingCard title="🔎 Meta Tags (Global)" icon="🔎">
                <InputField label="Homepage Title" value={settings.home_meta_title} onChange={(v) => setSettings({...settings, home_meta_title: v})} />
                <InputField label="Homepage Description" value={settings.home_meta_description} onChange={(v) => setSettings({...settings, home_meta_description: v})} />
                <InputField label="Global Keywords" value={settings.meta_keywords} onChange={(v) => setSettings({...settings, meta_keywords: v})} />
                <ToggleField label="Canonical URLs" value={settings.use_canonical_urls} onChange={(v) => handleQuickToggle('use_canonical_urls', v)} />
              </SettingCard>

              <SettingCard title="📱 Open Graph & Twitter" icon="📱">
                <InputField label="OG Image URL" value={settings.og_image} onChange={(v) => setSettings({...settings, og_image: v})} placeholder="https://example.com/image.jpg" />
                <InputField label="OG Title" value={settings.og_title} onChange={(v) => setSettings({...settings, og_title: v})} />
                <InputField label="OG Description" value={settings.og_description} onChange={(v) => setSettings({...settings, og_description: v})} />
                <SelectField label="Twitter Card Type" value={settings.twitter_card_type} onChange={(v) => setSettings({...settings, twitter_card_type: v})}
                  options={[{value:'summary',label:'Summary'}, {value:'summary_large_image',label:'Summary Large Image'}]} />
              </SettingCard>

              <SettingCard title="📊 Google Analytics 4" icon="📊">
                <InputField label="GA4 Measurement ID" value={settings.ga4_measurement_id} onChange={(v) => setSettings({...settings, ga4_measurement_id: v})} placeholder="G-XXXXXXXXXX" />
                <InputField label="GA4 API Secret" value={settings.ga4_api_secret} onChange={(v) => setSettings({...settings, ga4_api_secret: v})} type="password" />
                <ToggleField label="GA4 Enabled" value={settings.ga4_enabled} onChange={(v) => handleQuickToggle('ga4_enabled', v)} />
                <ToggleField label="Track Events" value={settings.ga_track_events} onChange={(v) => handleQuickToggle('ga_track_events', v)} />
                <ToggleField label="Track Outbound Links" value={settings.ga_track_outbound} onChange={(v) => handleQuickToggle('ga_track_outbound', v)} />
              </SettingCard>

              <SettingCard title="🔍 Google Search Console" icon="🔍">
                <InputField label="Verification Code" value={settings.google_search_console} onChange={(v) => setSettings({...settings, google_search_console: v})} placeholder="google-site-verification: XXXXXX" />
                <InputField label="Bing Verification" value={settings.bing_webmaster} onChange={(v) => setSettings({...settings, bing_webmaster: v})} />
                <InputField label="Yandex Verification" value={settings.yandex_verification} onChange={(v) => setSettings({...settings, yandex_verification: v})} />
              </SettingCard>

              <SettingCard title="📘 Facebook Pixel & Chat" icon="📘">
                <InputField label="Pixel ID" value={settings.facebook_pixel_id} onChange={(v) => setSettings({...settings, facebook_pixel_id: v})} />
                <ToggleField label="Pixel Enabled" value={settings.facebook_pixel_enabled} onChange={(v) => handleQuickToggle('facebook_pixel_enabled', v)} />
                <InputField label="Facebook Chat ID" value={settings.facebook_chat_id} onChange={(v) => setSettings({...settings, facebook_chat_id: v})} />
                <ToggleField label="Enable Chat" value={settings.facebook_chat_enabled} onChange={(v) => handleQuickToggle('facebook_chat_enabled', v)} />
              </SettingCard>

              <SettingCard title="💬 Live Chat & WhatsApp" icon="💬">
                <ToggleField label="Enable WhatsApp Chat" value={settings.whatsapp_chat_enabled} onChange={(v) => handleQuickToggle('whatsapp_chat_enabled', v)} />
                <InputField label="WhatsApp Number" value={settings.whatsapp_number} onChange={(v) => setSettings({...settings, whatsapp_number: v})} placeholder="+1234567890" />
                <InputField label="WhatsApp Message" value={settings.whatsapp_message} onChange={(v) => setSettings({...settings, whatsapp_message: v})} placeholder="Hello! How can we help?" />
                <ToggleField label="Enable Live Chat" value={settings.livechat_enabled} onChange={(v) => handleQuickToggle('livechat_enabled', v)} />
              </SettingCard>

              <SettingCard title="🔗 Canonical & Sitemap" icon="🔗">
                <ToggleField label="Auto Canonical URLs" value={settings.auto_canonical} onChange={(v) => handleQuickToggle('auto_canonical', v)} />
                <ToggleField label="XML Sitemap Enabled" value={settings.sitemap_enabled} onChange={(v) => handleQuickToggle('sitemap_enabled', v)} />
                <InputField label="Sitemap URL" value={settings.sitemap_url} onChange={(v) => setSettings({...settings, sitemap_url: v})} placeholder="/sitemap.xml" />
              </SettingCard>

              <SettingCard title="🌐 Advanced SEO" icon="🌐">
                <ToggleField label="Use SSL/HTTPS" value={settings.force_ssl} onChange={(v) => handleQuickToggle('force_ssl', v)} />
                <ToggleField label="WWW Redirect" value={settings.www_redirect} onChange={(v) => handleQuickToggle('www_redirect', v)} />
                <SelectField label="URL Structure" value={settings.url_structure} onChange={(v) => setSettings({...settings, url_structure: v})}
                  options={[{value:'slug',label:'Product Name Slug'}, {value:'id',label:'Product ID'}, {value:'category-slug',label:'Category/Product'}]} />
                <ToggleField label="Trailing Slash" value={settings.trailing_slash} onChange={(v) => handleQuickToggle('trailing_slash', v)} />
              </SettingCard>

              <SettingCard title="📝 Robots & Indexing" icon="📝">
                <ToggleField label="Allow Indexing" value={settings.allow_indexing} onChange={(v) => handleQuickToggle('allow_indexing', v)} />
                <ToggleField label="Allow Sitemap" value={settings.allow_sitemap} onChange={(v) => handleQuickToggle('allow_sitemap', v)} />
                <InputField label="Robots.txt Content" value={settings.robots_txt} onChange={(v) => setSettings({...settings, robots_txt: v})} />
              </SettingCard>

              <SettingCard title="📦 Structured Data (JSON-LD)" icon="📦">
                <ToggleField label="Enable Schema.org" value={settings.schema_enabled} onChange={(v) => handleQuickToggle('schema_enabled', v)} />
                <ToggleField label="Organization Schema" value={settings.schema_organization} onChange={(v) => handleQuickToggle('schema_organization', v)} />
                <ToggleField label="Product Schema" value={settings.schema_product} onChange={(v) => handleQuickToggle('schema_product', v)} />
                <ToggleField label="Breadcrumb Schema" value={settings.schema_breadcrumb} onChange={(v) => handleQuickToggle('schema_breadcrumb', v)} />
              </SettingCard>

              <SettingCard title="📱 PWA (Progressive Web App)" icon="📱">
                <ToggleField label="Enable PWA" value={settings.pwa_enabled} onChange={(v) => handleQuickToggle('pwa_enabled', v)} />
                <InputField label="App Name" value={settings.pwa_name} onChange={(v) => setSettings({...settings, pwa_name: v})} placeholder="Furniture Shop" />
                <InputField label="App Short Name" value={settings.pwa_short_name} onChange={(v) => setSettings({...settings, pwa_short_name: v})} placeholder="Furniture" />
                <InputField label="App Theme Color" value={settings.pwa_theme_color} onChange={(v) => setSettings({...settings, pwa_theme_color: v})} placeholder="#8B5A2B" />
                <InputField label="Background Color" value={settings.pwa_bg_color} onChange={(v) => setSettings({...settings, pwa_bg_color: v})} placeholder="#FFFFFF" />
                <InputField label="App Icon URL" value={settings.pwa_icon} onChange={(v) => setSettings({...settings, pwa_icon: v})} placeholder="https://example.com/icon.png" />
                <InputField label="Splash Screen URL" value={settings.pwa_splash} onChange={(v) => setSettings({...settings, pwa_splash: v})} placeholder="https://example.com/splash.png" />
              </SettingCard>

              <SettingCard title="🗺️ Local SEO" icon="🗺️">
                <InputField label="Business Name" value={settings.local_business_name} onChange={(v) => setSettings({...settings, local_business_name: v})} />
                <InputField label="Address" value={settings.local_address} onChange={(v) => setSettings({...settings, local_address: v})} />
                <InputField label="City" value={settings.local_city} onChange={(v) => setSettings({...settings, local_city: v})} />
                <InputField label="State" value={settings.local_state} onChange={(v) => setSettings({...settings, local_state: v})} />
                <InputField label="Zip Code" value={settings.local_zip} onChange={(v) => setSettings({...settings, local_zip: v})} />
                <InputField label="Country" value={settings.local_country} onChange={(v) => setSettings({...settings, local_country: v})} />
                <InputField label="Latitude" value={settings.local_lat} onChange={(v) => setSettings({...settings, local_lat: v})} />
                <InputField label="Longitude" value={settings.local_lng} onChange={(v) => setSettings({...settings, local_lng: v})} />
                <InputField label="Phone" value={settings.local_phone} onChange={(v) => setSettings({...settings, local_phone: v})} />
                <InputField label="Price Range" value={settings.local_price} onChange={(v) => setSettings({...settings, local_price: v})} placeholder="$$" />
              </SettingCard>

              <SettingCard title="🎯 Remarketing & Conversion" icon="🎯">
                <ToggleField label="Google Ads Conversion" value={settings.google_ads_enabled} onChange={(v) => handleQuickToggle('google_ads_enabled', v)} />
                <InputField label="Conversion ID" value={settings.google_ads_conversion_id} onChange={(v) => setSettings({...settings, google_ads_conversion_id: v})} />
                <InputField label="Conversion Label" value={settings.google_ads_conversion_label} onChange={(v) => setSettings({...settings, google_ads_conversion_label: v})} />
                <ToggleField label="TikTok Pixel" value={settings.tiktok_pixel_enabled} onChange={(v) => handleQuickToggle('tiktok_pixel_enabled', v)} />
                <InputField label="TikTok Pixel ID" value={settings.tiktok_pixel_id} onChange={(v) => setSettings({...settings, tiktok_pixel_id: v})} />
                <ToggleField label="Pinterest Tag" value={settings.pinterest_enabled} onChange={(v) => handleQuickToggle('pinterest_enabled', v)} />
                <InputField label="Pinterest Tag ID" value={settings.pinterest_tag_id} onChange={(v) => setSettings({...settings, pinterest_tag_id: v})} />
              </SettingCard>

              <SettingCard title="🔔 Push Notifications" icon="🔔">
                <ToggleField label="Enable Push" value={settings.push_enabled} onChange={(v) => handleQuickToggle('push_enabled', v)} />
                <InputField label="VAPID Public Key" value={settings.vapid_public_key} onChange={(v) => setSettings({...settings, vapid_public_key: v})} />
                <ToggleField label="Order Notifications" value={settings.push_order_notifications} onChange={(v) => handleQuickToggle('push_order_notifications', v)} />
                <ToggleField label="Promo Notifications" value={settings.push_promo_notifications} onChange={(v) => handleQuickToggle('push_promo_notifications', v)} />
              </SettingCard>

              <SettingCard title="🎨 Custom Scripts" icon="🎨">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Custom CSS</label>
                  <textarea 
                    value={settings.custom_css || ''} 
                    onChange={(e) => setSettings({...settings, custom_css: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg text-xs font-mono" 
                    rows={4}
                    placeholder=".my-class { color: red; }"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Custom JavaScript (Head)</label>
                  <textarea 
                    value={settings.custom_js_head || ''} 
                    onChange={(e) => setSettings({...settings, custom_js_head: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg text-xs font-mono" 
                    rows={3}
                    placeholder="<script>console.log('test');</script>"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Custom JavaScript (Body)</label>
                  <textarea 
                    value={settings.custom_js_body || ''} 
                    onChange={(e) => setSettings({...settings, custom_js_body: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg text-xs font-mono" 
                    rows={3}
                    placeholder="<script>console.log('loaded');</script>"
                  />
                </div>
              </SettingCard>
            </div>
          </div>
        );

      case 'language':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white p-6 rounded-xl">
              <h3 className="text-xl font-bold">🌍 Multi-Language Settings</h3>
              <p className="text-white/80 text-sm">Configure website languages</p>
            </div>

            <SettingCard title="🌐 Enable Languages" icon="🌐">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {languages.map(lang => (
                  <div key={lang.code} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                    <span className="text-xl">{lang.flag}</span>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{lang.name}</p>
                      <p className="text-xs text-gray-500">{lang.code.toUpperCase()}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings[`lang_${lang.code}_enabled`] ?? true}
                      onChange={(e) => setSettings({...settings, [`lang_${lang.code}_enabled`]: e.target.checked})}
                      className="w-4 h-4 text-[#8B5A2B] rounded"
                    />
                  </div>
                ))}
              </div>
            </SettingCard>

            <SettingCard title="⚙️ Language Settings" icon="⚙️">
              <SelectField label="Default Language" value={settings.default_language} onChange={(v) => setSettings({...settings, default_language: v})}
                options={languages.map(l => ({value:l.code, label:l.name}))} />
              <SelectField label="RTL Support" value={settings.rtl_support} onChange={(v) => setSettings({...settings, rtl_support: v})}
                options={[{value:'auto',label:'Auto'}, {value:'ltr',label:'LTR Only'}, {value:'rtl',label:'RTL Languages'}]} />
              <ToggleField label="Language Switcher" value={settings.show_language_switcher} onChange={(v) => handleQuickToggle('show_language_switcher', v)} />
            </SettingCard>

            <SettingCard title="📝 Translation Strings" icon="📝">
              <p className="text-sm text-gray-500 mb-3">Coming soon - Manual translation editor</p>
              <button className="bg-[#8B5A2B] text-white px-4 py-2 rounded-lg text-sm">Export Translations</button>
            </SettingCard>
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-6 rounded-xl">
              <h3 className="text-xl font-bold">🔔 Notification Settings</h3>
              <p className="text-white/80 text-sm">Configure alerts and notifications</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SettingCard title="📧 Email Notifications" icon="📧">
                <ToggleField label="New Order" value={settings.notify_new_order} onChange={(v) => handleQuickToggle('notify_new_order', v)} />
                <ToggleField label="Order Status Change" value={settings.notify_order_status} onChange={(v) => handleQuickToggle('notify_order_status', v)} />
                <ToggleField label="Payment Received" value={settings.notify_payment} onChange={(v) => handleQuickToggle('notify_payment', v)} />
                <ToggleField label="New Registration" value={settings.notify_registration} onChange={(v) => handleQuickToggle('notify_registration', v)} />
                <ToggleField label="Low Stock Alert" value={settings.notify_low_stock} onChange={(v) => handleQuickToggle('notify_low_stock', v)} />
              </SettingCard>

              <SettingCard title="🔔 Push Notifications" icon="🔔">
                <ToggleField label="Enable Push" value={settings.push_enabled} onChange={(v) => handleQuickToggle('push_enabled', v)} />
                <InputField label="FCM Server Key" value={settings.fcm_server_key} onChange={(v) => setSettings({...settings, fcm_server_key: v})} />
                <ToggleField label="Browser Notifications" value={settings.browser_notifications} onChange={(v) => handleQuickToggle('browser_notifications', v)} />
              </SettingCard>

              <SettingCard title="📱 SMS Notifications (Coming Soon)" icon="📱">
                <ToggleField label="Enable SMS" value={settings.sms_enabled} onChange={(v) => handleQuickToggle('sms_enabled', v)} />
                <InputField label="SMS API Key" value={settings.sms_api_key} onChange={(v) => setSettings({...settings, sms_api_key: v})} />
              </SettingCard>
            </div>

            <Link to="/admin/notifications" className="block text-center text-[#8B5A2B] font-medium hover:underline">
              ↗️ Manage Notifications →
            </Link>
          </div>
        );

      case 'users':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-6 rounded-xl">
              <h3 className="text-xl font-bold">👥 User Roles & Permissions</h3>
              <p className="text-white/80 text-sm">Manage user access control</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { name: 'Super Admin', key: 'super_admin', color: 'bg-red-100 text-red-700' },
                { name: 'Admin', key: 'admin', color: 'bg-purple-100 text-purple-700' },
                { name: 'Manager', key: 'manager', color: 'bg-blue-100 text-blue-700' },
                { name: 'Support', key: 'support', color: 'bg-green-100 text-green-700' },
                { name: 'Customer', key: 'customer', color: 'bg-gray-100 text-gray-700' },
              ].map(role => (
                <div key={role.key} className="bg-white p-5 rounded-xl border border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${role.color}`}>{role.name}</span>
                    <span className="text-2xl">👤</span>
                  </div>
                  <p className="text-gray-500 text-sm mb-2">{userRoles[role.key]} {userRoles[role.key] === 1 ? 'user' : 'users'}</p>
                  <button className="text-[#8B5A2B] text-sm font-medium">Manage Permissions →</button>
                </div>
              ))}
            </div>

            <SettingCard title="⚙️ Permissions Config" icon="⚙️">
              <div className="space-y-2">
                {['Manage Products', 'Manage Orders', 'Manage Users', 'Manage Settings', 'View Analytics', 'Manage Banners'].map(perm => (
                  <div key={perm} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm">{perm}</span>
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-[#8B5A2B] rounded" />
                  </div>
                ))}
              </div>
            </SettingCard>
          </div>
        );

      case 'security':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white p-6 rounded-xl">
              <h3 className="text-xl font-bold">🔒 Security Settings</h3>
              <p className="text-white/80 text-sm">Protect your website</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SettingCard title="🔐 Authentication" icon="🔐">
                <ToggleField label="Force HTTPS" value={settings.force_https} onChange={(v) => handleQuickToggle('force_https', v)} />
                <ToggleField label="2FA for Admins" value={settings.require_2fa} onChange={(v) => handleQuickToggle('require_2fa', v)} />
                <ToggleField label="Email Verification" value={settings.require_email_verification} onChange={(v) => handleQuickToggle('require_email_verification', v)} />
                <InputField label="Session Timeout (min)" value={settings.session_timeout} onChange={(v) => setSettings({...settings, session_timeout: v})} />
              </SettingCard>

              <SettingCard title="🛡️ Protection" icon="🛡️">
                <ToggleField label="Enable Firewall" value={settings.firewall_enabled} onChange={(v) => handleQuickToggle('firewall_enabled', v)} />
                <ToggleField label="Rate Limiting" value={settings.rate_limiting} onChange={(v) => handleQuickToggle('rate_limiting', v)} />
                <ToggleField label="Captcha on Login" value={settings.captcha_enabled} onChange={(v) => handleQuickToggle('captcha_enabled', v)} />
                <ToggleField label="IP Blocking" value={settings.ip_blocking} onChange={(v) => handleQuickToggle('ip_blocking', v)} />
              </SettingCard>

              <SettingCard title="⚠️ Content Security" icon="⚠️">
                <ToggleField label="Moderate Reviews" value={settings.moderate_reviews} onChange={(v) => handleQuickToggle('moderate_reviews', v)} />
                <ToggleField label="Approve Comments" value={settings.approve_comments} onChange={(v) => handleQuickToggle('approve_comments', v)} />
                <ToggleField label="Block Bad Words" value={settings.block_bad_words} onChange={(v) => handleQuickToggle('block_bad_words', v)} />
              </SettingCard>

              <SettingCard title="📝 Audit Logs" icon="📝">
                <ToggleField label="Log All Activities" value={settings.audit_logs} onChange={(v) => handleQuickToggle('audit_logs', v)} />
                <InputField label="Log Retention (days)" value={settings.log_retention} onChange={(v) => setSettings({...settings, log_retention: v})} />
                <button className="w-full mt-2 bg-gray-100 text-gray-700 py-2 rounded hover:bg-gray-200">View Audit Logs</button>
              </SettingCard>
            </div>
          </div>
        );

      case 'backup':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-6 rounded-xl">
              <h3 className="text-xl font-bold">💾 Backup & Restore</h3>
              <p className="text-white/80 text-sm">Data management and recovery</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-white p-6 rounded-xl border border-gray-100 text-center">
                <div className="text-4xl mb-3">📤</div>
                <h4 className="font-semibold mb-2">Export Database</h4>
                <p className="text-gray-500 text-sm mb-4">Download full database backup</p>
                <button onClick={handleExportDatabase} className="bg-blue-500 text-white px-4 py-2 rounded w-full hover:bg-blue-600">Export SQL</button>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-100 text-center">
                <div className="text-4xl mb-3">📥</div>
                <h4 className="font-semibold mb-2">Import Database</h4>
                <p className="text-gray-500 text-sm mb-4">Restore from backup file</p>
                <input type="file" accept=".sql" onChange={(e) => setImportFile(e.target.files[0])} className="mb-2 text-sm" />
                <button onClick={handleImportSql} disabled={backupLoading} className="bg-green-500 text-white px-4 py-2 rounded w-full hover:bg-green-600 disabled:opacity-50">
                  {backupLoading ? 'Importing...' : 'Import SQL'}
                </button>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-100 text-center">
                <div className="text-4xl mb-3">📦</div>
                <h4 className="font-semibold mb-2">Export Products</h4>
                <p className="text-gray-500 text-sm mb-4">Export products to CSV/JSON</p>
                <div className="flex gap-2">
                  <button onClick={() => handleExportProducts('csv')} className="flex-1 bg-purple-500 text-white px-2 py-2 rounded hover:bg-purple-600 text-sm">CSV</button>
                  <button onClick={() => handleExportProducts('json')} className="flex-1 bg-purple-500 text-white px-2 py-2 rounded hover:bg-purple-600 text-sm">JSON</button>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-100 text-center">
                <div className="text-4xl mb-3">🔄</div>
                <h4 className="font-semibold mb-2">Create Backup</h4>
                <p className="text-gray-500 text-sm mb-4">Create new database backup</p>
                <button onClick={handleCreateBackup} disabled={backupLoading} className="bg-orange-500 text-white px-4 py-2 rounded w-full hover:bg-orange-600 disabled:opacity-50">
                  {backupLoading ? 'Creating...' : 'Create Now'}
                </button>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-100 text-center">
                <div className="text-4xl mb-3">☁️</div>
                <h4 className="font-semibold mb-2">Cloud Backup</h4>
                <p className="text-gray-500 text-sm mb-4">Backup to cloud storage</p>
                <button onClick={handleCloudBackup} disabled={backupLoading} className="bg-cyan-500 text-white px-4 py-2 rounded w-full hover:bg-cyan-600 disabled:opacity-50">
                  {backupLoading ? 'Uploading...' : 'Upload Now'}
                </button>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-100 text-center">
                <div className="text-4xl mb-3">🗑️</div>
                <h4 className="font-semibold mb-2">Clear Data</h4>
                <p className="text-gray-500 text-sm mb-4">Reset or clear site data</p>
                <button onClick={handleClearCache} className="bg-yellow-500 text-white px-2 py-2 rounded w-full mb-2 hover:bg-yellow-600 text-sm">Clear Cache</button>
                <button onClick={handleClearData} className="bg-red-500 text-white px-2 py-2 rounded w-full hover:bg-red-600 text-sm">Clear All Data</button>
              </div>
            </div>

            <SettingCard title="📅 Backup Schedule" icon="📅">
              <SelectField label="Auto Backup Frequency" value={settings.backup_frequency} onChange={(v) => setSettings({...settings, backup_frequency: v})}
                options={[{value:'daily',label:'Daily'}, {value:'weekly',label:'Weekly'}, {value:'monthly',label:'Monthly'}]} />
              <InputField label="Keep Last N Backups" value={settings.backup_retention} onChange={(v) => setSettings({...settings, backup_retention: v})} type="number" />
              <InputField label="Cloud Backup Folder Path" value={settings.cloud_backup_path} onChange={(v) => setSettings({...settings, cloud_backup_path: v})} placeholder="/path/to/cloud/folder" />
            </SettingCard>

            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-semibold text-lg">📂 Available Backups</h4>
                <button onClick={fetchBackups} className="text-sm text-[#8B5A2B] hover:underline">Refresh</button>
              </div>
              {backups.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No backups found</p>
              ) : (
                <div className="space-y-2">
                  {backups.map((backup, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{backup.name}</p>
                        <p className="text-sm text-gray-500">{(backup.size / 1024).toFixed(1)} KB • {new Date(backup.created * 1000).toLocaleString()}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleDownloadBackup(backup.name)} className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600">Download</button>
                        <button onClick={() => handleDeleteBackup(backup.name)} className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600">Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );

      case 'api':
        const handleGenerateApiKey = async () => {
          const newKey = 'fs_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
          const newSecret = Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2);
          setSettings({...settings, api_key: newKey, api_secret: newSecret});
          alert('API Key generated! Click Save to store it.');
        };

        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-gray-600 to-gray-800 text-white p-6 rounded-xl">
              <h3 className="text-xl font-bold">🔗 API Settings</h3>
              <p className="text-white/80 text-sm">Configure API access and integrations</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <SettingCard title="🔑 API Keys" icon="🔑">
                <InputField label="API Key" value={settings.api_key} onChange={(v) => setSettings({...settings, api_key: v})} placeholder="fs_xxxxx..." />
                <InputField label="API Secret" value={settings.api_secret} onChange={(v) => setSettings({...settings, api_secret: v})} type="password" placeholder="secret_xxxxx..." />
                <button onClick={handleGenerateApiKey} className="w-full bg-[#8B5A2B] text-white px-4 py-2 rounded mt-2 hover:bg-[#6B4423]">
                  🔄 Generate New Key
                </button>
              </SettingCard>

              <SettingCard title="🌐 REST API" icon="🌐">
                <ToggleField label="Enable REST API" value={settings.rest_api_enabled} onChange={(v) => handleQuickToggle('rest_api_enabled', v)} />
                <InputField label="Rate Limit (per min)" value={settings.api_rate_limit} onChange={(v) => setSettings({...settings, api_rate_limit: v})} placeholder="60" />
                <InputField label="Webhook URL" value={settings.webhook_url} onChange={(v) => setSettings({...settings, webhook_url: v})} placeholder="https://..." />
                <InputField label="API Version" value={settings.api_version} onChange={(v) => setSettings({...settings, api_version: v})} placeholder="v1" />
              </SettingCard>

              <SettingCard title="🛒 E-commerce Platforms" icon="🛒">
                <ToggleField label="WooCommerce Sync" value={settings.woocommerce_enabled} onChange={(v) => handleQuickToggle('woocommerce_enabled', v)} />
                {settings.woocommerce_enabled && (
                  <>
                    <InputField label="WooCommerce URL" value={settings.woocommerce_url} onChange={(v) => setSettings({...settings, woocommerce_url: v})} placeholder="https://store.com/wp-json/wc/v3" />
                    <InputField label="Consumer Key" value={settings.woocommerce_key} onChange={(v) => setSettings({...settings, woocommerce_key: v})} />
                    <InputField label="Consumer Secret" value={settings.woocommerce_secret} onChange={(v) => setSettings({...settings, woocommerce_secret: v})} type="password" />
                  </>
                )}
                <ToggleField label="Shopify Sync" value={settings.shopify_enabled} onChange={(v) => handleQuickToggle('shopify_enabled', v)} />
                {settings.shopify_enabled && (
                  <>
                    <InputField label="Shopify Store" value={settings.shopify_store} onChange={(v) => setSettings({...settings, shopify_store: v})} placeholder="yourstore.myshopify.com" />
                    <InputField label="API Key" value={settings.shopify_api_key} onChange={(v) => setSettings({...settings, shopify_api_key: v})} />
                    <InputField label="Access Token" value={settings.shopify_token} onChange={(v) => setSettings({...settings, shopify_token: v})} type="password" />
                  </>
                )}
              </SettingCard>

              <SettingCard title="📦 Shipping Carriers" icon="📦">
                <ToggleField label="FedEx" value={settings.fedex_enabled} onChange={(v) => handleQuickToggle('fedex_enabled', v)} />
                {settings.fedex_enabled && (
                  <>
                    <InputField label="FedEx API Key" value={settings.fedex_key} onChange={(v) => setSettings({...settings, fedex_key: v})} />
                    <InputField label="FedEx Secret" value={settings.fedex_secret} onChange={(v) => setSettings({...settings, fedex_secret: v})} type="password" />
                  </>
                )}
                <ToggleField label="DHL" value={settings.dhl_enabled} onChange={(v) => handleQuickToggle('dhl_enabled', v)} />
                {settings.dhl_enabled && (
                  <>
                    <InputField label="DHL API Key" value={settings.dhl_key} onChange={(v) => setSettings({...settings, dhl_key: v})} />
                    <InputField label="DHL Secret" value={settings.dhl_secret} onChange={(v) => setSettings({...settings, dhl_secret: v})} type="password" />
                  </>
                )}
                <ToggleField label="UPS" value={settings.ups_enabled} onChange={(v) => handleQuickToggle('ups_enabled', v)} />
                {settings.ups_enabled && (
                  <>
                    <InputField label="UPS API Key" value={settings.ups_key} onChange={(v) => setSettings({...settings, ups_key: v})} />
                    <InputField label="UPS Secret" value={settings.ups_secret} onChange={(v) => setSettings({...settings, ups_secret: v})} type="password" />
                  </>
                )}
              </SettingCard>

              <SettingCard title="💬 Communication APIs" icon="💬">
                <ToggleField label="Twilio SMS" value={settings.twilio_enabled} onChange={(v) => handleQuickToggle('twilio_enabled', v)} />
                {settings.twilio_enabled && (
                  <>
                    <InputField label="Account SID" value={settings.twilio_sid} onChange={(v) => setSettings({...settings, twilio_sid: v})} />
                    <InputField label="Auth Token" value={settings.twilio_token} onChange={(v) => setSettings({...settings, twilio_token: v})} type="password" />
                    <InputField label="Phone Number" value={settings.twilio_phone} onChange={(v) => setSettings({...settings, twilio_phone: v})} placeholder="+1234567890" />
                  </>
                )}
                <ToggleField label="WhatsApp Business" value={settings.whatsapp_api_enabled} onChange={(v) => handleQuickToggle('whatsapp_api_enabled', v)} />
                {settings.whatsapp_api_enabled && (
                  <>
                    <InputField label="WhatsApp Token" value={settings.whatsapp_token} onChange={(v) => setSettings({...settings, whatsapp_token: v})} type="password" />
                    <InputField label="Phone ID" value={settings.whatsapp_phone_id} onChange={(v) => setSettings({...settings, whatsapp_phone_id: v})} />
                  </>
                )}
              </SettingCard>

              <SettingCard title="📊 Analytics & Marketing" icon="📊">
                <ToggleField label="Google Ads" value={settings.google_ads_api_enabled} onChange={(v) => handleQuickToggle('google_ads_api_enabled', v)} />
                {settings.google_ads_api_enabled && (
                  <InputField label="Developer Token" value={settings.google_ads_token} onChange={(v) => setSettings({...settings, google_ads_token: v})} type="password" />
                )}
                <ToggleField label="Mailchimp" value={settings.mailchimp_enabled} onChange={(v) => handleQuickToggle('mailchimp_enabled', v)} />
                {settings.mailchimp_enabled && (
                  <>
                    <InputField label="API Key" value={settings.mailchimp_key} onChange={(v) => setSettings({...settings, mailchimp_key: v})} />
                    <InputField label="List ID" value={settings.mailchimp_list} onChange={(v) => setSettings({...settings, mailchimp_list: v})} />
                  </>
                )}
                <ToggleField label="SMS Marketing" value={settings.sms_marketing_enabled} onChange={(v) => handleQuickToggle('sms_marketing_enabled', v)} />
              </SettingCard>

              <SettingCard title="💳 Payment Gateways (API)" icon="💳">
                <ToggleField label="Stripe Connect" value={settings.stripe_connect_enabled} onChange={(v) => handleQuickToggle('stripe_connect_enabled', v)} />
                {settings.stripe_connect_enabled && (
                  <InputField label="Connect Secret" value={settings.stripe_connect_secret} onChange={(v) => setSettings({...settings, stripe_connect_secret: v})} type="password" />
                )}
                <ToggleField label="PayPal Pro" value={settings.paypal_pro_enabled} onChange={(v) => handleQuickToggle('paypal_pro_enabled', v)} />
                {settings.paypal_pro_enabled && (
                  <>
                    <InputField label="Client ID" value={settings.paypal_client_id} onChange={(v) => setSettings({...settings, paypal_client_id: v})} />
                    <InputField label="Client Secret" value={settings.paypal_client_secret} onChange={(v) => setSettings({...settings, paypal_client_secret: v})} type="password" />
                  </>
                )}
              </SettingCard>

              <SettingCard title="🔐 Authentication (OAuth)" icon="🔐">
                <ToggleField label="Google OAuth" value={settings.google_oauth_enabled} onChange={(v) => handleQuickToggle('google_oauth_enabled', v)} />
                {settings.google_oauth_enabled && (
                  <>
                    <InputField label="Client ID" value={settings.google_oauth_id} onChange={(v) => setSettings({...settings, google_oauth_id: v})} />
                    <InputField label="Client Secret" value={settings.google_oauth_secret} onChange={(v) => setSettings({...settings, google_oauth_secret: v})} type="password" />
                  </>
                )}
                <ToggleField label="Facebook OAuth" value={settings.facebook_oauth_enabled} onChange={(v) => handleQuickToggle('facebook_oauth_enabled', v)} />
                {settings.facebook_oauth_enabled && (
                  <>
                    <InputField label="App ID" value={settings.facebook_app_id} onChange={(v) => setSettings({...settings, facebook_app_id: v})} />
                    <InputField label="App Secret" value={settings.facebook_app_secret} onChange={(v) => setSettings({...settings, facebook_app_secret: v})} type="password" />
                  </>
                )}
              </SettingCard>

              <SettingCard title="🔗 Webhooks" icon="🔗">
                <ToggleField label="Order Webhook" value={settings.webhook_order_enabled} onChange={(v) => handleQuickToggle('webhook_order_enabled', v)} />
                <InputField label="Order Webhook URL" value={settings.webhook_order_url} onChange={(v) => setSettings({...settings, webhook_order_url: v})} placeholder="https://..." />
                <ToggleField label="Product Webhook" value={settings.webhook_product_enabled} onChange={(v) => handleQuickToggle('webhook_product_enabled', v)} />
                <InputField label="Product Webhook URL" value={settings.webhook_product_url} onChange={(v) => setSettings({...settings, webhook_product_url: v})} placeholder="https://..." />
                <ToggleField label="Customer Webhook" value={settings.webhook_customer_enabled} onChange={(v) => handleQuickToggle('webhook_customer_enabled', v)} />
                <InputField label="Customer Webhook URL" value={settings.webhook_customer_url} onChange={(v) => setSettings({...settings, webhook_customer_url: v})} placeholder="https://..." />
              </SettingCard>
            </div>
          </div>
        );

      case 'advanced': {
        const handleExport = async (type) => {
          try {
            const token = localStorage.getItem('token');
            const response = await fetch(getApiUrl(`/admin/export/${type}`), {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
              const blob = await response.blob();
              const url = window.URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `${type}_export_${new Date().toISOString().split('T')[0]}.${type === 'products_csv' ? 'csv' : 'json'}`;
              document.body.appendChild(a);
              a.click();
              window.URL.revokeObjectURL(url);
              document.body.removeChild(a);
              alert(`${type} exported successfully!`);
            } else {
              alert('Export failed');
            }
          } catch (error) {
            console.error('Export error:', error);
            alert('Export error: ' + error.message);
          }
        };

        const handleClearCache = async () => {
          if (!confirm('Are you sure you want to clear the cache?')) return;
          try {
            const token = localStorage.getItem('token');
            await fetch(getApiUrl('/admin/clear-cache'), {
              method: 'POST',
              headers: { 'Authorization': `Bearer ${token}` }
            });
            alert('Cache cleared successfully!');
          } catch (error) {
            alert('Failed to clear cache');
          }
        };

        const handleResetSettings = async () => {
          if (!confirm('Are you sure you want to reset all settings to default?')) return;
          try {
            const token = localStorage.getItem('token');
            await fetch(getApiUrl('/admin/reset-settings'), {
              method: 'POST',
              headers: { 'Authorization': `Bearer ${token}` }
            });
            alert('Settings reset to default!');
            window.location.reload();
          } catch (error) {
            alert('Failed to reset settings');
          }
        };

        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white p-6 rounded-xl">
              <h3 className="text-xl font-bold">🔧 Advanced Settings</h3>
              <p className="text-white/80 text-sm">Expert configuration options</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <SettingCard title="⚡ Performance" icon="⚡">
                <ToggleField label="Cache Enabled" value={settings.cache_enabled} onChange={(v) => handleQuickToggle('cache_enabled', v)} />
                <ToggleField label="Lazy Loading Images" value={settings.lazy_loading} onChange={(v) => handleQuickToggle('lazy_loading', v)} />
                <ToggleField label="Minify CSS/JS" value={settings.minify_assets} onChange={(v) => handleQuickToggle('minify_assets', v)} />
                <ToggleField label="CDN Enabled" value={settings.cdn_enabled} onChange={(v) => handleQuickToggle('cdn_enabled', v)} />
                <InputField label="Cache TTL (seconds)" value={settings.cache_ttl} onChange={(v) => setSettings({...settings, cache_ttl: v})} />
                <SelectField label="Image Compression" value={settings.image_compression} onChange={(v) => setSettings({...settings, image_compression: v})}
                  options={[{value:'none',label:'None'}, {value:'low',label:'Low'}, {value:'medium',label:'Medium'}, {value:'high',label:'High'}]} />
              </SettingCard>

              <SettingCard title="🗄️ Database & Storage" icon="🗄️">
                <ToggleField label="Query Debug" value={settings.query_debug} onChange={(v) => handleQuickToggle('query_debug', v)} />
                <ToggleField label="Slow Query Log" value={settings.slow_query_log} onChange={(v) => handleQuickToggle('slow_query_log', v)} />
                <InputField label="Max Upload Size (MB)" value={settings.max_upload_size} onChange={(v) => setSettings({...settings, max_upload_size: v})} />
                <InputField label="Memory Limit (MB)" value={settings.memory_limit} onChange={(v) => setSettings({...settings, memory_limit: v})} />
                <InputField label="Max Execution Time" value={settings.max_execution_time} onChange={(v) => setSettings({...settings, max_execution_time: v})} />
                <ToggleField label="Auto Optimize DB" value={settings.auto_optimize_db} onChange={(v) => handleQuickToggle('auto_optimize_db', v)} />
              </SettingCard>

              <SettingCard title="🎛️ Debug Mode" icon="🎛️">
                <ToggleField label="Debug Mode" value={settings.debug_mode} onChange={(v) => handleQuickToggle('debug_mode', v)} />
                <ToggleField label="Error Log" value={settings.error_log_enabled} onChange={(v) => handleQuickToggle('error_log_enabled', v)} />
                <ToggleField label="Show Errors" value={settings.show_errors} onChange={(v) => handleQuickToggle('show_errors', v)} />
                <ToggleField label="Log Queries" value={settings.log_queries} onChange={(v) => handleQuickToggle('log_queries', v)} />
                <ToggleField label="Developer Mode" value={settings.developer_mode} onChange={(v) => handleQuickToggle('developer_mode', v)} />
              </SettingCard>

              <SettingCard title="📦 Data Export/Import" icon="📦">
                <button onClick={() => handleExport('products_json')} className="w-full mb-2 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 flex items-center justify-center gap-2">
                  📥 Export Products (JSON)
                </button>
                <button onClick={() => handleExport('products_csv')} className="w-full mb-2 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 flex items-center justify-center gap-2">
                  📊 Export Products (CSV)
                </button>
                <button onClick={() => handleExport('categories_json')} className="w-full mb-2 bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 flex items-center justify-center gap-2">
                  📁 Export Categories
                </button>
                <button onClick={() => handleExport('orders_json')} className="w-full bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 flex items-center justify-center gap-2">
                  🛒 Export Orders
                </button>
              </SettingCard>

              <SettingCard title="💾 Database Backup" icon="💾">
                <button onClick={() => handleExport('db_sql')} className="w-full mb-2 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 flex items-center justify-center gap-2">
                  📦 Export Full Database (SQL)
                </button>
                <label className="w-full mb-2 bg-indigo-500 text-white px-4 py-2 rounded hover:bg-indigo-600 flex items-center justify-center gap-2 cursor-pointer">
                  📤 Import Database (SQL)
                  <input type="file" accept=".sql" className="hidden" onChange={async (e) => {
                    const file = e.target.files[0];
                    if (!file) return;
                    if (!confirm('Warning: This will import SQL data. Continue?')) return;
                    const formData = new FormData();
                    formData.append('sql_file', file);
                    try {
                      const token = localStorage.getItem('token');
                      await fetch(getApiUrl('/admin/import-sql'), {
                        method: 'POST',
                        headers: { 'Authorization': `Bearer ${token}` },
                        body: formData
                      });
                      alert('Database imported successfully!');
                    } catch (err) {
                      alert('Import failed: ' + err.message);
                    }
                  }} />
                </label>
              </SettingCard>

              <SettingCard title="🆕 Quick Product Import" icon="🆕">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  <input 
                    type="file" 
                    accept=".json,.csv" 
                    id="product-import"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files[0];
                      if (!file) return;
                      
                      const formData = new FormData();
                      formData.append('file', file);
                      formData.append('type', file.name.endsWith('.csv') ? 'csv' : 'json');
                      
                      try {
                        const token = localStorage.getItem('token');
                        const response = await fetch(getApiUrl('/admin/import-products'), {
                          method: 'POST',
                          headers: { 'Authorization': `Bearer ${token}` },
                          body: formData
                        });
                        const data = await response.json();
                        if (response.ok) {
                          alert(`Successfully imported ${data.imported || 0} products!`);
                        } else {
                          alert('Import failed: ' + (data.message || 'Unknown error'));
                        }
                      } catch (err) {
                        alert('Import error: ' + err.message);
                      }
                    }}
                  />
                  <label htmlFor="product-import" className="cursor-pointer">
                    <div className="text-4xl mb-2">📁</div>
                    <p className="text-sm text-gray-600 mb-2">Drop JSON/CSV file here</p>
                    <p className="text-xs text-gray-400">or click to browse</p>
                  </label>
                </div>
                <div className="mt-3 p-2 bg-blue-50 rounded text-xs">
                  <p className="font-medium text-blue-700">CSV Format:</p>
                  <p className="text-blue-600 font-mono">name,price,description,category,stock</p>
                  <p className="font-medium text-blue-700 mt-2">JSON Format:</p>
                  <p className="text-blue-600 font-mono text-[10px]">{'[{name:Product,price:100}]'}</p>
                </div>
              </SettingCard>

              <SettingCard title="💾 Cache Management" icon="💾">
                <button onClick={handleClearCache} className="w-full mb-2 bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 flex items-center justify-center gap-2">
                  🗑️ Clear All Cache
                </button>
                <button className="w-full mb-2 bg-cyan-500 text-white px-4 py-2 rounded hover:bg-cyan-600 flex items-center justify-center gap-2">
                  🔄 Clear Route Cache
                </button>
                <button className="w-full mb-2 bg-indigo-500 text-white px-4 py-2 rounded hover:bg-indigo-600 flex items-center justify-center gap-2">
                  📝 Clear Config Cache
                </button>
                <button className="w-full bg-pink-500 text-white px-4 py-2 rounded hover:bg-pink-600 flex items-center justify-center gap-2">
                  🖼️ Clear View Cache
                </button>
              </SettingCard>

              <SettingCard title="🚀 Server Info" icon="🚀">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span>PHP Version:</span><span className="font-mono">8.2+</span></div>
                  <div className="flex justify-between"><span>Laravel:</span><span className="font-mono">10.x</span></div>
                  <div className="flex justify-between"><span>Database:</span><span className="font-mono">MySQL</span></div>
                  <div className="flex justify-between"><span>Server:</span><span className="font-mono">Apache/Nginx</span></div>
                  <div className="flex justify-between"><span>Memory:</span><span className="font-mono">256MB</span></div>
                  <div className="flex justify-between"><span>Upload Max:</span><span className="font-mono">128MB</span></div>
                </div>
              </SettingCard>
            </div>

            <div className="bg-red-50 border border-red-200 p-6 rounded-xl">
              <h4 className="font-bold text-red-700 mb-4">⚠️ Danger Zone</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button onClick={handleResetSettings} className="bg-red-100 text-red-700 px-4 py-3 rounded hover:bg-red-200 flex items-center justify-center gap-2">
                  🔄 Reset Settings
                </button>
                <button className="bg-red-500 text-white px-4 py-3 rounded hover:bg-red-600 flex items-center justify-center gap-2">
                  🏠 Factory Reset
                </button>
                <button className="bg-red-700 text-white px-4 py-3 rounded hover:bg-red-800 flex items-center justify-center gap-2">
                  🗑️ Delete All Data
                </button>
              </div>
              </div>
            </div>
          );
        }

      default:
        return null;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {savedMessage && (
        <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-pulse">
          {savedMessage}
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-4">
        {/* Sidebar */}
        <div className="lg:w-56 flex-shrink-0">
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden sticky top-4">
            <div className="p-3 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] text-white">
              <h2 className="text-base font-bold">⚙️ Settings</h2>
              <p className="text-white/80 text-xs">Complete Control</p>
            </div>
            <div className="p-1.5 max-h-[75vh] overflow-y-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center gap-1.5 transition text-xs mb-0.5 ${
                    activeTab === tab.id 
                      ? 'bg-[#8B5A2B] text-white' 
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <span className="text-xs">{tab.icon}</span>
                  <span className="font-medium truncate">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            {renderContent()}
          </div>

          <div className="mt-4 flex flex-col sm:flex-row justify-end gap-3">
            <button onClick={refreshSettings} className="px-4 py-2 border rounded-lg hover:bg-gray-50 flex items-center gap-2">
              🔄 Reset
            </button>
            <button onClick={handleSave} disabled={saving} className="px-6 py-3 bg-gradient-to-r from-[#8B5A2B] to-[#6B4423] text-white rounded-lg font-semibold hover:opacity-90 disabled:opacity-50 flex items-center gap-2">
              {saving ? '⏳ Saving...' : '💾 Save Settings'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingCard({ title, icon, children }) {
  return (
    <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
      <h4 className="font-semibold mb-3 flex items-center gap-2 text-sm text-[#8B5A2B]">
        <span>{icon}</span> {title}
      </h4>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function InputField({ label, value, onChange, type = 'text', placeholder = '' }) {
  return (
    <div>
      <label className="block text-xs font-medium mb-1 text-gray-600">{label}</label>
      <input
        type={type}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-1 focus:ring-[#8B5A2B] focus:border-[#8B5A2B]"
      />
    </div>
  );
}

function SelectField({ label, value, onChange, options = [] }) {
  return (
    <div>
      <label className="block text-xs font-medium mb-1 text-gray-600">{label}</label>
      <select
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-1 focus:ring-[#8B5A2B] focus:border-[#8B5A2B]"
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}

function ToggleField({ label, value, onChange }) {
  // Handle all possible truthy/falsy values from database
  const isChecked = value === true || value === 'true' || value === '1' || value === 1;
  
  return (
    <label className="flex items-center justify-between cursor-pointer py-1">
      <span className="text-xs font-medium text-gray-700">{label}</span>
      <div className="relative">
        <input type="checkbox" checked={isChecked} onChange={(e) => onChange(e.target.checked)} className="sr-only peer" />
        <div className="w-8 h-4 bg-gray-200 rounded-full peer peer-checked:bg-[#8B5A2B]"></div>
        <div className="absolute left-0.5 top-0.5 w-3 h-3 bg-white rounded-full transition peer-checked:translate-x-4"></div>
      </div>
    </label>
  );
}

function ColorPicker({ label, value, defaultValue, onChange }) {
  return (
    <div className="bg-white p-3 rounded-xl border border-gray-100">
      <label className="block text-xs font-medium mb-1 text-gray-600">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value || defaultValue}
          onChange={(e) => onChange(e.target.value)}
          className="w-8 h-8 rounded cursor-pointer border-0"
        />
        <input
          type="text"
          value={value || defaultValue}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 px-2 py-1 text-xs border border-gray-200 rounded font-mono"
        />
      </div>
    </div>
  );
}

function PaymentGateway({ name, icon, enabled, onToggle, children }) {
  return (
    <div className="bg-white p-5 rounded-xl border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{icon}</span>
          <h4 className="font-semibold">{name}</h4>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input type="checkbox" checked={enabled || false} onChange={(e) => onToggle(e.target.checked)} className="sr-only peer" />
          <div className="w-10 h-5 bg-gray-200 rounded-full peer peer-checked:bg-green-500"></div>
          <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition peer-checked:translate-x-5"></div>
        </label>
      </div>
      {enabled && <div className="space-y-3">{children}</div>}
    </div>
  );
}

export default Settings;