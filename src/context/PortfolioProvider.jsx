import { useCallback, useEffect, useMemo, useState } from 'react';
import { initialPortfolioData, optimizedPortfolioAssets } from '../data/portfolioData';
import { readApiJson } from '../lib/api';
import { fetchPublicPortfolio, isSupabaseConfigured } from '../lib/supabase';
import { PortfolioContext } from './portfolioContext';

function updateLegacyImageUrls(value) {
  if (typeof value === 'string') {
    let fileName;
    try {
      fileName = decodeURIComponent(new URL(value, window.location.origin).pathname.split('/').pop() || '');
    } catch {
      return value;
    }

    const optimizedAsset = optimizedPortfolioAssets.find(({ legacyPrefix }) => {
      const baseName = legacyPrefix.replace(/-$/, '');
      return fileName.startsWith(legacyPrefix)
        || ['webp', 'png', 'jpg', 'jpeg'].some((extension) => fileName === `${baseName}.${extension}`);
    });
    return optimizedAsset?.image || value;
  }

  if (Array.isArray(value)) return value.map(updateLegacyImageUrls);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, updateLegacyImageUrls(item)]));
  }
  return value;
}

export function PortfolioProvider({ children }) {
  const [data, setData] = useState(initialPortfolioData);
  const [adminData, setAdminData] = useState(initialPortfolioData);
  const [storageError, setStorageError] = useState('');
  const [contentLoading, setContentLoading] = useState(isSupabaseConfigured);
  const [adminContentLoading, setAdminContentLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;

    let active = true;
    const loadContent = async () => {
      try {
        const content = await fetchPublicPortfolio();
        if (active && content && typeof content === 'object' && !Array.isArray(content)) {
          setData(updateLegacyImageUrls({ ...initialPortfolioData, ...content }));
        }
      } catch (error) {
        if (active) {
          console.error('Unable to load portfolio content from Supabase:', error);
          setStorageError(`Could not load saved portfolio content: ${error.message}`);
        }
      } finally {
        if (active) setContentLoading(false);
      }
    };

    void loadContent();
    return () => { active = false; };
  }, []);

  const loadAdminDraft = useCallback(async () => {
    setAdminContentLoading(true);
    try {
      const response = await fetch('/api/portfolio', { credentials: 'same-origin' });
      const result = await readApiJson(response);
      if (!response.ok) throw new Error(result.error || 'Unable to load portfolio draft.');
      const content = result.content;
      const nextData = content && typeof content === 'object' && !Array.isArray(content)
        ? { ...initialPortfolioData, ...content }
        : initialPortfolioData;
      setAdminData(updateLegacyImageUrls(nextData));
      setStorageError('');
    } catch (error) {
      setStorageError(`Could not load saved portfolio draft: ${error.message}`);
      throw error;
    } finally {
      setAdminContentLoading(false);
    }
  }, []);

  const saveDraft = useCallback(async (nextData) => {
    const response = await fetch('/api/portfolio', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nextData),
    });

    const result = await readApiJson(response);
    if (!response.ok) {
      const error = new Error(result.error || 'Unable to save portfolio draft.');
      setStorageError(error.message);
      throw error;
    }

    setAdminData(nextData);
    setStorageError('');
  }, []);

  const updateSection = useCallback((section, sectionValue) => {
    return saveDraft({ ...adminData, [section]: sectionValue });
  }, [adminData, saveDraft]);

  const resetPortfolio = useCallback(() => saveDraft(initialPortfolioData), [saveDraft]);

  const publishPortfolio = useCallback(async () => {
    const response = await fetch('/api/portfolio/publish', {
      method: 'POST',
      credentials: 'same-origin',
    });
    const result = await readApiJson(response);
    if (!response.ok) {
      const error = new Error(result.error || 'Unable to publish portfolio content.');
      setStorageError(error.message);
      throw error;
    }
    setData(adminData);
    setStorageError('');
  }, [adminData]);

  const value = useMemo(() => ({
    data,
    adminData,
    storageError,
    contentLoading,
    adminContentLoading,
    loadAdminDraft,
    updateSection,
    resetPortfolio,
    publishPortfolio,
  }), [data, adminData, storageError, contentLoading, adminContentLoading, loadAdminDraft, updateSection, resetPortfolio, publishPortfolio]);

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}
