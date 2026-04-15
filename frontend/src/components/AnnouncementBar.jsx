import { useSettingsStore } from '../stores/settingsStore';

function AnnouncementBar() {
  const settings = useSettingsStore((state) => state.settings);
  
  if (!settings) {
    return null;
  }
  
  const showBarValue = settings.show_announcement_bar;
  const showBar = showBarValue === true || showBarValue === 'true' || showBarValue === '1' || showBarValue === 1;
  const barText = settings.announcement_text || '🎉 Free Shipping on Orders Above $500';

  if (!showBar) {
    return null;
  }

  return (
    <div className="py-2.5 overflow-hidden" style={{ backgroundColor: '#ffffff' }}>
      <div className="whitespace-nowrap animate-marquee">
        <span className="mx-8 inline-block font-medium text-sm" style={{ color: '#1a1a1a' }}>{barText}</span>
      </div>
    </div>
  );
}

export default AnnouncementBar;