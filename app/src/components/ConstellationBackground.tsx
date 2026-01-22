import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  originalX: number;
  originalY: number;
}

export function ConstellationBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const mouseRef = useRef({ x: 0, y: 0 });
  const animationRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Initialize stars
    const starCount = Math.min(80, Math.floor((canvas.width * canvas.height) / 15000));
    starsRef.current = [];
    
    for (let i = 0; i < starCount; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      starsRef.current.push({
        x,
        y,
        vx: 0,
        vy: 0,
        size: Math.random() * 2 + 0.5,
        originalX: x,
        originalY: y,
      });
    }

    // Mouse move handler
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const stars = starsRef.current;
      const mouse = mouseRef.current;

      // Update and draw stars
      stars.forEach((star, i) => {
        // Calculate distance from mouse
        const dx = mouse.x - star.x;
        const dy = mouse.y - star.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Apply mouse repulsion force
        if (distance < 150) {
          const force = (150 - distance) / 150;
          star.vx -= (dx / distance) * force * 2;
          star.vy -= (dy / distance) * force * 2;
        }

        // Apply spring force to return to original position
        const springX = (star.originalX - star.x) * 0.03;
        const springY = (star.originalY - star.y) * 0.03;
        star.vx += springX;
        star.vy += springY;

        // Apply friction
        star.vx *= 0.9;
        star.vy *= 0.9;

        // Update position
        star.x += star.vx;
        star.y += star.vy;

        // Draw star
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(214, 112, 112, ${0.3 + star.size * 0.3})`;
        ctx.fill();

        // Draw connections
        stars.forEach((otherStar, j) => {
          if (i >= j) return;
          const otherDx = otherStar.x - star.x;
          const otherDy = otherStar.y - star.y;
          const otherDistance = Math.sqrt(otherDx * otherDx + otherDy * otherDy);

          if (otherDistance < 100) {
            ctx.beginPath();
            ctx.moveTo(star.x, star.y);
            ctx.lineTo(otherStar.x, otherStar.y);
            ctx.strokeStyle = `rgba(214, 112, 112, ${0.1 * (1 - otherDistance / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="constellation-canvas"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
