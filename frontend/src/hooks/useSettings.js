import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'codemate360_settings';

export const DEFAULT_SETTINGS = {
  editorTheme: 'codepad-dark', // 'codepad-dark' | 'vs' (light)
  editorFontSize: 14,
  autoSave: true,
  timerSound: true,
  aiHintsEnabled: true,
};

export const useSettings = () => {
  const [settings, setSettings] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  const updateSetting = useCallback((key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  return { settings, updateSetting, resetSettings };
};
