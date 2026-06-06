import React, { useEffect, useState, useRef } from 'react';

export default function CustomCursor() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [trail, setTrail] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  
  const mouseRef = useRef({ x: 0, y: 0 });
  const trailRef = useRef({ x: 0, y: 0 });
  const requestRef = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
      setPosition({ x: e.clientX, y: e.clientY });
      if (!isVisible) setIsVisible(true);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    const handleMouseEnter = () => {
      setIsVisible(true);
    };

    const handleMouseDown = () => setIsClicked(true);
    const handleMouseUp = () => setIsClicked(false);

    // Track mouse over interactive elements
    const handleMouseOver = (e) => {
      const target = e.target;
      const isInteractive = 
        target.tagName === 'A' || 
        target.tagName === 'BUTTON' || 
        target.tagName === 'INPUT' || 
        target.tagName === 'TEXTAREA' || 
        target.tagName === 'SELECT' || 
        target.closest('a') || 
        target.closest('button') || 
        target.closest('[role="button"]') ||
        target.classList.contains('interactive-hover');
        
      setIsHovered(!!isInteractive);
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mouseover', handleMouseOver);

    // Smooth physics loop for outer ring
    const updateTrail = () => {
      const dx = mouseRef.current.x - trailRef.current.x;
      const dy = mouseRef.current.y - trailRef.current.y;
      
      // Interpolate trail position (higher value = faster follow, lower lag)
      trailRef.current.x += dx * 0.3;
      trailRef.current.y += dy * 0.3;
      
      setTrail({ x: trailRef.current.x, y: trailRef.current.y });
      
      requestRef.current = requestAnimationFrame(updateTrail);
    };
    
    requestRef.current = requestAnimationFrame(updateTrail);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mouseover', handleMouseOver);
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] hidden md:block">
      {/* Outer Ring (snappy follower) */}
      <div 
        className={`absolute rounded-full border border-primary/60 transition-[width,height,border-color,background-color,box-shadow] duration-150 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center`}
        style={{
          left: `${trail.x}px`,
          top: `${trail.y}px`,
          width: isHovered ? '48px' : '28px',
          height: isHovered ? '48px' : '28px',
          borderColor: isClicked ? '#C084FC' : isHovered ? '#C084FC' : '#A855F7',
          boxShadow: isHovered ? '0 0 15px rgba(192, 132, 252, 0.4)' : 'none',
          backgroundColor: isHovered ? 'rgba(168, 85, 247, 0.05)' : 'transparent',
        }}
      >
        {/* Futuristic lock-on notches inside the circle when hovered */}
        {isHovered && (
          <div className="absolute inset-0 rounded-full border border-dashed border-glow/40 animate-spin" style={{ animationDuration: '6s' }} />
        )}
      </div>

      {/* Inner Dot & Crosshair */}
      <div 
        className="absolute w-2 h-2 rounded-full -translate-x-1/2 -translate-y-1/2 transition-transform duration-100"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          backgroundColor: isClicked ? '#FFFFFF' : isHovered ? '#C084FC' : '#A855F7',
          boxShadow: '0 0 8px #A855F7',
          transform: `translate(-50%, -50%) scale(${isClicked ? 0.6 : isHovered ? 1.5 : 1})`,
        }}
      >
        {/* Micro reticle lines */}
        {isHovered && (
          <>
            <div className="absolute top-1/2 -translate-y-1/2 left-4 w-1.5 h-[1px] bg-glow" />
            <div className="absolute top-1/2 -translate-y-1/2 -left-5 w-1.5 h-[1px] bg-glow" />
            <div className="absolute left-1/2 -translate-x-1/2 top-4 w-[1px] h-1.5 bg-glow" />
            <div className="absolute left-1/2 -translate-x-1/2 -top-5 w-[1px] h-1.5 bg-glow" />
          </>
        )}
      </div>
    </div>
  );
}
