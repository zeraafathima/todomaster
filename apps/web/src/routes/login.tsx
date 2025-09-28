import { createFileRoute, Navigate } from '@tanstack/react-router';
import { useState, useEffect, useRef } from "react";
import { Button } from "@repo/ui/button";
import { Input } from "@repo/ui/input";
import { authClient, useSession } from "../utils/auth-client";
import * as THREE from 'three';

function LoginPage() {
  const { data: session, isPending: isLoading } = useSession();
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const lightsRef = useRef<THREE.Light[]>([]);

  // Mouse tracking for interactive effects
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      });
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Enhanced Three.js setup with particles and dynamic lighting
  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x000000, 10, 50);
    
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountRef.current.appendChild(renderer.domElement);
    
    sceneRef.current = scene;
    rendererRef.current = renderer;

    // Create sparkling particle system
    const particleCount = 2000;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    
    const colorPalette = [
      new THREE.Color(0x6366f1), // Indigo
      new THREE.Color(0x8b5cf6), // Purple  
      new THREE.Color(0x06b6d4), // Cyan
      new THREE.Color(0xf59e0b), // Amber
      new THREE.Color(0xec4899), // Pink
      new THREE.Color(0x10b981), // Emerald
    ];
    
    for (let i = 0; i < particleCount; i++) {
      // Spread particles in a large sphere around the scene
      const radius = Math.random() * 40 + 10;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
      
      const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
      
      sizes[i] = Math.random() * 3 + 1;
    }
    
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    
    const particleMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
      },
      vertexShader: `
        attribute float size;
        attribute vec3 color;
        varying vec3 vColor;
        uniform float time;
        
        void main() {
          vColor = color;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          
          // Add sparkle animation
          float sparkle = sin(time * 2.0 + position.x * 0.1 + position.y * 0.1 + position.z * 0.1) * 0.5 + 0.5;
          gl_PointSize = size * sparkle * 2.0 * (300.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        
        void main() {
          float dist = distance(gl_PointCoord, vec2(0.5));
          if (dist > 0.5) discard;
          
          float alpha = 1.0 - dist * 2.0;
          alpha = pow(alpha, 2.0);
          
          // Create star-like sparkle effect
          float sparkle = max(0.0, 1.0 - dist * 4.0);
          sparkle = pow(sparkle, 3.0);
          
          gl_FragColor = vec4(vColor * (1.0 + sparkle), alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });
    
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);
    particlesRef.current = particles;

    // Enhanced geometries with more variety
    const createGeometries = () => [
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.SphereGeometry(0.8, 32, 32),
      new THREE.OctahedronGeometry(1),
      new THREE.TetrahedronGeometry(1),
      new THREE.DodecahedronGeometry(1),
      new THREE.IcosahedronGeometry(1),
      new THREE.TorusGeometry(0.7, 0.3, 16, 100),
      new THREE.ConeGeometry(0.8, 1.6, 32),
    ];

    const geometries = createGeometries();

    // Enhanced materials with emissive properties
    const createMaterials = () => [
      new THREE.MeshPhongMaterial({ 
        color: 0x6366f1,
        emissive: 0x1a1a3a,
        wireframe: true,
        transparent: true,
        opacity: 0.6,
        emissiveIntensity: 0.2
      }),
      new THREE.MeshPhongMaterial({ 
        color: 0x8b5cf6,
        emissive: 0x2a1a3a,
        wireframe: true,
        transparent: true,
        opacity: 0.6,
        emissiveIntensity: 0.2
      }),
      new THREE.MeshPhongMaterial({ 
        color: 0x06b6d4,
        emissive: 0x1a2a3a,
        wireframe: true,
        transparent: true,
        opacity: 0.6,
        emissiveIntensity: 0.2
      }),
      new THREE.MeshPhongMaterial({ 
        color: 0xf59e0b,
        emissive: 0x3a2a1a,
        wireframe: true,
        transparent: true,
        opacity: 0.6,
        emissiveIntensity: 0.2
      }),
      new THREE.MeshPhongMaterial({ 
        color: 0xec4899,
        emissive: 0x3a1a2a,
        wireframe: true,
        transparent: true,
        opacity: 0.6,
        emissiveIntensity: 0.2
      }),
    ];

    const materials = createMaterials();

    // Dynamic lighting system
    const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
    scene.add(ambientLight);
    
    // Create multiple colored point lights
    const lightColors = [0x6366f1, 0x8b5cf6, 0x06b6d4, 0xf59e0b, 0xec4899];
    const lights: THREE.Light[] = [];
    
    lightColors.forEach((color, index) => {
      const light = new THREE.PointLight(color, 0.8, 30);
      const angle = (index / lightColors.length) * Math.PI * 2;
      light.position.set(
        Math.cos(angle) * 15,
        Math.sin(angle) * 10,
        Math.sin(angle) * 15
      );
      scene.add(light);
      lights.push(light);
    });
    
    lightsRef.current = lights;

    const meshes: THREE.Mesh[] = [];
    
    // Create floating objects with enhanced properties
    for (let i = 0; i < 25; i++) {
      const geometry = geometries[Math.floor(Math.random() * geometries.length)];
      const material = materials[Math.floor(Math.random() * materials.length)].clone();
      const mesh = new THREE.Mesh(geometry, material);
      
      // More spread out positioning
      mesh.position.x = (Math.random() - 0.5) * 40;
      mesh.position.y = (Math.random() - 0.5) * 30;
      mesh.position.z = (Math.random() - 0.5) * 40;
      
      mesh.rotation.x = Math.random() * Math.PI * 2;
      mesh.rotation.y = Math.random() * Math.PI * 2;
      mesh.rotation.z = Math.random() * Math.PI * 2;
      
      // Add custom properties for animation
      mesh.userData = {
        originalScale: Math.random() * 0.5 + 0.5,
        rotationSpeed: {
          x: (Math.random() - 0.5) * 0.02,
          y: (Math.random() - 0.5) * 0.02,
          z: (Math.random() - 0.5) * 0.02,
        },
        floatSpeed: Math.random() * 0.002 + 0.001,
        floatOffset: Math.random() * Math.PI * 2,
      };
      
      mesh.scale.setScalar(mesh.userData.originalScale);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      
      scene.add(mesh);
      meshes.push(mesh);
    }

    camera.position.z = 15;

    // Enhanced animation loop
    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);
      
      const time = Date.now() * 0.001;
      
      // Update particle sparkles
      if (particleMaterial.uniforms) {
        particleMaterial.uniforms.time.value = time;
      }
      
      // Animate floating objects with more complex motion
      meshes.forEach((mesh, index) => {
        const userData = mesh.userData;
        
        // Complex rotation
        mesh.rotation.x += userData.rotationSpeed.x;
        mesh.rotation.y += userData.rotationSpeed.y;
        mesh.rotation.z += userData.rotationSpeed.z;
        
        // Multi-layered floating motion
        mesh.position.y += Math.sin(time * userData.floatSpeed + userData.floatOffset) * 0.003;
        mesh.position.x += Math.cos(time * userData.floatSpeed * 0.7 + userData.floatOffset) * 0.002;
        mesh.position.z += Math.sin(time * userData.floatSpeed * 1.3 + userData.floatOffset) * 0.002;
        
        // Pulsing scale effect
        const pulseScale = 1 + Math.sin(time * 2 + index * 0.5) * 0.1;
        mesh.scale.setScalar(userData.originalScale * pulseScale);
        
        // Dynamic opacity based on distance and time
        const distance = mesh.position.distanceTo(camera.position);
        const opacity = Math.max(0.2, 1 - distance / 30) * (0.8 + Math.sin(time * 3 + index) * 0.2);
        if (mesh.material instanceof THREE.Material) {
          mesh.material.opacity = opacity;
        }
      });
      
      // Animate dynamic lights in orbiting patterns
      lights.forEach((light, index) => {
        const angle = time * 0.5 + (index / lights.length) * Math.PI * 2;
        const radius = 15 + Math.sin(time * 0.3 + index) * 5;
        light.position.set(
          Math.cos(angle) * radius,
          Math.sin(time * 0.4 + index) * 10,
          Math.sin(angle) * radius
        );
        light.intensity = 0.6 + Math.sin(time * 2 + index) * 0.3;
      });
      
      // Subtle camera movement based on time and mouse
      camera.position.x = Math.sin(time * 0.1) * 2 + mousePosition.x * 2;
      camera.position.y = Math.cos(time * 0.15) * 1 + mousePosition.y * 1;
      camera.lookAt(0, 0, 0);
      
      renderer.render(scene, camera);
    };
    
    animate();

    // Handle resize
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
      geometries.forEach(geometry => geometry.dispose());
      materials.forEach(material => material.dispose());
      meshes.forEach(mesh => {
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
  }, [mousePosition]);

  // Redirect if already logged in
  if (session?.user) {
    return <Navigate to="/" />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
          <div className="absolute inset-0 w-16 h-16 border-4 border-blue-500 border-b-transparent rounded-full animate-spin animate-reverse"></div>
        </div>
      </div>
    );
  }

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      if (isSignUp) {
        const result = await authClient.signUp.email({
          email: formData.email,
          password: formData.password,
          name: formData.name,
        });
        
        if (result.error) {
          throw new Error(result.error.message || "Failed to create account");
        }
        
        window.location.href = "http://localhost:5173/";      
      } else {
        const result = await authClient.signIn.email({
          email: formData.email,
          password: formData.password,
        });
        
        if (result.error) {
          throw new Error(result.error.message || "Invalid email or password");
        }
        
        window.location.href = "/";
      }
    } catch (err: any) {
      console.error("Email auth failed:", err);
      setError(err?.message || `Failed to ${isSignUp ? 'create account' : 'sign in'}. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Three.js Canvas */}
      <div 
        ref={mountRef} 
        className="absolute inset-0 z-0"
        style={{ pointerEvents: 'none' }}
      />
      
      {/* Enhanced Grid Pattern with Animation */}
      <div className="absolute inset-0 opacity-20 z-10">
        <div className="absolute inset-0 animate-pulse" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0L60 60M0 60L60 0' stroke='rgba(147, 51, 234, 0.1)' stroke-width='1'/%3E%3Ccircle cx='30' cy='30' r='2' fill='rgba(147, 51, 234, 0.2)'/%3E%3C/svg%3E")`,
          backgroundSize: '60px 60px'
        }}></div>
      </div>

      {/* Enhanced floating sparkle elements with more variety */}
      <div className="absolute inset-0 z-15 pointer-events-none overflow-hidden">
        {/* Primary sparkle layer */}
        {[...Array(40)].map((_, i) => (
          <div
            key={`sparkle-${i}`}
            className="absolute animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 4}s`,
              animationDuration: `${1.5 + Math.random() * 2}s`
            }}
          >
            <div className={`rounded-full blur-sm ${
              i % 6 === 0 ? 'w-2 h-2 bg-gradient-to-r from-purple-400 to-pink-400' :
              i % 6 === 1 ? 'w-1 h-1 bg-gradient-to-r from-blue-400 to-cyan-400' :
              i % 6 === 2 ? 'w-3 h-3 bg-gradient-to-r from-yellow-300 to-orange-400' :
              i % 6 === 3 ? 'w-1 h-1 bg-gradient-to-r from-green-400 to-emerald-400' :
              i % 6 === 4 ? 'w-2 h-2 bg-gradient-to-r from-rose-400 to-pink-500' :
              'w-1 h-1 bg-gradient-to-r from-indigo-400 to-purple-500'
            } opacity-60`}></div>
          </div>
        ))}
        
        {/* Shooting stars */}
        {[...Array(8)].map((_, i) => (
          <div
            key={`shooting-star-${i}`}
            className="absolute animate-ping opacity-40"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 6}s`,
              animationDuration: `${2 + Math.random() * 3}s`
            }}
          >
            <div className="flex items-center gap-1">
              <div className="w-4 h-0.5 bg-gradient-to-r from-transparent via-white to-transparent opacity-80 transform rotate-45"></div>
              <div className="w-2 h-2 bg-gradient-to-r from-yellow-200 to-white rounded-full"></div>
            </div>
          </div>
        ))}
        
        {/* Floating magic symbols */}
        {['✨', '⭐', '🌟', '💫', '🔮', '✦', '◆', '◇'].map((symbol, i) => (
          <div
            key={`symbol-${i}`}
            className="absolute text-2xl opacity-20 animate-bounce"
            style={{
              left: `${10 + (i * 11)}%`,
              top: `${15 + Math.sin(i) * 40}%`,
              animationDelay: `${i * 0.3}s`,
              animationDuration: `${3 + (i % 3)}s`
            }}
          >
            {symbol}
          </div>
        ))}
        
        {/* Glowing orbs */}
        {[...Array(15)].map((_, i) => (
          <div
            key={`orb-${i}`}
            className="absolute animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 2}s`
            }}
          >
            <div className={`rounded-full ${
              i % 5 === 0 ? 'w-8 h-8 bg-purple-500/10 border border-purple-400/30' :
              i % 5 === 1 ? 'w-6 h-6 bg-blue-500/10 border border-blue-400/30' :
              i % 5 === 2 ? 'w-10 h-10 bg-pink-500/10 border border-pink-400/30' :
              i % 5 === 3 ? 'w-4 h-4 bg-yellow-500/10 border border-yellow-400/30' :
              'w-7 h-7 bg-green-500/10 border border-green-400/30'
            } blur-sm`}></div>
          </div>
        ))}
      </div>

      <div className="relative z-20 min-h-screen flex items-center justify-center px-4 pt-20">
        <div className="max-w-md w-full">
          {/* Clean Logo/Brand Section - Just the title */}
          <div className="text-center mb-8 relative">
            {/* Simple background glow for the title */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-96 h-32 bg-gradient-to-r from-purple-500/5 via-blue-500/5 to-pink-500/5 rounded-full blur-3xl"></div>
            </div>
            
            {/* Main TodoMaster Title */}
            <h1 className="text-6xl font-black bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-4 relative z-30 tracking-tight">
              TodoMaster
            </h1>
            
            <p className="text-slate-300 text-lg font-light flex items-center justify-center gap-2 mt-2">
              <span className="animate-bounce text-yellow-300" style={{animationDelay: '0s'}}>✨</span>
              <span>{isSignUp ? "Create your magical workspace" : "Welcome back, champion"}</span>
              <span className="animate-bounce text-pink-300" style={{animationDelay: '0.5s'}}>🌟</span>
            </p>
            
            {/* Simple decorative elements - far from title */}
            <div className="absolute -top-16 left-1/4 text-sm opacity-20 animate-pulse">✦</div>
            <div className="absolute -top-20 right-1/4 text-sm opacity-15 animate-bounce">💫</div>
            <div className="absolute -bottom-8 left-1/3 text-xs opacity-20 animate-ping">✨</div>
            <div className="absolute -bottom-12 right-1/3 text-xs opacity-15 animate-pulse">🌟</div>
          </div>

          {/* Enhanced Error Display */}
          {error && (
            <div className="mb-6 p-4 bg-gradient-to-r from-red-500/20 to-pink-500/20 backdrop-blur-sm border border-red-500/30 rounded-2xl text-red-300 text-sm text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-transparent animate-pulse"></div>
              <div className="relative z-10 flex items-center justify-center gap-2">
                <span className="text-red-400">⚠️</span>
                {error}
              </div>
            </div>
          )}

          {/* Enhanced Main Auth Card */}
          <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-2xl rounded-3xl p-8 border border-white/20 shadow-2xl transform hover:scale-[1.02] transition-all duration-300 relative overflow-hidden group">
            {/* Animated background overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            
            {/* Sparkle border animation */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transform -rotate-45 -translate-x-full group-hover:translate-x-full transition-all duration-1000"></div>
            
            <div className="relative z-10">
              {/* Email Form */}
              <form onSubmit={handleEmailAuth} className="space-y-6">
                {isSignUp && (
                  <div className="transform transition-all duration-500 ease-in-out">
                    <label className=" text-sm font-medium text-slate-200 mb-3 flex items-center gap-2">
                      <span className="text-purple-400">👤</span>
                      Full Name
                    </label>
                    <div className="relative group">
                      <Input
                        type="text"
                        placeholder="Enter your magical name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        className="w-full bg-white/10 border-white/20 text-white placeholder:text-slate-400 rounded-2xl py-4 px-5 focus:border-purple-400 focus:ring-purple-400/30 focus:ring-4 transition-all duration-300 group-hover:bg-white/15"
                      />
                      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-400/20 to-pink-400/20 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 -z-10 blur-sm"></div>
                    </div>
                  </div>
                )}
                
                <div>
                  <label className="text-sm font-medium text-slate-200 mb-3 flex items-center gap-2">
                    <span className="text-blue-400">📧</span>
                    Email Address
                  </label>
                  <div className="relative group">
                    <Input
                      type="email"
                      placeholder="your@awesome.email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      className="w-full bg-white/10 border-white/20 text-white placeholder:text-slate-400 rounded-2xl py-4 px-5 focus:border-blue-400 focus:ring-blue-400/30 focus:ring-4 transition-all duration-300 group-hover:bg-white/15"
                    />
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-400/20 to-cyan-400/20 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 -z-10 blur-sm"></div>
                  </div>
                </div>

                <div>
                  <label className=" text-sm font-medium text-slate-200 mb-3 flex items-center gap-2">
                    <span className="text-green-400">🔐</span>
                    Password
                  </label>
                  <div className="relative group">
                    <Input
                      type="password"
                      placeholder="Your secret key"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                      className="w-full bg-white/10 border-white/20 text-white placeholder:text-slate-400 rounded-2xl py-4 px-5 focus:border-green-400 focus:ring-green-400/30 focus:ring-4 transition-all duration-300 group-hover:bg-white/15"
                    />
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-green-400/20 to-emerald-400/20 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 -z-10 blur-sm"></div>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 hover:from-purple-700 hover:via-pink-700 hover:to-blue-700 text-white py-4 px-6 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-[1.03] hover:-translate-y-1 disabled:opacity-50 disabled:scale-100 disabled:translate-y-0 shadow-2xl hover:shadow-purple-500/25 mt-8 relative overflow-hidden group"
                >
                  {/* Button sparkle effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-white/20 transform -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                  
                  <div className="relative z-10 flex items-center justify-center gap-3">
                    {loading ? (
                      <>
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                          <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                        </div>
                        <span>{isSignUp ? "Creating Magic..." : "Unlocking..."}</span>
                      </>
                    ) : (
                      <>
                        <span className="text-xl">
                          {isSignUp ? "✨" : "🚀"}
                        </span>
                        <span>{isSignUp ? "Create Account" : "Sign In"}</span>
                      </>
                    )}
                  </div>
                </Button>
              </form>

              {/* Enhanced Switch between Sign In / Sign Up */}
              <div className="text-center mt-8 relative">
                <div className="flex items-center justify-center gap-4 mb-4">
                  <div className="h-px bg-gradient-to-r from-transparent via-white/30 to-transparent flex-1"></div>
                  <span className="text-slate-400 text-sm px-4">OR</span>
                  <div className="h-px bg-gradient-to-r from-transparent via-white/30 to-transparent flex-1"></div>
                </div>
                
                <p className="text-slate-300 mb-3">
                  {isSignUp ? "Already part of our universe?" : "New to our magical realm?"}
                </p>
                
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setError(null);
                    setFormData({ name: "", email: "", password: "" });
                  }}
                  className="group relative inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500/20 to-blue-500/20 hover:from-purple-500/30 hover:to-blue-500/30 border border-purple-400/30 hover:border-purple-400/50 text-purple-300 hover:text-purple-200 font-medium rounded-xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-0.5 overflow-hidden"
                >
                  {/* Button glow effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-400/10 to-blue-400/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  
                  <span className="relative z-10 text-lg">
                    {isSignUp ? "🔑" : "✨"}
                  </span>
                  <span className="relative z-10">
                    {isSignUp ? "Sign in instead" : "Create an account"}
                  </span>
                  
                  {/* Sparkle trail */}
                  <div className="absolute right-2 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="w-1 h-1 bg-purple-400 rounded-full animate-ping"></div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Enhanced Footer with floating elements */}
          <div className="text-center mt-8 relative">
            {/* Floating decorative elements */}
            <div className="absolute -top-4 left-1/4 w-1 h-1 bg-purple-400 rounded-full opacity-60 animate-pulse"></div>
            <div className="absolute -top-2 right-1/3 w-1 h-1 bg-blue-400 rounded-full opacity-70 animate-bounce"></div>
            
            <div className="relative bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all duration-300">
              <p className="text-slate-400 text-sm leading-relaxed">
                By continuing, you agree to our{" "}
                <button className="text-purple-400 hover:text-purple-300 underline decoration-purple-400/50 hover:decoration-purple-300 transition-colors duration-200 font-medium">
                  Terms of Service
                </button>{" "}
                and{" "}
                <button className="text-blue-400 hover:text-blue-300 underline decoration-blue-400/50 hover:decoration-blue-300 transition-colors duration-200 font-medium">
                  Privacy Policy
                </button>
              </p>
              
              {/* Trust badges */}
              <div className="flex items-center justify-center gap-4 mt-4 text-xs text-slate-500">
                <div className="flex items-center gap-1">
                  <span className="text-green-400">🛡️</span>
                  <span>Secure</span>
                </div>
                <div className="w-1 h-1 bg-slate-500 rounded-full"></div>
                <div className="flex items-center gap-1">
                  <span className="text-blue-400">🔐</span>
                  <span>Encrypted</span>
                </div>
                <div className="w-1 h-1 bg-slate-500 rounded-full"></div>
                <div className="flex items-center gap-1">
                  <span className="text-purple-400">⚡</span>
                  <span>Fast</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Additional magical elements */}
      <div className="absolute inset-0 pointer-events-none z-5">
        {/* Corner accents */}
        <div className="absolute top-10 left-10 w-20 h-20 border border-purple-500/20 rounded-full animate-spin-slow"></div>
        <div className="absolute top-20 right-20 w-16 h-16 border border-blue-500/20 rounded-full animate-bounce" style={{animationDuration: '3s'}}></div>
        <div className="absolute bottom-20 left-20 w-12 h-12 border border-pink-500/20 rounded-full animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-14 h-14 border border-cyan-500/20 rounded-full animate-ping" style={{animationDuration: '4s'}}></div>
        
        {/* Floating orbs */}
        {[...Array(8)].map((_, i) => (
          <div
            key={`orb-${i}`}
            className="absolute animate-float"
            style={{
              left: `${10 + (i * 12)}%`,
              top: `${20 + Math.sin(i) * 30}%`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${3 + (i % 3)}s`
            }}
          >
            <div className={`w-2 h-2 rounded-full blur-sm ${
              i % 4 === 0 ? 'bg-purple-400/40' :
              i % 4 === 1 ? 'bg-blue-400/40' :
              i % 4 === 2 ? 'bg-pink-400/40' : 'bg-cyan-400/40'
            } animate-pulse`}></div>
          </div>
        ))}
      </div>

      {/* Custom CSS animations */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes float {
            0%, 100% {
              transform: translateY(0px) rotate(0deg);
            }
            50% {
              transform: translateY(-20px) rotate(180deg);
            }
          }
          
          @keyframes spin-slow {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(360deg);
            }
          }
          
          .animate-float {
            animation: float 6s ease-in-out infinite;
          }
          
          .animate-spin-slow {
            animation: spin-slow 8s linear infinite;
          }
          
          .animate-reverse {
            animation-direction: reverse;
          }
        `
      }} />
    </div>
  );
}

export const Route = createFileRoute('/login')({
  component: LoginPage,
});