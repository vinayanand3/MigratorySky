import React, { useEffect, useState, useCallback } from 'react';
import { Bird } from './types';
import { fetchMigratoryBirds, searchBirdByName } from './services/geminiService';
import GlobeViz from './components/GlobeViz';
import BirdSidebar from './components/BirdSidebar';

const App: React.FC = () => {
  const [birds, setBirds] = useState<Bird[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [selectedBirdId, setSelectedBirdId] = useState<string | null>(null);
  
  // Layer Toggles
  const [showPOIs, setShowPOIs] = useState(true);
  const [showEnv, setShowEnv] = useState(true);

  // Initial Data Fetch
  useEffect(() => {
    const init = async () => {
      try {
        const data = await fetchMigratoryBirds();
        setBirds(data);
      } catch (e) {
        console.error("Error in app initialization", e);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  const handleBirdSelect = useCallback((id: string) => {
    if (!id) {
      setSelectedBirdId(null);
    } else {
      setSelectedBirdId(id);
    }
  }, []);

  const handleSearchBird = useCallback(async (query: string) => {
    if (!query.trim()) return;
    
    // Check if already exists
    const existing = birds.find(b => b.name.toLowerCase() === query.toLowerCase());
    if (existing) {
      setSelectedBirdId(existing.id);
      return;
    }

    setIsSearching(true);
    try {
      const newBird = await searchBirdByName(query);
      if (newBird) {
        setBirds(prev => [...prev, newBird]);
        setSelectedBirdId(newBird.id);
      }
    } catch (e) {
      console.error("Search failed", e);
    } finally {
      setIsSearching(false);
    }
  }, [birds]);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans">
      
      {/* 3D Visualization Layer */}
      <GlobeViz 
        birds={birds} 
        selectedBirdId={selectedBirdId} 
        onBirdSelect={handleBirdSelect}
        showPOIs={showPOIs}
        showEnv={showEnv}
      />

      {/* UI Overlay Layer */}
      <BirdSidebar 
        birds={birds} 
        selectedBirdId={selectedBirdId} 
        onSelectBird={handleBirdSelect}
        onSearchBird={handleSearchBird}
        isSearching={isSearching}
        loading={loading}
        showPOIs={showPOIs}
        togglePOIs={() => setShowPOIs(prev => !prev)}
        showEnv={showEnv}
        toggleEnv={() => setShowEnv(prev => !prev)}
      />
    </div>
  );
};

export default App;