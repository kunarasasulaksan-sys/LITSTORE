import React, { useRef, useEffect, useState } from "react";

interface ThreeDBoxCanvasProps {
  boxName: string;
  wishNote: string;
  boxColor: string; // "red" | "black" | "pink" | "white"
  isOpen: boolean;
  selectedProductsCount: number;
  enableRialtoRibbons?: boolean;
}

export default function ThreeDBoxCanvas({
  boxName,
  wishNote,
  boxColor,
  isOpen,
  selectedProductsCount,
  enableRialtoRibbons = true,
}: ThreeDBoxCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  // Angle states for rotation (Euler Orbit angles)
  const [rotation, setRotation] = useState({ phi: -0.6, theta: 0.4 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const rotationStart = useRef({ phi: -0.6, theta: 0.4 });

  // Animated opening state
  const [lidProgress, setLidProgress] = useState(isOpen ? 1 : 0);

  // Smoothly animate lid open/close
  useEffect(() => {
    let animFrame: number;
    const target = isOpen ? 1 : 0;
    
    const animate = () => {
      setLidProgress((prev) => {
        const diff = target - prev;
        if (Math.abs(diff) < 0.05) {
          return target;
        }
        return prev + diff * 0.15;
      });
      animFrame = requestAnimationFrame(animate);
    };
    
    animate();
    return () => cancelAnimationFrame(animFrame);
  }, [isOpen]);

  // Drag interaction handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY };
    rotationStart.current = { ...rotation };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    
    // Orbit speed multiplier
    setRotation({
      phi: rotationStart.current.phi + dx * 0.015,
      theta: Math.max(-1.2, Math.min(1.2, rotationStart.current.theta + dy * 0.015)),
    });
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  // Touch handlers for mobile responsive navigation
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      dragStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      rotationStart.current = { ...rotation };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - dragStart.current.x;
    const dy = e.touches[0].clientY - dragStart.current.y;
    
    setRotation({
      phi: rotationStart.current.phi + dx * 0.015,
      theta: Math.max(-1.2, Math.min(1.2, rotationStart.current.theta + dy * 0.015)),
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Draw parameters
    const w = 120; // box half-width
    const h = 70;  // box half-height
    const d = 110; // box half-depth
    
    // Color definitions for UI (Primary accents Red, Pink, Black, White)
    const baseColors: Record<string, { fill: string; stroke: string; label: string }> = {
      red: { fill: "#db2777", stroke: "#9d174d", label: "#fdf2f8" }, // Sweet Deep Pink/Red
      black: { fill: "#18181b", stroke: "#09090b", label: "#f4f4f5" }, // Elegant Dark
      pink: { fill: "#f472b6", stroke: "#be185d", label: "#fdf2f8" }, // Flamboyant Pink
      white: { fill: "#fafafa", stroke: "#e4e4e7", label: "#18181b" }, // Minimalist White
    };

    const selColors = baseColors[boxColor] || baseColors.red;
    
    // Simple 3D Math Engine
    const project = (x: number, y: number, z: number, cx: number, cy: number) => {
      // Rotate Y (phi)
      const x1 = x * Math.cos(rotation.phi) - z * Math.sin(rotation.phi);
      const z1 = x * Math.sin(rotation.phi) + z * Math.cos(rotation.phi);
      
      // Rotate X (theta)
      const y2 = y * Math.cos(rotation.theta) - z1 * Math.sin(rotation.theta);
      const z2 = y * Math.sin(rotation.theta) + z1 * Math.cos(rotation.theta);
      
      // Perspective calculation
      const dist = 500;
      const fov = dist / (dist + z2);
      return {
        x: cx + x1 * fov * 1.2,
        y: cy + y2 * fov * 1.2,
        z: z2,
        fov,
      };
    };

    const cx = canvas.width / 2;
    const cy = canvas.height / 2 + 10;

    // Render loop
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Floor Grid shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.04)";
    ctx.beginPath();
    const gCoords = [
      project(-180, 80, -180, cx, cy),
      project(180, 80, -180, cx, cy),
      project(180, 80, 180, cx, cy),
      project(-180, 80, 180, cx, cy),
    ];
    ctx.moveTo(gCoords[0].x, gCoords[0].y);
    for (let i = 1; i < 4; i++) ctx.lineTo(gCoords[i].x, gCoords[i].y);
    ctx.closePath();
    ctx.fill();

    // Floor Radial Shadow directly underneath Box
    const shadowSize = 130 + lidProgress * 20;
    const shadGrad = ctx.createRadialGradient(cx, cy + 90, 5, cx, cy + 90, shadowSize);
    shadGrad.addColorStop(0, "rgba(0,0,0,0.15)");
    shadGrad.addColorStop(0.5, "rgba(0,0,0,0.06)");
    shadGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = shadGrad;
    ctx.fillRect(cx - shadowSize, cy + 60, shadowSize * 2, 60);

    // Dynamic vertices definition
    // Bottom 4 vertices
    const v0 = { x: -w, y: h, z: -d };
    const v1 = { x: w, y: h, z: -d };
    const v2 = { x: w, y: h, z: d };
    const v3 = { x: -w, y: h, z: d };

    // Top 4 vertices (lip of the box container)
    const v4 = { x: -w, y: -h, z: -d };
    const v5 = { x: w, y: -h, z: -d };
    const v6 = { x: w, y: -h, z: d };
    const v7 = { x: -w, y: -h, z: d };

    // Lid opening pivoting calculation (around back hinge: v4 & v5)
    // Pivot line is at y = -h, z = -d
    const lidAngle = lidProgress * (Math.PI * 0.65); // open up to ~115 degrees
    
    const rotateLidPoint = (x: number, y: number, z: number) => {
      // Subtract pivot hinge
      const dy = y - (-h);
      const dz = z - (-d);
      
      // Rotate around hinge (X-axis relative to back edge)
      const ry = dy * Math.cos(-lidAngle) - dz * Math.sin(-lidAngle);
      const rz = dy * Math.sin(-lidAngle) + dz * Math.cos(-lidAngle);
      
      return {
        x,
        y: -h + ry,
        z: -d + rz,
      };
    };

    // Lid vertices
    const l0 = rotateLidPoint(-w, -h - 10, -d - 4); // Back left lid
    const l1 = rotateLidPoint(w, -h - 10, -d - 4);  // Back right lid
    const l2 = rotateLidPoint(w, -h - 10, d + 4);   // Front right lid
    const l3 = rotateLidPoint(-w, -h - 10, d + 4);  // Front left lid
    
    // Outer lip of the Lid (makes the box look thick)
    const l0_lip = rotateLidPoint(-w - 3, -h, -d - 4);
    const l1_lip = rotateLidPoint(w + 3, -h, -d - 4);
    const l2_lip = rotateLidPoint(w + 3, -h, d + 4);
    const l3_lip = rotateLidPoint(-w - 3, -h, d + 4);

    // Generate Wish Card vertices next to the Box (on the right-front side)
    const cardPivot = { x: w + 45, y: h - 15, z: d - 40 };
    const cardW = 65;
    const cardH = 45;
    
    // Card angled slightly to lean against the box or stand up beautifully
    const cardPoints3D = [
      { x: cardPivot.x, y: cardPivot.y, z: cardPivot.z }, // BL
      { x: cardPivot.x + cardW, y: cardPivot.y - 10, z: cardPivot.z - 20 }, // BR
      { x: cardPivot.x + cardW, y: cardPivot.y - cardH - 10, z: cardPivot.z - 20 }, // TR
      { x: cardPivot.x, y: cardPivot.y - cardH, z: cardPivot.z }, // TL
    ];

    // Inner gift shredding simulation shown when open
    const shredPoints: {x: number, y: number, z: number, r: number, color: string}[] = [];
    const seed = 42;
    for (let i = 0; i < selectedProductsCount * 12 + 6; i++) {
      const px = Math.sin(i * 123 + seed) * (w - 20);
      const pz = Math.cos(i * 456 + seed) * (d - 20);
      const py = -h + 15 + Math.sin(i * 789 + seed) * 15;
      shredPoints.push({
        x: px,
        y: py,
        z: pz,
        r: 10 + (i % 8),
        color: i % 2 === 0 ? "#f43f5e" : "#f472b6", // Rose & Pink paper shreds
      });
    }

    // Polygons to sort & render
    interface Polygon {
      name: string;
      vertices: { x: number; y: number; z: number }[];
      avgZ: number;
      fill: string;
      stroke: string;
      lineWidth: number;
      drawOver?: (ctx: CanvasRenderingContext2D, projected: { x: number; y: number }[]) => void;
    }

    const polygons: Polygon[] = [];

    // --- Box Container Faces (Solid Walls) ---
    // Bottom
    polygons.push({
      name: "bottom",
      vertices: [v3, v2, v1, v0],
      avgZ: (v3.z + v2.z + v1.z + v0.z) / 4,
      fill: selColors.fill,
      stroke: selColors.stroke,
      lineWidth: 2,
    });
    // Back wall
    polygons.push({
      name: "back",
      vertices: [v0, v1, v5, v4],
      avgZ: (v0.z + v1.z + v5.z + v4.z) / 4 + 0.1,
      fill: selColors.fill,
      stroke: selColors.stroke,
      lineWidth: 2,
    });
    // Front wall
    polygons.push({
      name: "front",
      vertices: [v3, v7, v6, v2],
      avgZ: (v3.z + v7.z + v6.z + v2.z) / 4 - 0.1,
      fill: selColors.fill,
      stroke: selColors.stroke,
      lineWidth: 2,
    });
    // Left wall
    polygons.push({
      name: "left",
      vertices: [v0, v4, v7, v3],
      avgZ: (v0.z + v4.z + v7.z + v3.z) / 4,
      fill: selColors.fill,
      stroke: selColors.stroke,
      lineWidth: 2,
    });
    // Right wall
    polygons.push({
      name: "right",
      vertices: [v1, v2, v6, v5],
      avgZ: (v1.z + v2.z + v6.z + v5.z) / 4,
      fill: selColors.fill,
      stroke: selColors.stroke,
      lineWidth: 2,
    });

    // --- Shredding Contents inside the box container ---
    if (lidProgress > 0.05) {
      shredPoints.forEach((pt, idx) => {
        polygons.push({
          name: `shred-${idx}`,
          vertices: [{ x: pt.x, y: pt.y, z: pt.z }],
          avgZ: pt.z,
          fill: pt.color,
          stroke: "",
          lineWidth: 0,
          drawOver: (ctx, proj) => {
            ctx.fillStyle = pt.color;
            ctx.beginPath();
            ctx.arc(proj[0].x, proj[0].y, pt.r * (proj[0] as any).fov * 0.9, 0, Math.PI * 2);
            ctx.fill();
            // Optional wire ring
            ctx.strokeStyle = "rgba(0,0,0,0.1)";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        });
      });
    }

    // --- Box Lid Faces ---
    // Lid Top Face
    polygons.push({
      name: "lid_top",
      vertices: [l3, l2, l1, l0],
      avgZ: (l3.z + l2.z + l1.z + l0.z) / 4 - 0.2, // slightly closer to always render on top of lip
      fill: selColors.fill,
      stroke: selColors.stroke,
      lineWidth: 2.5,
      drawOver: (ctx, proj) => {
        // Draw elegant thick crossover satin ribbons on box lid
        if (enableRialtoRibbons) {
          ctx.save();
          ctx.strokeStyle = boxColor === "black" ? "rgba(224, 185, 87, 0.5)" : "rgba(254, 240, 138, 0.45)"; // Luxurious translucent Gold/Yellow
          ctx.lineWidth = 14; 
          
          // Horizontal band
          ctx.beginPath();
          ctx.moveTo((proj[0].x + proj[3].x)/2, (proj[0].y + proj[3].y)/2);
          ctx.lineTo((proj[1].x + proj[2].x)/2, (proj[1].y + proj[2].y)/2);
          ctx.stroke();

          // Vertical band
          ctx.beginPath();
          ctx.moveTo((proj[0].x + proj[1].x)/2, (proj[0].y + proj[1].y)/2);
          ctx.lineTo((proj[3].x + proj[2].x)/2, (proj[3].y + proj[2].y)/2);
          ctx.stroke();
          ctx.restore();
        }

        // Render box custom name overlay
        if (boxName.trim()) {
          ctx.save();
          // Find center point of lid
          const cx_lid = (proj[0].x + proj[1].x + proj[2].x + proj[3].x) / 4;
          const cy_lid = (proj[0].y + proj[1].y + proj[2].y + proj[3].y) / 4;

          // Calculate inclination vector to rotate text in perspective
          const angle = Math.atan2(proj[1].y - proj[0].y, proj[1].x - proj[0].x);

          ctx.translate(cx_lid, cy_lid);
          ctx.rotate(angle);
          
          // Draw elegant gold ribbon banner background or handwrite
          ctx.fillStyle = "rgba(224, 185, 87, 0.95)"; // Luxury Gold Yellow
          ctx.strokeStyle = "#9a3412"; // Deep bronze contrast
          ctx.lineWidth = 1.5;
          
          const textMetric = ctx.measureText(boxName);
          const blockW = Math.max(90, textMetric.width + 24);
          const blockH = 26;
          
          // Draw smooth box ribbon label with notch details
          ctx.beginPath();
          ctx.roundRect(-blockW / 2, -blockH / 2, blockW, blockH, 5);
          ctx.fill();
          ctx.stroke();

          // Write Cursive Gift Name
          ctx.fillStyle = "#1e1b4b"; // Ink Navy Dark
          ctx.font = "bold 13px 'Arial', sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(`💝 ${boxName}`, 0, 1.5);
          ctx.restore();
        }
      }
    });

    // Lid Front Face (lip)
    polygons.push({
      name: "lid_front",
      vertices: [l3_lip, l2_lip, l2, l3],
      avgZ: (l3_lip.z + l2_lip.z + l2.z + l3.z) / 4 - 0.3,
      fill: selColors.stroke, // slightly darker contrast shade
      stroke: selColors.stroke,
      lineWidth: 1,
    });
    // Lid Left Face (lip)
    polygons.push({
      name: "lid_left",
      vertices: [l0_lip, l3_lip, l3, l0],
      avgZ: (l0_lip.z + l3_lip.z + l3.z + l0.z) / 4,
      fill: selColors.fill,
      stroke: selColors.stroke,
      lineWidth: 1,
    });
    // Lid Right Face (lip)
    polygons.push({
      name: "lid_right",
      vertices: [l2_lip, l1_lip, l1, l2],
      avgZ: (l2_lip.z + l1_lip.z + l1.z + l2.z) / 4,
      fill: selColors.fill,
      stroke: selColors.stroke,
      lineWidth: 1,
    });

    // --- Tilted 3D Wish Card ---
    polygons.push({
      name: "wish_card",
      vertices: cardPoints3D,
      avgZ: (cardPoints3D[0].z + cardPoints3D[1].z + cardPoints3D[2].z + cardPoints3D[3].z) / 4 - 0.5, // Always render closer
      fill: "#fffbeb", // Soft Ivory Vanilla
      stroke: "#f59e0b", // Warm Orange/Gold border
      lineWidth: 1.5,
      drawOver: (ctx, proj) => {
        // Draw the heading & custom note text lines mapped beautifully
        ctx.save();
        
        // Calculate card angle
        const topAngle = Math.atan2(proj[2].y - proj[3].y, proj[2].x - proj[3].x);
        const cardCx = (proj[0].x + proj[2].x) / 2;
        const cardCy = (proj[0].y + proj[2].y) / 2;

        ctx.translate(cardCx, cardCy);
        ctx.rotate(topAngle);

        // Header "LIT Wish"
        ctx.fillStyle = "#b91c1c"; // Red highlight
        ctx.font = "bold 9px 'Arial', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("✨ அன்பு வாழ்த்து ✨", 0, -12);

        // Draw note divider line
        ctx.strokeStyle = "rgba(185, 28, 28, 0.2)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-25, -6);
        ctx.lineTo(25, -6);
        ctx.stroke();

        // Custom Wish text
        ctx.fillStyle = "#374151"; // Charcoal
        ctx.font = "italic 8px 'Courier New', monospace";
        const cleanNote = wishNote.trim() ? wishNote : "தமிழ் வாழ்த்துக்கள்!";
        
        // Dynamic smart word wrapping without cutting words mid-sentence as requested: "corrept the line correctly check ok"
        const wordsList = cleanNote.split(" ");
        const linesList: string[] = [];
        let currentLine = "";
        wordsList.forEach((word) => {
          if ((currentLine + " " + word).trim().length <= 16) {
            currentLine = (currentLine + " " + word).trim();
          } else {
            if (currentLine) linesList.push(currentLine);
            currentLine = word;
          }
        });
        if (currentLine) linesList.push(currentLine);

        // Render wrapping lines cleanly with proper vertical leadings to align with envelope boundaries
        for (let i = 0; i < Math.min(3, linesList.length); i++) {
          ctx.fillText(linesList[i], 0, 3 + i * 9);
        }

        // Tiny envelope bow/stamp bottom right
        ctx.fillStyle = "#db2777";
        ctx.beginPath();
        ctx.arc(18, 14, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    });

    // Sorting algorithm: Back-to-Front (Painter's algorithm)
    // Sort descending so larger avgZ values (further from camera) are drawn first,
    // and smaller Z values (closer, facing camera) are drawn on top beautifully.
    polygons.sort((a, b) => b.avgZ - a.avgZ);

    // Draw sorted polygons
    polygons.forEach((poly) => {
      // Calculate light intensity based on orientation Z. Simple face normals
      const projected = poly.vertices.map((v) => {
        const proj = project(v.x, v.y, v.z, cx, cy);
        return { x: proj.x, y: proj.y, fov: proj.fov };
      });

      if (projected.length === 1) {
        // Point drawing handled by custom drawOver
        if (poly.drawOver) {
          poly.drawOver(ctx, projected);
        }
        return;
      }

      // Draw standard polygon filled and stroked
      ctx.beginPath();
      ctx.moveTo(projected[0].x, projected[0].y);
      for (let i = 1; i < projected.length; i++) {
        ctx.lineTo(projected[i].x, projected[i].y);
      }
      ctx.closePath();

      // Shading based on polygon face name & orbit to create true depth
      let colorShaded = poly.fill;
      if (poly.name === "left") {
        colorShaded = adjustColorHex(poly.fill, -25);
      } else if (poly.name === "right") {
        colorShaded = adjustColorHex(poly.fill, -10);
      } else if (poly.name === "back" || poly.name === "bottom") {
        colorShaded = adjustColorHex(poly.fill, -40);
      } else if (poly.name === "front" || poly.name === "lid_top") {
        colorShaded = adjustColorHex(poly.fill, 10);
      }

      ctx.fillStyle = colorShaded;
      ctx.fill();

      if (poly.stroke) {
        ctx.strokeStyle = poly.stroke;
        ctx.lineWidth = poly.lineWidth;
        ctx.stroke();
      }

      // Custom overlays (like ribbon names or textured lines)
      if (poly.drawOver) {
        poly.drawOver(ctx, projected);
      }
    });

    // Simple Color Hex light adjusters helper
    function adjustColorHex(hex: string, percent: number) {
      if (!hex.startsWith("#")) return hex;
      let num = parseInt(hex.slice(1), 16);
      let r = (num >> 16) + percent;
      let g = ((num >> 8) & 0x00FF) + percent;
      let b = (num & 0x0000FF) + percent;
      
      const clamp = (val: number) => Math.max(0, Math.min(255, val));
      r = clamp(r);
      g = clamp(g);
      b = clamp(b);

      return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    }

  }, [rotation, boxName, wishNote, boxColor, lidProgress, selectedProductsCount]);

  return (
    <div className="relative select-none touch-none w-full flex flex-col items-center bg-white p-4">
      {/* 3D Render Port Canvas */}
      <div 
        className="relative bg-gradient-to-b from-gray-50 to-white border border-gray-200/60 rounded-2xl w-full max-w-[420px] aspect-[4/3] shadow-md shadow-gray-100/40 cursor-grab active:cursor-grabbing overflow-hidden group"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUpOrLeave}
        id="canvas-3d-box-container"
      >
        <canvas 
          ref={canvasRef} 
          width={420} 
          height={320} 
          className="w-full h-full block"
        />

        {/* Hover/orbit tips overlay */}
        <div className="absolute top-3 left-3 bg-white/80 backdrop-blur-sm border border-gray-200/50 px-2 py-0.5 rounded-md text-[10px] text-gray-500 font-medium">
          🖱️ Drag to Rotate / சுழற்ற இழுக்கவும்
        </div>

        {/* Animation status badges overlay */}
        <div className="absolute bottom-3 right-3 flex gap-2">
          <div className={`px-2 py-0.5 rounded-full text-[10px] font-semibold text-white tracking-widest ${lidProgress > 0.05 ? "bg-emerald-500" : "bg-rose-500"}`}>
            {lidProgress > 0.05 ? "மகிழ்வுடன் திறந்தது (OPEN)" : "மூடியுள்ளது (CLOSED)"}
          </div>
          <div className="bg-amber-100/80 backdrop-blur-sm border border-amber-300 text-amber-800 px-2 py-0.5 rounded-full text-[10px] font-semibold">
            🎁 {selectedProductsCount} பொருட்கள்
          </div>
        </div>
      </div>
    </div>
  );
}
