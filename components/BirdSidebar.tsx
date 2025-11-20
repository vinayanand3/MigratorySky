import React, { useState, useMemo } from 'react';
import { Bird } from '../types';
import { Plane, Info, Map, ChevronRight, Layers, MapPin, CloudSun, Calendar, Search, Leaf, Utensils, Heart, ShieldAlert, Wind, Gauge, Globe, Loader2 } from 'lucide-react';

interface BirdSidebarProps {
  birds: Bird[];
  selectedBirdId: string | null;
  onSelectBird: (id: string) => void;
  onSearchBird: (query: string) => Promise<void>;
  isSearching: boolean;
  loading: boolean;
  showPOIs: boolean;
  togglePOIs: () => void;
  showEnv: boolean;
  toggleEnv: () => void;
}

const BirdSidebar: React.FC<BirdSidebarProps> = ({ 
  birds, 
  selectedBirdId, 
  onSelectBird, 
  onSearchBird,
  isSearching,
  loading,
  showPOIs,
  togglePOIs,
  showEnv,
  toggleEnv
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const selectedBird = birds.find(b => b.id === selectedBirdId);

  const filteredBirds = useMemo(() => {
    if (!searchTerm) return birds;
    const lower = searchTerm.toLowerCase();
    return birds.filter(b => 
      b.name.toLowerCase().includes(lower) || 
      b.scientificName.toLowerCase().includes(lower)
    );
  }, [birds, searchTerm]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchTerm.trim()) {
      onSearchBird(searchTerm);
    }
  };

  const getStatusColor = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes('critically')) return 'bg-red-600 text-white';
    if (s.includes('endangered')) return 'bg-red-500 text-white';
    if (s.includes('vulnerable')) return 'bg-orange-500 text-white';
    if (s.includes('near')) return 'bg-yellow-500 text-black';
    return 'bg-emerald-500 text-white'; // Least Concern / default
  };

  const getEffortColor = (effort: string) => {
    switch(effort) {
      case 'High': return 'bg-rose-500';
      case 'Moderate': return 'bg-amber-500';
      case 'Low': return 'bg-blue-400';
      default: return 'bg-white/20'; // Stationary
    }
  };

  const renderEffortBar = (effort: string) => {
    const levels = {
      'High': 3,
      'Moderate': 2,
      'Low': 1,
      'Stationary': 0
    };
    const level = levels[effort as keyof typeof levels] || 0;
    
    return (
      <div className="flex gap-0.5 items-end h-3" title={`Flight Effort: ${effort}`}>
         {/* Render 3 bars */}
         <div className={`w-1 rounded-sm ${level >= 1 ? getEffortColor(effort) : 'bg-white/10'} h-1.5`}></div>
         <div className={`w-1 rounded-sm ${level >= 2 ? getEffortColor(effort) : 'bg-white/10'} h-2.5`}></div>
         <div className={`w-1 rounded-sm ${level >= 3 ? getEffortColor(effort) : 'bg-white/10'} h-3.5`}></div>
      </div>
    );
  };

  return (
    <div className="absolute top-0 left-0 h-full w-full md:w-96 z-10 pointer-events-none flex flex-col p-4">
      {/* Main Panel */}
      <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl flex flex-col overflow-hidden shadow-2xl pointer-events-auto max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-2 text-sky-400 mb-1">
            <Plane className="w-5 h-5 rotate-45" />
            <span className="text-xs font-bold tracking-widest uppercase">MigratorySky</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Flight Paths</h1>
          <p className="text-white/50 text-sm mt-1">Encyclopedia of Migratory Birds</p>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 relative">
          
          {loading && (
             <div className="flex flex-col items-center justify-center py-12 space-y-4 text-white/60">
               <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
               <p className="text-sm animate-pulse">Compiling encyclopedia...</p>
             </div>
          )}

          {/* Main List View (Hidden if bird selected) */}
          {!loading && !selectedBird && (
            <>
              {/* Search Bar */}
              <div className="sticky top-0 z-20 mb-4">
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    {isSearching ? (
                      <Loader2 className="h-4 w-4 text-sky-400 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4 text-white/40 group-focus-within:text-sky-400 transition-colors" />
                    )}
                  </div>
                  <input
                    type="text"
                    className="block w-full pl-10 pr-3 py-2.5 border border-white/10 rounded-xl leading-5 bg-black/40 text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 sm:text-sm transition-all"
                    placeholder="Find species (e.g. 'Stork')..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isSearching}
                  />
                </div>
                {searchTerm && !isSearching && (
                   <button 
                      onClick={() => onSearchBird(searchTerm)}
                      className="w-full mt-2 text-xs flex items-center justify-center gap-1 py-2 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 rounded-lg transition-colors"
                   >
                      <Globe className="w-3 h-3" />
                      Search global database for "{searchTerm}"
                   </button>
                )}
              </div>

              {/* Layer Controls */}
              {birds.length > 0 && (
                <div className="bg-white/5 rounded-xl p-4 border border-white/5 space-y-3 mb-4">
                  <div className="flex items-center gap-2 text-white/80 text-sm font-semibold mb-2">
                    <Layers className="w-4 h-4" />
                    <span>Visualization Layers</span>
                  </div>
                  
                  <label className="flex items-center justify-between cursor-pointer group">
                    <div className="flex items-center gap-3 text-sm text-white/60 group-hover:text-white transition-colors">
                       <div className={`p-1.5 rounded-md ${showPOIs ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-white/40'}`}>
                         <MapPin className="w-4 h-4" />
                       </div>
                       <span>Points of Interest</span>
                    </div>
                    <input type="checkbox" checked={showPOIs} onChange={togglePOIs} className="accent-emerald-500 h-4 w-4" />
                  </label>

                  <label className="flex items-center justify-between cursor-pointer group">
                    <div className="flex items-center gap-3 text-sm text-white/60 group-hover:text-white transition-colors">
                       <div className={`p-1.5 rounded-md ${showEnv ? 'bg-amber-500/20 text-amber-400' : 'bg-white/5 text-white/40'}`}>
                         <CloudSun className="w-4 h-4" />
                       </div>
                       <span>Environmental Data</span>
                    </div>
                    <input type="checkbox" checked={showEnv} onChange={toggleEnv} className="accent-amber-500 h-4 w-4" />
                  </label>
                </div>
              )}

              {/* Bird List */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3 flex justify-between">
                  <span>{filteredBirds.length} Species Loaded</span>
                  <span className="text-white/20">Total: {birds.length}</span>
                </h3>
                
                {filteredBirds.length === 0 ? (
                  <div className="text-center py-8 text-white/30 text-sm italic">
                     <p>No local matches.</p>
                     <p className="text-xs mt-2">Press Enter to search the cloud.</p>
                  </div>
                ) : (
                  filteredBirds.map(bird => (
                    <button
                      key={bird.id}
                      onClick={() => onSelectBird(bird.id)}
                      className="w-full group flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-sky-500/30 rounded-xl transition-all duration-200 text-left"
                    >
                      <div>
                        <h3 className="text-white font-medium group-hover:text-sky-400 transition-colors">{bird.name}</h3>
                        <p className="text-white/40 text-xs italic">{bird.scientificName}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/60 transform group-hover:translate-x-1 transition-all" />
                    </button>
                  ))
                )}
              </div>
            </>
          )}

          {/* Encyclopedia Detail View */}
          {!loading && selectedBird && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 pb-4">
              <button 
                onClick={() => onSelectBird("")}
                className="mb-4 text-xs font-medium text-white/50 hover:text-white flex items-center gap-1 transition-colors sticky top-0 bg-black/20 backdrop-blur-sm py-2 rounded-lg w-full z-10"
              >
                &larr; Back to Encyclopedia
              </button>

              {/* Image Header */}
              <div className="relative h-56 mb-6 rounded-xl overflow-hidden bg-gray-900 border border-white/10 flex items-center justify-center group">
                  <img 
                    src={`https://image.pollinations.ai/prompt/${encodeURIComponent(selectedBird.imageDescription || selectedBird.name)}%20wildlife%20photography%20photorealistic?width=800&height=600&nologo=true`}
                    alt={selectedBird.name}
                    className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-out"
                  />
                  
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent"></div>
                  
                  <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end z-10">
                    <div>
                      <h2 className="text-2xl font-bold text-white leading-none drop-shadow-lg">{selectedBird.name}</h2>
                      <p className="text-white/80 italic text-sm mt-1 drop-shadow-md">{selectedBird.scientificName}</p>
                    </div>
                    <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full shadow-lg ${getStatusColor(selectedBird.conservationStatus)}`}>
                      {selectedBird.conservationStatus}
                    </span>
                  </div>
              </div>

              <div className="space-y-6">
                
                {/* Description */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sky-400 text-sm font-semibold">
                    <Info className="w-4 h-4" />
                    <span>Overview</span>
                  </div>
                  <p className="text-white/80 text-sm leading-relaxed">
                    {selectedBird.description}
                  </p>
                </div>

                {/* Bio Stats Grid */}
                <div className="grid grid-cols-2 gap-3">
                   {/* Total Distance */}
                   <div className="bg-white/5 p-3 rounded-lg border border-white/5 relative group hover:border-white/20 transition-colors">
                      <p className="text-xs text-white/40 uppercase mb-1 flex items-center gap-1">
                        <Map className="w-3 h-3" /> Distance
                      </p>
                      <p className="text-lg font-mono text-white">{selectedBird.totalDistanceKm.toLocaleString()} km</p>
                   </div>

                   {/* Average Speed */}
                   <div className="bg-white/5 p-3 rounded-lg border border-white/5 relative group hover:border-white/20 transition-colors">
                      <p className="text-xs text-white/40 uppercase mb-1 flex items-center gap-1">
                        <Gauge className="w-3 h-3" /> Daily Flight
                      </p>
                      <p className="text-lg font-mono text-white">
                        {selectedBird.avgDailyDistanceKm ? selectedBird.avgDailyDistanceKm.toLocaleString() : 'N/A'} <span className="text-xs text-white/40">km/day</span>
                      </p>
                   </div>
                   
                   {/* Path Color */}
                   <div className="bg-white/5 p-3 rounded-lg border border-white/5 col-span-2 flex items-center justify-between group hover:border-white/20 transition-colors">
                      <div>
                        <p className="text-xs text-white/40 uppercase mb-1">Tracking Color</p>
                        <p className="text-xs text-white/60 uppercase font-mono">{selectedBird.color}</p>
                      </div>
                      <div className="w-8 h-8 rounded-full shadow-lg ring-2 ring-black" style={{ backgroundColor: selectedBird.color }}></div>
                   </div>
                </div>

                {/* Ecology Section */}
                <div className="space-y-3 bg-white/5 rounded-xl p-4 border border-white/5">
                  <h3 className="text-white/90 text-sm font-bold flex items-center gap-2 border-b border-white/10 pb-2 mb-2">
                    <ShieldAlert className="w-4 h-4 text-emerald-400" />
                    Ecological Profile
                  </h3>
                  
                  <div className="grid gap-4">
                    <div className="flex gap-3">
                      <div className="mt-0.5 p-1.5 bg-green-500/10 rounded-lg h-fit text-green-400">
                        <Leaf className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs text-white/50 uppercase font-semibold">Habitat</p>
                        <p className="text-sm text-white/90 leading-snug">{selectedBird.habitat}</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="mt-0.5 p-1.5 bg-orange-500/10 rounded-lg h-fit text-orange-400">
                        <Utensils className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs text-white/50 uppercase font-semibold">Diet</p>
                        <p className="text-sm text-white/90 leading-snug">{selectedBird.diet}</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="mt-0.5 p-1.5 bg-rose-500/10 rounded-lg h-fit text-rose-400">
                        <Heart className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs text-white/50 uppercase font-semibold">Breeding Habits</p>
                        <p className="text-sm text-white/90 leading-snug">{selectedBird.breedingHabits}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Timeline */}
                {selectedBird.timeline && selectedBird.timeline.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sky-400 text-sm font-semibold">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>Migration Cycle</span>
                      </div>
                      <span className="text-[10px] text-white/30 uppercase font-normal">Effort Level</span>
                    </div>
                    
                    <div className="relative ml-2 pl-6 border-l border-white/10 space-y-6 py-1">
                      {selectedBird.timeline.map((event, i) => (
                        <div key={i} className="relative group">
                          {/* Dot */}
                          <div className="absolute -left-[29px] top-1 w-3 h-3 rounded-full bg-sky-500 ring-4 ring-black group-hover:scale-110 transition-transform"></div>
                          
                          <div className="flex justify-between items-start gap-4">
                            <div className="flex-1">
                              <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider bg-sky-500/10 px-1.5 py-0.5 rounded">{event.month}</span>
                              <h4 className="text-white font-medium text-sm mt-1">{event.title}</h4>
                              <p className="text-white/50 text-xs leading-relaxed mt-0.5">{event.description}</p>
                            </div>
                            
                            {/* Effort Visualization */}
                            <div className="flex flex-col items-end gap-1 pt-1">
                               {renderEffortBar(event.effort)}
                               <span className="text-[9px] text-white/20 uppercase font-bold tracking-tight">{event.effort}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Detailed breakdown of Env factors if selected */}
                {showEnv && selectedBird.environmentalFactors && (
                  <div className="space-y-2">
                     <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold">
                      <CloudSun className="w-4 h-4" />
                      <span>Active Environments</span>
                    </div>
                    <div className="space-y-2">
                      {selectedBird.environmentalFactors.map((fac, idx) => (
                        <div key={idx} className="p-2 bg-amber-500/5 border border-amber-500/10 rounded flex gap-2">
                           <div className="mt-1 w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0"></div>
                           <div>
                              <p className="text-amber-200 text-xs font-bold">{fac.label}</p>
                              <p className="text-white/50 text-xs">{fac.description}</p>
                           </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Fun Fact */}
                <div className="space-y-2">
                   <div className="flex items-center gap-2 text-purple-400 text-sm font-semibold">
                    <Wind className="w-4 h-4" />
                    <span>Did You Know?</span>
                  </div>
                  <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                    <p className="text-purple-200/80 text-sm italic">
                      "{selectedBird.funFact}"
                    </p>
                  </div>
                </div>

              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 bg-black/20 text-center">
          <p className="text-[10px] text-white/30 uppercase tracking-widest">Powered by Gemini 2.5 Flash</p>
        </div>
      </div>
    </div>
  );
};

export default BirdSidebar;