import { createFileRoute, Navigate } from '@tanstack/react-router';
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { AuthShowcase } from "../components/auth-showcase";
import { CreateTodo } from "../components/create-todo";
import { TodoList } from "../components/todos-list";
import { todosQueryOptions, todoStatsQueryOptions } from "../queries/todos.queries";
import { useSession } from "../utils/auth-client";
import * as THREE from 'three';

function TodosPage() {
  const { data: session, isPending: isSessionLoading } = useSession();
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const geometryMeshesRef = useRef<THREE.Mesh[]>([]);
  const lightsRef = useRef<THREE.Light[]>([]);
  
  const { data: todos, isLoading: isTodosLoading, error } = useQuery({
    ...todosQueryOptions(),
    enabled: !!session?.user,
  });

  const { data: stats } = useQuery({
    ...todoStatsQueryOptions(),
    enabled: !!session?.user,
  });

  // Mouse tracking and scroll effects
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      });
    };

    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('scroll', handleScroll);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Enhanced Three.js animated background with spectacular effects
  useEffect(() => {
    if (!mountRef.current || !session?.user) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0a0a2e, 20, 100);
    
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountRef.current.appendChild(renderer.domElement);
    
    sceneRef.current = scene;
    rendererRef.current = renderer;

    // Enhanced particle system with productivity-themed effects
    const particleCount = 3000;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const velocities = new Float32Array(particleCount * 3);
    
    const productivityColors = [
      new THREE.Color(0x10b981), // Success green
      new THREE.Color(0x3b82f6), // Primary blue
      new THREE.Color(0x8b5cf6), // Purple magic
      new THREE.Color(0xf59e0b), // Warning amber
      new THREE.Color(0xef4444), // Urgent red
      new THREE.Color(0x06b6d4), // Cyan fresh
      new THREE.Color(0xec4899), // Pink energy
    ];
    
    for (let i = 0; i < particleCount; i++) {
      // Create clusters around productivity zones
      const clusterIndex = Math.floor(i / (particleCount / 5));
      const clusterRadius = 15 + clusterIndex * 8;
      const angle = Math.random() * Math.PI * 2;
      const height = (Math.random() - 0.5) * 40;
      
      positions[i * 3] = Math.cos(angle) * clusterRadius + (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = height + Math.sin(i * 0.1) * 5;
      positions[i * 3 + 2] = Math.sin(angle) * clusterRadius + (Math.random() - 0.5) * 10;
      
      // Assign colors based on productivity themes
      const color = productivityColors[clusterIndex % productivityColors.length];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
      
      sizes[i] = Math.random() * 4 + 1;
      
      // Add gentle floating motion
      velocities[i * 3] = (Math.random() - 0.5) * 0.01;
      velocities[i * 3 + 1] = Math.random() * 0.005;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.01;
    }
    
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    
    const particleMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        completionRatio: { value: stats ? stats.completed / stats.total : 0 },
      },
      vertexShader: `
        attribute float size;
        attribute vec3 color;
        varying vec3 vColor;
        uniform float time;
        uniform float completionRatio;
        
        void main() {
          vColor = color;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          
          // Dynamic sizing based on completion and time
          float completionGlow = completionRatio * 0.5 + 0.5;
          float timeWave = sin(time * 3.0 + position.x * 0.02 + position.y * 0.02 + position.z * 0.02) * 0.3 + 0.7;
          float finalSize = size * completionGlow * timeWave;
          
          gl_PointSize = finalSize * (400.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        
        void main() {
          float dist = distance(gl_PointCoord, vec2(0.5));
          if (dist > 0.5) discard;
          
          // Create productivity-themed sparkle pattern
          float alpha = 1.0 - dist * 2.0;
          alpha = pow(alpha, 1.5);
          
          // Add checkmark-like sparkle effect
          float sparkle = 0.0;
          vec2 coord = gl_PointCoord - 0.5;
          
          // Create cross/check pattern
          if (abs(coord.x) < 0.1 || abs(coord.y) < 0.1) {
            sparkle = 1.0 - length(coord) * 3.0;
          }
          
          sparkle = max(0.0, sparkle);
          vec3 finalColor = vColor * (1.0 + sparkle * 2.0);
          
          gl_FragColor = vec4(finalColor, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });
    
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);
    particlesRef.current = particles;

    // Productivity-themed floating geometries
    const productivityShapes = [
      new THREE.BoxGeometry(1.5, 1.5, 1.5), // Task blocks
      new THREE.SphereGeometry(1, 32, 32), // Goals
      new THREE.RingGeometry(0.5, 1.2, 16), // Priorities
      new THREE.OctahedronGeometry(1.2), // Achievements
      new THREE.TetrahedronGeometry(1.3), // Milestones
      new THREE.TorusGeometry(0.8, 0.3, 16, 100), // Workflows
      new THREE.DodecahedronGeometry(1), // Complex projects
      new THREE.CylinderGeometry(0.8, 0.8, 1.6, 32), // Progress bars
    ];

    const productivityMaterials = productivityColors.map((color) => 
      new THREE.MeshPhongMaterial({ 
        color: color,
        emissive: new THREE.Color(color).multiplyScalar(0.1),
        wireframe: Math.random() > 0.6,
        transparent: true,
        opacity: 0.7,
        emissiveIntensity: 0.2 + Math.random() * 0.3
      })
    );

    // Enhanced lighting system
    const ambientLight = new THREE.AmbientLight(0x2a2a4a, 0.4);
    scene.add(ambientLight);
    
    const lights: THREE.Light[] = [];
    
    // Create dynamic productivity-themed lights
    const lightConfigs = [
      { color: 0x10b981, intensity: 1.2, position: [20, 10, 20] }, // Success
      { color: 0x3b82f6, intensity: 1.0, position: [-20, 15, 10] }, // Focus  
      { color: 0x8b5cf6, intensity: 0.8, position: [0, 20, -20] }, // Creativity
      { color: 0xf59e0b, intensity: 0.9, position: [15, -10, 25] }, // Energy
      { color: 0xec4899, intensity: 0.7, position: [-15, 5, -15] }, // Passion
    ];
    
    lightConfigs.forEach((config) => {
      const light = new THREE.PointLight(config.color, config.intensity, 50);
      light.position.set(
        config.position[0],
        config.position[1], 
        config.position[2]
      );
      light.castShadow = true;
      light.shadow.mapSize.width = 1024;
      light.shadow.mapSize.height = 1024;
      scene.add(light);
      lights.push(light);
    });
    
    lightsRef.current = lights;

    const geometryMeshes: THREE.Mesh[] = [];
    
    // Create floating productivity objects
    for (let i = 0; i < 30; i++) {
      const geometry = productivityShapes[Math.floor(Math.random() * productivityShapes.length)];
      const material = productivityMaterials[Math.floor(Math.random() * productivityMaterials.length)].clone();
      const mesh = new THREE.Mesh(geometry, material);
      
      // Arrange in a more structured, productivity-focused layout
      const ring = Math.floor(i / 10);
      const angleInRing = (i % 10) * (Math.PI * 2) / 10;
      const radius = 25 + ring * 12;
      
      mesh.position.x = Math.cos(angleInRing) * radius + (Math.random() - 0.5) * 8;
      mesh.position.y = (Math.random() - 0.5) * 30 + Math.sin(i) * 10;
      mesh.position.z = Math.sin(angleInRing) * radius + (Math.random() - 0.5) * 8;
      
      mesh.rotation.x = Math.random() * Math.PI * 2;
      mesh.rotation.y = Math.random() * Math.PI * 2;
      mesh.rotation.z = Math.random() * Math.PI * 2;
      
      // Enhanced animation properties
      mesh.userData = {
        originalScale: 0.3 + Math.random() * 0.5,
        rotationSpeed: {
          x: (Math.random() - 0.5) * 0.015,
          y: (Math.random() - 0.5) * 0.02,
          z: (Math.random() - 0.5) * 0.01,
        },
        floatSpeed: 0.001 + Math.random() * 0.002,
        floatAmplitude: 2 + Math.random() * 3,
        floatOffset: Math.random() * Math.PI * 2,
        orbitSpeed: 0.0005 + Math.random() * 0.001,
        completionBoost: 1,
      };
      
      mesh.scale.setScalar(mesh.userData.originalScale);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      
      scene.add(mesh);
      geometryMeshes.push(mesh);
    }
    
    geometryMeshesRef.current = geometryMeshes;
    camera.position.set(0, 5, 35);

    // Enhanced animation loop with productivity-aware effects
    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);
      
      const time = Date.now() * 0.001;
      const completionRatio = stats ? (stats.completed / Math.max(stats.total, 1)) : 0;
      
      // Update particle effects based on productivity
      if (particleMaterial.uniforms) {
        particleMaterial.uniforms.time.value = time;
        particleMaterial.uniforms.completionRatio.value = completionRatio;
      }
      
      // Animate geometry meshes with productivity-aware behavior
      geometryMeshes.forEach((mesh, index) => {
        const userData = mesh.userData;
        
        // Enhanced completion-based scaling
        const completionBoost = 1 + completionRatio * 0.5;
        userData.completionBoost = THREE.MathUtils.lerp(userData.completionBoost, completionBoost, 0.02);
        
        // Complex rotation with completion influence
        mesh.rotation.x += userData.rotationSpeed.x * userData.completionBoost;
        mesh.rotation.y += userData.rotationSpeed.y * userData.completionBoost;
        mesh.rotation.z += userData.rotationSpeed.z * userData.completionBoost;
        
        // Multi-layered floating motion
        const floatY = Math.sin(time * userData.floatSpeed + userData.floatOffset) * userData.floatAmplitude;
        const floatX = Math.cos(time * userData.floatSpeed * 0.7 + userData.floatOffset) * 1;
        const floatZ = Math.sin(time * userData.floatSpeed * 1.3 + userData.floatOffset) * 1;
        
        mesh.position.y += floatY * 0.01;
        mesh.position.x += floatX * 0.005;
        mesh.position.z += floatZ * 0.005;
        
        // Orbital motion around center
        const orbitAngle = time * userData.orbitSpeed + index;
        const orbitRadius = 25 + Math.floor(index / 10) * 12;
        const targetX = Math.cos(orbitAngle) * orbitRadius;
        const targetZ = Math.sin(orbitAngle) * orbitRadius;
        
        mesh.position.x = THREE.MathUtils.lerp(mesh.position.x, targetX, 0.005);
        mesh.position.z = THREE.MathUtils.lerp(mesh.position.z, targetZ, 0.005);
        
        // Dynamic scaling with completion celebration
        const pulseScale = 1 + Math.sin(time * 2 + index * 0.5) * 0.1;
        const finalScale = userData.originalScale * pulseScale * userData.completionBoost;
        mesh.scale.setScalar(finalScale);
        
        // Completion celebration effect
        if (completionRatio > 0.8) {
          const celebrationScale = 1 + Math.sin(time * 5 + index) * 0.2;
          mesh.scale.multiplyScalar(celebrationScale);
        }
        
        // Dynamic opacity and material effects
        const distance = mesh.position.distanceTo(camera.position);
        const baseOpacity = Math.max(0.3, 1 - distance / 60);
        const timeOpacity = 0.8 + Math.sin(time * 2 + index) * 0.2;
        if (mesh.material instanceof THREE.Material) {
          mesh.material.opacity = baseOpacity * timeOpacity * userData.completionBoost;
        }
      });
      
      // Animate dynamic lights with productivity themes
      lights.forEach((light, index) => {
        const angle = time * (0.3 + index * 0.1) + (index / lights.length) * Math.PI * 2;
        const radius = 20 + Math.sin(time * 0.5 + index) * 8;
        const height = Math.sin(time * 0.4 + index) * 15;
        
        light.position.set(
          Math.cos(angle) * radius,
          height,
          Math.sin(angle) * radius
        );
        
        // Intensity based on completion ratio and time
        const baseIntensity = 0.8 + completionRatio * 0.5;
        const timeVariation = Math.sin(time * 1.5 + index) * 0.3;
        light.intensity = baseIntensity + timeVariation;
      });
      
      // Enhanced camera movement with mouse and scroll interaction
      const scrollInfluence = scrollY * 0.01;
      
      camera.position.x = Math.sin(time * 0.1) * 3 + mousePosition.x * 4;
      camera.position.y = 5 + Math.cos(time * 0.15) * 2 + mousePosition.y * 2 - scrollInfluence;
      camera.position.z = 35 + Math.sin(time * 0.08) * 2;
      
      // Look at center with slight offset
      camera.lookAt(
        mousePosition.x * 2,
        mousePosition.y * 1,
        0
      );
      
      renderer.render(scene, camera);
    };
    
    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      
      // Enhanced cleanup
      productivityShapes.forEach(geometry => geometry.dispose());
      productivityMaterials.forEach(material => material.dispose());
      geometryMeshes.forEach(mesh => {
        scene.remove(mesh);
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach(mat => mat.dispose());
        } else {
          mesh.material.dispose();
        }
      });
      
      if (particlesRef.current) {
        particlesRef.current.geometry.dispose();
        if (particlesRef.current.material instanceof THREE.Material) {
          particlesRef.current.material.dispose();
        }
      }
      
      lights.forEach(light => scene.remove(light));
      scene.remove(ambientLight);
      
      renderer.dispose();
    };
  }, [session?.user, stats, mousePosition, scrollY]);

  if (isSessionLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center relative overflow-hidden">
        {/* Loading background effects */}
        <div className="absolute inset-0 opacity-20">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-ping"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${1 + Math.random()}s`
              }}
            >
              <div className={`w-1 h-1 rounded-full ${
                i % 3 === 0 ? 'bg-purple-400' :
                i % 3 === 1 ? 'bg-blue-400' : 'bg-green-400'
              }`}></div>
            </div>
          ))}
        </div>
        
        <div className="flex flex-col items-center gap-6 text-white relative z-10">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
            <div className="absolute inset-0 w-16 h-16 border-4 border-blue-500 border-b-transparent rounded-full animate-spin animate-reverse"></div>
            <div className="absolute inset-2 w-12 h-12 border-2 border-green-500 border-l-transparent rounded-full animate-spin" style={{animationDuration: '0.8s'}}></div>
          </div>
          <div className="text-center">
            <span className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-blue-400 to-green-400 bg-clip-text text-transparent animate-pulse">
              Loading your productivity universe...
            </span>
            <div className="mt-2 flex items-center justify-center gap-1">
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Enhanced Three.js Background */}
      <div 
        ref={mountRef} 
        className="fixed inset-0 z-0"
        style={{ pointerEvents: 'none' }}
      />

      {/* Floating productivity sparkles */}
      <div className="fixed inset-0 z-5 pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className="absolute animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 2}s`
            }}
          >
            <div className={`w-1 h-1 rounded-full blur-sm ${
              i % 5 === 0 ? 'bg-green-400' :
              i % 5 === 1 ? 'bg-blue-400' :
              i % 5 === 2 ? 'bg-purple-400' :
              i % 5 === 3 ? 'bg-yellow-400' : 'bg-pink-400'
            } opacity-70`}></div>
          </div>
        ))}
      </div>

      {/* Enhanced Header */}
      <div className="sticky top-0 border-b border-white/20 bg-black/30 backdrop-blur-2xl z-20 shadow-2xl">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6 group">
              <div className="relative">
                <div className="p-4 bg-gradient-to-r from-blue-500 via-purple-500 to-green-500 rounded-2xl shadow-2xl transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 overflow-hidden">
                  {/* Sparkle sweep effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-30 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-all duration-700"></div>
                  
                  <svg className="w-10 h-10 text-white relative z-10 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                  </svg>
                  
                  {/* Corner sparkles */}
                  <div className="absolute top-1 right-1 w-2 h-2 bg-white rounded-full opacity-80 animate-ping"></div>
                  <div className="absolute bottom-1 left-1 w-1 h-1 bg-yellow-300 rounded-full opacity-70 animate-pulse"></div>
                </div>
                
                {/* Completion celebration ring */}
                {stats && stats.completed > 0 && (
                  <div className="absolute -inset-2 border-2 border-green-400 rounded-3xl opacity-60 animate-pulse"></div>
                )}
              </div>
              
              <div className="relative">
                <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-green-400 bg-clip-text text-transparent group-hover:scale-105 transition-transform duration-300">
                  TodoMaster
                </h1>
                <p className="text-slate-300 mt-2 text-lg font-light">
                  ✨ Your magical productivity companion
                </p>
                
                {/* Achievement badges */}
                {stats && stats.completed > 0 && (
                  <div className="absolute -top-3 -right-8 flex items-center gap-1">
                    {stats.completed >= 10 && <span className="text-yellow-400 animate-bounce">🏆</span>}
                    {stats.completed >= 5 && <span className="text-green-400 animate-pulse">⭐</span>}
                    {stats.completed >= 1 && <span className="text-blue-400 animate-bounce delay-100">✨</span>}
                  </div>
                )}
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-2xl blur-lg"></div>
              <div className="relative">
                <AuthShowcase />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-12 relative z-10">
        <div className="space-y-12">
          {/* Enhanced Stats Overview */}
          {stats && stats.total > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              {/* Total Tasks */}
              <div className="group relative overflow-hidden bg-gradient-to-br from-blue-500/20 via-blue-600/15 to-cyan-500/20 backdrop-blur-2xl border border-blue-500/30 rounded-3xl p-8 transform hover:scale-105 hover:-translate-y-2 transition-all duration-500 hover:shadow-2xl hover:shadow-blue-500/25">
                {/* Animated background */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                {/* Sparkle trail */}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="w-2 h-2 bg-blue-300 rounded-full animate-ping"></div>
                </div>
                
                <div className="flex items-center gap-4 relative z-10">
                  <div className="p-3 bg-blue-500/30 rounded-2xl group-hover:scale-110 transition-transform duration-300 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-500"></div>
                    <svg className="w-8 h-8 text-blue-400 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-4xl font-bold text-white group-hover:scale-110 transition-transform duration-300">
                      {stats.total}
                    </div>
                    <div className="text-blue-200 text-lg font-medium flex items-center gap-2">
                      <span>📋</span> Total Tasks
                    </div>
                    <div className="text-blue-300/70 text-sm mt-1">
                      Keep building your empire!
                    </div>
                  </div>
                </div>
              </div>
              
              {/* In Progress */}
              <div className="group relative overflow-hidden bg-gradient-to-br from-yellow-500/20 via-orange-500/15 to-amber-500/20 backdrop-blur-2xl border border-yellow-500/30 rounded-3xl p-8 transform hover:scale-105 hover:-translate-y-2 transition-all duration-500 hover:shadow-2xl hover:shadow-yellow-500/25">
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="w-2 h-2 bg-yellow-300 rounded-full animate-ping"></div>
                </div>
                
                <div className="flex items-center gap-4 relative z-10">
                  <div className="p-3 bg-yellow-500/30 rounded-2xl group-hover:scale-110 transition-transform duration-300 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-500"></div>
                    <svg className="w-8 h-8 text-yellow-400 relative z-10 animate-spin" style={{animationDuration: '3s'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-4xl font-bold text-white group-hover:scale-110 transition-transform duration-300">
                      {stats.active}
                    </div>
                    <div className="text-yellow-200 text-lg font-medium flex items-center gap-2">
                      <span>⚡</span> In Progress
                    </div>
                    <div className="text-yellow-300/70 text-sm mt-1">
                      {stats.active === 0 ? "Time to start something!" : "You're on fire! 🔥"}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Completed */}
              <div className="group relative overflow-hidden bg-gradient-to-br from-green-500/20 via-emerald-500/15 to-teal-500/20 backdrop-blur-2xl border border-green-500/30 rounded-3xl p-8 transform hover:scale-105 hover:-translate-y-2 transition-all duration-500 hover:shadow-2xl hover:shadow-green-500/25">
                <div className="absolute inset-0 bg-gradient-to-r from-green-400/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                {/* Celebration sparkles for completed tasks */}
                {stats.completed > 0 && (
                  <>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="w-2 h-2 bg-green-300 rounded-full animate-ping"></div>
                    </div>
                    <div className="absolute top-4 right-8 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">
                      <div className="w-1 h-1 bg-yellow-300 rounded-full animate-bounce"></div>
                    </div>
                  </>
                )}
                
                <div className="flex items-center gap-4 relative z-10">
                  <div className="p-3 bg-green-500/30 rounded-2xl group-hover:scale-110 transition-transform duration-300 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-500"></div>
                    <svg className="w-8 h-8 text-green-400 relative z-10 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-4xl font-bold text-white group-hover:scale-110 transition-transform duration-300 flex items-center gap-2">
                      {stats.completed}
                      {stats.completed > 0 && <span className="text-2xl animate-bounce">🎉</span>}
                    </div>
                    <div className="text-green-200 text-lg font-medium flex items-center gap-2">
                      <span>✅</span> Completed
                    </div>
                    <div className="text-green-300/70 text-sm mt-1">
                      {stats.completed === 0 ? "First victory awaits!" : 
                       stats.completed >= 10 ? "Productivity legend! 🏆" :
                       stats.completed >= 5 ? "You're crushing it! ⭐" : "Great momentum! 🚀"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Create Todo Section */}
          <div className="relative group">
            <div className="absolute -inset-4 bg-gradient-to-r from-purple-500/20 via-blue-500/20 to-green-500/20 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-2xl rounded-3xl border border-white/20 overflow-hidden">
              {/* Animated header stripe */}
              <div className="h-1 bg-gradient-to-r from-purple-500 via-blue-500 to-green-500 opacity-60"></div>
              <div className="p-8">
                <CreateTodo />
              </div>
            </div>
          </div>
          
          {/* Todo List Section */}
          <div className="relative">
            <div className="mb-8 text-center">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 via-blue-400 to-green-400 bg-clip-text text-transparent mb-3">
                {stats && stats.total > 0 ? "Your Task Universe" : "Ready to Start Your Journey?"}
              </h2>
              <p className="text-slate-400 text-lg">
                {stats && stats.total > 0 ? 
                  `${stats.completed} completed out of ${stats.total} tasks` : 
                  "Create your first task above to begin your productivity adventure!"}
              </p>
            </div>

            {isTodosLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="flex flex-col items-center gap-6 relative">
                  {/* Enhanced loading animation */}
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-purple-500/30 rounded-full"></div>
                    <div className="absolute inset-0 w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                    <div className="absolute inset-2 w-12 h-12 border-4 border-blue-500/30 rounded-full"></div>
                    <div className="absolute inset-2 w-12 h-12 border-4 border-blue-500 border-r-transparent rounded-full animate-spin animate-reverse"></div>
                    <div className="absolute inset-4 w-8 h-8 border-2 border-green-500 border-b-transparent rounded-full animate-spin" style={{animationDuration: '0.8s'}}></div>
                  </div>
                  
                  <div className="text-center">
                    <span className="text-2xl font-semibold bg-gradient-to-r from-purple-400 via-blue-400 to-green-400 bg-clip-text text-transparent animate-pulse">
                      Loading your tasks...
                    </span>
                    <div className="mt-3 flex items-center justify-center gap-2">
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                  </div>
                  
                  {/* Loading sparkles */}
                  {[...Array(8)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute animate-ping"
                      style={{
                        left: `${50 + Math.cos(i * Math.PI / 4) * 40}%`,
                        top: `${50 + Math.sin(i * Math.PI / 4) * 40}%`,
                        animationDelay: `${i * 0.1}s`,
                        animationDuration: '1.5s'
                      }}
                    >
                      <div className="w-1 h-1 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full"></div>
                    </div>
                  ))}
                </div>
              </div>
            ) : error ? (
              <div className="text-center py-20 relative">
                {/* Error background effects */}
                <div className="absolute inset-0 opacity-10">
                  {[...Array(20)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute animate-pulse"
                      style={{
                        left: `${Math.random() * 100}%`,
                        top: `${Math.random() * 100}%`,
                        animationDelay: `${Math.random() * 2}s`
                      }}
                    >
                      <div className="w-1 h-1 bg-red-400 rounded-full"></div>
                    </div>
                  ))}
                </div>
                
                <div className="relative z-10">
                  <div className="inline-flex p-8 bg-gradient-to-br from-red-500/20 to-pink-500/20 rounded-3xl w-32 h-32 mx-auto mb-8 items-center justify-center backdrop-blur-sm border border-red-500/30 group hover:scale-110 transition-transform duration-300">
                    <svg className="w-16 h-16 text-red-400 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-red-400 mb-4">Oops! Something went wrong</h3>
                  <p className="text-slate-400 mb-8 text-lg max-w-md mx-auto">
                    We couldn't load your tasks right now. Don't worry, they're still safe!
                  </p>
                  <button
                    onClick={() => window.location.reload()}
                    className="group inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-red-500/20 to-pink-500/20 hover:from-red-500/30 hover:to-pink-500/30 text-red-300 hover:text-red-200 rounded-2xl transition-all duration-300 border border-red-500/30 hover:border-red-500/50 transform hover:scale-105 hover:-translate-y-1 backdrop-blur-sm"
                  >
                    <svg className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span className="font-semibold">Refresh & Try Again</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative">
                {todos && todos.length > 0 ? (
                  <div className="relative">
                    <div className="absolute -inset-2 bg-gradient-to-r from-purple-500/10 via-blue-500/10 to-green-500/10 rounded-3xl blur-xl"></div>
                    <div className="relative">
                      <TodoList todos={todos} />
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-20 relative">
                    {/* Empty state sparkles */}
                    <div className="absolute inset-0 opacity-20">
                      {[...Array(15)].map((_, i) => (
                        <div
                          key={i}
                          className="absolute animate-pulse"
                          style={{
                            left: `${20 + Math.random() * 60}%`,
                            top: `${20 + Math.random() * 60}%`,
                            animationDelay: `${Math.random() * 3}s`,
                            animationDuration: `${2 + Math.random()}s`
                          }}
                        >
                          <div className="w-1 h-1 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full"></div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="relative z-10">
                      <div className="inline-flex p-8 bg-gradient-to-br from-purple-500/20 to-blue-500/20 rounded-3xl w-32 h-32 mx-auto mb-8 items-center justify-center backdrop-blur-sm border border-purple-500/30 group hover:scale-110 transition-transform duration-300">
                        <svg className="w-16 h-16 text-purple-400 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                      </div>
                      <h3 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent mb-4">
                        Ready to Get Started? ✨
                      </h3>
                      <p className="text-slate-400 mb-8 text-lg max-w-md mx-auto">
                        Your productivity journey begins with a single task. Create one above and watch the magic happen!
                      </p>
                      <div className="flex items-center justify-center gap-6 text-sm text-slate-500">
                        <div className="flex items-center gap-2">
                          <span className="text-purple-400">🚀</span>
                          <span>Start small</span>
                        </div>
                        <div className="w-1 h-1 bg-slate-500 rounded-full"></div>
                        <div className="flex items-center gap-2">
                          <span className="text-blue-400">📈</span>
                          <span>Build momentum</span>
                        </div>
                        <div className="w-1 h-1 bg-slate-500 rounded-full"></div>
                        <div className="flex items-center gap-2">
                          <span className="text-green-400">🎯</span>
                          <span>Achieve goals</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Enhanced Footer */}
      <footer className="border-t border-white/20 bg-black/30 backdrop-blur-2xl mt-20 relative z-10">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="text-center relative">
            {/* Footer sparkles */}
            <div className="absolute inset-0 opacity-30">
              {[...Array(10)].map((_, i) => (
                <div
                  key={i}
                  className="absolute animate-pulse"
                  style={{
                    left: `${10 + i * 8}%`,
                    top: `${20 + Math.sin(i) * 30}%`,
                    animationDelay: `${i * 0.2}s`,
                    animationDuration: `${2 + Math.random()}s`
                  }}
                >
                  <div className="w-1 h-1 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full"></div>
                </div>
              ))}
            </div>
            
            <div className="relative z-10">
              <p className="text-slate-300 text-lg font-light mb-4">
                ✨ Built with React, Hono, and Drizzle ORM • Crafted with passion ✨
              </p>
              <div className="flex items-center justify-center gap-6 text-sm text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="text-green-400">🌱</span>
                  <span>Grow daily</span>
                </div>
                <div className="w-1 h-1 bg-slate-500 rounded-full"></div>
                <div className="flex items-center gap-2">
                  <span className="text-blue-400">💡</span>
                  <span>Stay inspired</span>
                </div>
                <div className="w-1 h-1 bg-slate-500 rounded-full"></div>
                <div className="flex items-center gap-2">
                  <span className="text-purple-400">🎯</span>
                  <span>Achieve more</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Custom animations */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes fadeInUp {
            from { 
              opacity: 0; 
              transform: translateY(30px); 
            }
            to { 
              opacity: 1; 
              transform: translateY(0); 
            }
          }
          
          @keyframes slideInUp {
            from { 
              opacity: 0; 
              transform: translateY(40px) scale(0.95); 
            }
            to { 
              opacity: 1; 
              transform: translateY(0) scale(1); 
            }
          }
          
          @keyframes sparkle {
            0%, 100% { 
              opacity: 0.4; 
              transform: scale(0.8); 
            }
            50% { 
              opacity: 1; 
              transform: scale(1.2); 
            }
          }
          
          .animate-fadeInUp {
            animation: fadeInUp 0.8s ease-out forwards;
          }
          
          .animate-slideInUp {
            animation: slideInUp 1s ease-out forwards;
          }
          
          .animate-sparkle {
            animation: sparkle 2s ease-in-out infinite;
          }
          
          .animate-reverse {
            animation-direction: reverse;
          }
          
          .delay-100 { animation-delay: 0.1s; }
          .delay-200 { animation-delay: 0.2s; }
          .delay-300 { animation-delay: 0.3s; }
          .delay-500 { animation-delay: 0.5s; }
        `
      }} />
    </div>
  );
}

export const Route = createFileRoute('/')({
  component: TodosPage,
});