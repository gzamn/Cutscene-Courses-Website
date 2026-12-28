import React, { createContext, useContext, useState, useEffect } from 'react';
import { db, doc, onSnapshot, setDoc, handleFirestoreError, OperationType } from '../firebase';
import { SiteSettings } from '../types';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  webName: 'CUTSCENE Academy',
  contactEmail: 'contact@cutscene-academy.com',
  instagram: 'https://www.instagram.com/cutscene.dz/',
  tiktok: 'https://www.tiktok.com/@cutscene.dz',
  youtube: 'https://youtube.com/cutscene',
  discord: 'https://discord.gg/cutscene',
  
  // Section visibility controls: Hidden by default as requested by user
  isCommunityVisible: false,
  isPlansVisible: false,
  isStoreVisible: false,
  isResourcesVisible: true,

  // Custom text for coming soon / under preparation states
  communityComingSoonText: 'The Cutscene Creator Community is currently in private preparation. Join our Discord or check back soon for livestreams, edit challenges, and creator masterclasses!',
  plansComingSoonText: 'Membership sub-packages and tier plans are coming soon. Access is strictly granted through direct course purchases for now!',
  
  // Legacy / existing flags
  isPlansComingSoon: true, // Synced with isPlansVisible: false
  isSoftwaresComingSoon: true,
  softwaresComingSoonText: 'We are preparing professional software applications, editors, and helper tool configuration bundles. Stay tuned!',
  isVideosComingSoon: true,
  videosComingSoonText: 'Exclusive raw 4K cinematic overlays and atmospheric video assets are currently rendering.',
  isImagesComingSoon: true,
  imagesComingSoonText: 'Studio high-definition lightmaps, background style textures, and photorealistic overlays are being sorted.',
  isMusicComingSoon: true,
  musicComingSoonText: 'Lofi background beats and epic orchestral tracks are under production by our studio composers.',
  isSoundEffectsComingSoon: true,
  soundEffectsComingSoonText: 'Acoustic swooshes, low loops, and tech feedback effects are being processed in our foley library.',
};

interface SettingsContextType {
  settings: SiteSettings;
  loadingSettings: boolean;
  updateSettings: (newSettings: Partial<SiteSettings>) => Promise<void>;
  toggleSection: (section: 'community' | 'plans' | 'store' | 'resources', visible: boolean) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loadingSettings, setLoadingSettings] = useState<boolean>(true);

  useEffect(() => {
    const docRef = doc(db, 'config', 'settings');
    const unsub = onSnapshot(docRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        setSettings({
          ...DEFAULT_SITE_SETTINGS,
          ...data,
          // Explicit priority: if undefined or false, default to false (hidden)
          isCommunityVisible: data.isCommunityVisible === true,
          isPlansVisible: data.isPlansVisible === true && data.isPlansComingSoon !== true,
          isStoreVisible: data.isStoreVisible === true,
        });
      } else {
        // Initialize default document
        setDoc(docRef, DEFAULT_SITE_SETTINGS, { merge: true }).catch((err) => {
          console.warn('Initial settings seed note:', err);
        });
        setSettings(DEFAULT_SITE_SETTINGS);
      }
      setLoadingSettings(false);
    }, (error) => {
      console.warn('Settings onSnapshot error:', error);
      setLoadingSettings(false);
      try {
        handleFirestoreError(error, OperationType.GET, 'config/settings');
      } catch {
        // Graceful fallback to DEFAULT_SITE_SETTINGS so UI remains responsive
      }
    });

    return () => unsub();
  }, []);

  const updateSettings = async (newSettings: Partial<SiteSettings>) => {
    try {
      const docRef = doc(db, 'config', 'settings');
      const payload: Partial<SiteSettings> = {
        ...newSettings,
        updatedAt: new Date().toISOString()
      };
      
      // Keep isPlansComingSoon and isPlansVisible in sync
      if (newSettings.isPlansVisible !== undefined) {
        payload.isPlansComingSoon = !newSettings.isPlansVisible;
      } else if (newSettings.isPlansComingSoon !== undefined) {
        payload.isPlansVisible = !newSettings.isPlansComingSoon;
      }

      await setDoc(docRef, payload, { merge: true });
      setSettings(prev => ({
        ...prev,
        ...payload
      }));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'config/settings');
    }
  };

  const toggleSection = async (section: 'community' | 'plans' | 'store' | 'resources', visible: boolean) => {
    const patch: Partial<SiteSettings> = {};
    if (section === 'community') {
      patch.isCommunityVisible = visible;
    } else if (section === 'plans') {
      patch.isPlansVisible = visible;
      patch.isPlansComingSoon = !visible;
    } else if (section === 'store') {
      patch.isStoreVisible = visible;
    } else if (section === 'resources') {
      patch.isResourcesVisible = visible;
    }
    await updateSettings(patch);
  };

  return (
    <SettingsContext.Provider value={{ settings, loadingSettings, updateSettings, toggleSection }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSiteSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSiteSettings must be used within a SettingsProvider');
  }
  return context;
};
