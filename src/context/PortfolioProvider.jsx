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

function mergeSkillCategories(defaultSkills, savedSkills) {
  const mergedCategories = savedSkills.map((savedCategory) => ({
    ...savedCategory,
    skills: Array.isArray(savedCategory.skills) ? [...savedCategory.skills] : [],
  }));

  defaultSkills.forEach((defaultCategory) => {
    const savedCategory = mergedCategories.find((category) => category.title === defaultCategory.title);

    if (!savedCategory) {
      mergedCategories.push(defaultCategory);
      return;
    }

    const savedSkillNames = new Set(savedCategory.skills.map((skill) => skill.name));
    savedCategory.skills.push(
      ...defaultCategory.skills.filter((skill) => !savedSkillNames.has(skill.name)),
    );
  });

  return mergedCategories;
}

export function PortfolioProvider({ children }) {
  const [data, setData] = useState(initialPortfolioData);
  const [storageError, setStorageError] = useState('');
  const [contentLoading, setContentLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;

    let active = true;
    const loadContent = async () => {
      try {
        const content = await fetchPublicPortfolio();
        if (active && content && typeof content === 'object' && !Array.isArray(content)) {
          const mergedContent = { ...initialPortfolioData, ...content };
          if (Array.isArray(content.skills)) {
            mergedContent.skills = mergeSkillCategories(initialPortfolioData.skills, content.skills);
          }
          setData(updateLegacyImageUrls(mergedContent));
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

  const saveContent = useCallback(async (nextData) => {
    const response = await fetch('/api/portfolio', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nextData),
    });

    const result = await readApiJson(response);
    if (!response.ok) {
      const error = new Error(result.error || 'Unable to save portfolio content.');
      setStorageError(error.message);
      throw error;
    }

    setData(nextData);
    setStorageError('');
  }, []);

  const updateSection = useCallback((section, sectionValue) => {
    return saveContent({ ...data, [section]: sectionValue });
  }, [data, saveContent]);

  const resetPortfolio = useCallback(() => saveContent(initialPortfolioData), [saveContent]);

  const value = useMemo(() => ({
    data,
    storageError,
    contentLoading,
    updateSection,
    resetPortfolio,
  }), [data, storageError, contentLoading, updateSection, resetPortfolio]);

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}
