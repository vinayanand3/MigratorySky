import React, { useEffect, useRef, useState, useMemo } from 'react';
import Globe, { GlobeMethods } from 'react-globe.gl';
import * as THREE from 'three';
import { Bird, POI, EnvFactor } from '../types';

interface GlobeVizProps {
  birds: Bird[];
  selectedBirdId: string | null;
  onBirdSelect: (id: string) => void;
  showPOIs: boolean;
  showEnv: boolean;
}

const GlobeViz: React.FC<GlobeVizProps> = ({ birds, selectedBirdId, onBirdSelect, showPOIs, showEnv }) => {
  const globeEl = useRef<GlobeMethods | undefined>(undefined);
  const [globeReady, setGlobeReady] = useState(false);

  // 1. Path Data with Animated Trail Effect
  const pathsData = useMemo(() => {
    const allPaths: any[] = [];
    
    // Helper to generate coords with embedded altitude to avoid accessor issues
    const getCoords = (path: {lat: number, lng: number}[], alt: number) => 
      path.map(p => ({ lat: p.lat, lng: p.lng, alt }));

    birds.forEach(bird => {
      const isSelected = bird.id === selectedBirdId;
      
      // If a bird is selected, ONLY show that bird's path. 
      // If no bird is selected, show ALL birds.
      if (selectedBirdId && !isSelected) {
        return; 
      }

      if (isSelected) {
         // -- STATIC LAYERS --

         // 1. Base Route (Static, Dim) - The "Rail" showing the full path
         allPaths.push({
            id: `${bird.id}-base`,
            coords: getCoords(bird.path, 0.01),
            color: bird.color, 
            opacity: 0.2,
            stroke: 1.0, 
            dashLength: 1, // Solid line
            dashGap: 0,
            dashTime: 0,
            dashOffset: 0
         });

         // 2. Glow Field (Wide, Static) - Ambient light around the path
         allPaths.push({
            id: `${bird.id}-glow`,
            coords: getCoords(bird.path, 0.005),
            color: bird.color,
            opacity: 0.2,
            stroke: 10.0, // Very wide
            dashLength: 1,
            dashGap: 0,
            dashTime: 0,
            dashOffset: 0
         });

         // -- ANIMATED TRAIL LAYERS (The "Comet") --
         
         // 3. Trail Body (Bird Color, Following)
         allPaths.push({
            id: `${bird.id}-body`,
            coords: getCoords(bird.path, 0.025),
            color: bird.color,
            opacity: 0.6,
            stroke: 3.0,
            dashLength: 0.3, 
            dashGap: 0.7,     
            dashTime: 15000,   
            dashOffset: 0.02
         });

         // 4. Trail Tail (Fading)
         allPaths.push({
            id: `${bird.id}-tail`,
            coords: getCoords(bird.path, 0.02),
            color: bird.color,
            opacity: 0.3,
            stroke: 2.0,
            dashLength: 0.4,  
            dashGap: 0.6,     
            dashTime: 15000,   
            dashOffset: 0.1
         });

      } else {
         // Unselected Birds: Standard slow dashed lines (Only visible when nothing is selected)
         allPaths.push({
            id: bird.id,
            coords: getCoords(bird.path, 0.01),
            color: bird.color,
            opacity: 0.6, 
            stroke: 1.5,
            dashLength: 0.2,
            dashGap: 0.1,
            dashTime: 12000, // Slow movement
            dashOffset: 0
         });
      }
    });
    
    return allPaths;
  }, [birds, selectedBirdId]);

  // 2. Custom 3D Bird Object Animation
  useEffect(() => {
    if (!globeEl.current || !selectedBirdId) return;

    const bird = birds.find(b => b.id === selectedBirdId);
    if (!bird || bird.path.length < 2) return;

    // --- Create the Bird Mesh ---
    const color = new THREE.Color(bird.color);
    
    // Create a group to hold geometry and lights
    const birdGroup = new THREE.Group();

    // Geometry: A sleek tetrahedron/cone hybrid for a bird-like shape
    const geometry = new THREE.ConeGeometry(0.8, 3, 5);
    geometry.rotateX(Math.PI / 2); // Rotate to point forward
    
    const material = new THREE.MeshPhongMaterial({ 
      color: color, 
      emissive: color, 
      emissiveIntensity: 0.5,
      shininess: 100,
      flatShading: true
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    birdGroup.add(mesh);

    // Light: A point light to illuminate the ground/path beneath
    const light = new THREE.PointLight(bird.color, 3, 20);
    light.position.set(0, 0, 0);
    birdGroup.add(light);

    // Add to Globe Scene
    const scene = globeEl.current.scene();
    scene.add(birdGroup);

    // --- Animation Loop ---
    let frameId: number;
    const duration = 15000; // Match dashTime of the trail
    
    const animate = () => {
      const now = Date.now();
      const t = (now % duration) / duration; // 0..1 cycle
      
      // 1. Calculate Position
      // The path is discrete points. We interpolate between them.
      const path = bird.path;
      const fwdIdx = t * (path.length - 1);

      const i = Math.floor(fwdIdx);
      const nextI = Math.min(i + 1, path.length - 1);
      const alpha = fwdIdx - i;

      const p1 = path[i];
      const p2 = path[nextI];

      if (!p1 || !p2) return; // Safety

      const lat = p1.lat + (p2.lat - p1.lat) * alpha;
      const lng = p1.lng + (p2.lng - p1.lng) * alpha;
      
      // 2. Get Cartesian Coords
      // Altitude: higher than the path (0.01) so it floats
      const alt = 0.08; 
      const coords = globeEl.current!.getCoords(lat, lng, alt);
      birdGroup.position.set(coords.x, coords.y, coords.z);

      // 3. Orientation (Look at next point)
      const lookAheadT = (t + 0.01) % 1;
      const laIdx = lookAheadT * (path.length - 1);
      const laI = Math.floor(laIdx);
      const laNextI = Math.min(laI + 1, path.length - 1);
      const laAlpha = laIdx - laI;
      const lap1 = path[laI];
      const lap2 = path[laNextI];
      
      const laLat = lap1.lat + (lap2.lat - lap1.lat) * laAlpha;
      const laLng = lap1.lng + (lap2.lng - lap1.lng) * laAlpha;
      const nextCoords = globeEl.current!.getCoords(laLat, laLng, alt);
      
      birdGroup.lookAt(new THREE.Vector3(nextCoords.x, nextCoords.y, nextCoords.z));
      
      // 4. Scale Pulse (Breathing effect)
      const scale = 1 + Math.sin(now * 0.005) * 0.2;
      mesh.scale.set(scale, scale, scale);

      frameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      scene.remove(birdGroup);
      geometry.dispose();
      material.dispose();
      // light.dispose() // PointLight doesn't have dispose
    };
  }, [selectedBirdId, birds]);

  // 3. POI Data (Labels + Rings)
  const activeBird = birds.find(b => b.id === selectedBirdId);
  
  const poiData = useMemo(() => {
    if (!showPOIs) return [];
    if (selectedBirdId && activeBird) {
      return activeBird.pointsOfInterest.map(p => ({ ...p, color: '#10b981' })); 
    }
    return [];
  }, [showPOIs, selectedBirdId, activeBird]);

  // 4. Environmental Data (Points)
  const envData = useMemo(() => {
    if (!showEnv) return [];
    if (selectedBirdId && activeBird) {
       return activeBird.environmentalFactors.map(e => ({ ...e, color: '#f59e0b' }));
    }
    return [];
  }, [showEnv, selectedBirdId, activeBird]);

  // 5. Start/End labels (Always show for selected bird)
  const routeLabels = useMemo(() => {
     if (selectedBirdId && activeBird && activeBird.path.length > 0) {
         return [
            { lat: activeBird.path[0].lat, lng: activeBird.path[0].lng, text: "Start", color: activeBird.color, size: 0.5 },
            { lat: activeBird.path[activeBird.path.length-1].lat, lng: activeBird.path[activeBird.path.length-1].lng, text: "End", color: activeBird.color, size: 0.5 }
         ];
     }
     return [];
  }, [selectedBirdId, activeBird]);


  // Focus on the selected bird
  useEffect(() => {
    if (selectedBirdId && globeEl.current) {
      const bird = birds.find(b => b.id === selectedBirdId);
      if (bird && bird.path.length > 0) {
        const midIndex = Math.floor(bird.path.length / 2);
        const centerPoint = bird.path[midIndex];
        
        globeEl.current.pointOfView({
          lat: centerPoint.lat,
          lng: centerPoint.lng,
          altitude: 1.8
        }, 1500);
      }
    }
  }, [selectedBirdId, birds]);

  // Auto-rotate
  useEffect(() => {
    if (globeEl.current) {
      globeEl.current.controls().autoRotate = !selectedBirdId; // Stop rotating when inspecting a bird
      globeEl.current.controls().autoRotateSpeed = 0.5;
    }
  }, [globeReady, selectedBirdId]);

  return (
    <div className="absolute inset-0 z-0">
      <Globe
        ref={globeEl}
        onGlobeReady={() => setGlobeReady(true)}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
        backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
        
        // PATHS
        pathsData={pathsData}
        pathPoints="coords"
        
        // Updated accessors for {lat, lng, alt} structure
        pathPointLat={(p: any) => p.lat}
        pathPointLng={(p: any) => p.lng}
        pathPointAlt={(p: any) => p.alt}
        
        // Dynamic visual properties based on data attributes
        pathColor={(d: any) => {
          // Map opacity to alpha channel
          if (d.opacity !== undefined && d.color) {
             const c = new THREE.Color(d.color);
             return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${d.opacity})`;
          }
          return d.color;
        }}
        pathDashLength={(d: any) => d.dashLength}
        pathDashGap={(d: any) => d.dashGap}
        pathDashInitialGap={(d: any) => d.dashOffset}
        pathDashAnimateTime={(d: any) => d.dashTime}
        pathStroke={(d: any) => d.stroke}
        
        onPathClick={(path: any) => {
          // Handle clicks on any layer (ids might have -glow, -head suffixes)
          const realId = path.id.split('-')[0];
          onBirdSelect(realId);
        }}

        // POI LAYERS (Rings for visibility + Labels for info)
        ringsData={poiData}
        ringColor={() => '#10b981'}
        ringMaxRadius={3}
        ringPropagationSpeed={3}
        ringRepeatPeriod={1000}

        // ENV LAYERS (Points)
        pointsData={envData}
        pointColor={() => '#f59e0b'}
        pointAltitude={0.05}
        pointRadius={0.5}
        pointLabel={(d: any) => `
          <div style="background: rgba(0,0,0,0.8); color: white; padding: 8px; border-radius: 4px; font-family: sans-serif;">
            <strong style="color: #fbbf24">${d.label}</strong><br/>
            <span style="font-size: 10px; opacity: 0.8">${d.description}</span>
          </div>
        `}

        // LABELS (Mixed: Route Start/End + POIs)
        labelsData={[...routeLabels, ...poiData]}
        labelLat="lat"
        labelLng="lng"
        labelText={(d: any) => d.text || d.label}
        labelColor={(d: any) => d.color}
        labelSize={(d: any) => d.size || 1.0}
        labelDotRadius={(d: any) => d.text ? 0.4 : 0.3} // Smaller dots for POIs
        labelResolution={2}
        labelAltitude={0.01}
      />
    </div>
  );
};

export default GlobeViz;