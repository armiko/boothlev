import { useState, useRef, useEffect } from 'react';
import { X, Eraser, PenTool, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function MaskEditorModal({ isOpen, onClose, onApply, originalImageUrl, maskImageUrl }) {
  const [brushSize, setBrushSize] = useState(20);
  const [mode, setMode] = useState('erase'); // 'erase' or 'restore'
  
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  
  const [isDrawing, setIsDrawing] = useState(false);
  
  // Create offscreen canvases to hold the images
  const originalImgRef = useRef(null);
  const maskImgRef = useRef(null);
  const maskCanvasRef = useRef(null); // This holds the current alpha mask (grayscale)
  
  const renderMainCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !originalImgRef.current || !maskCanvasRef.current) return;
    
    const origImg = originalImgRef.current;
    
    // Adjust canvas size to fit container but keep aspect ratio
    const container = containerRef.current;
    const maxWidth = container.clientWidth - 40;
    const maxHeight = container.clientHeight - 40;
    
    const scale = Math.min(maxWidth / origImg.width, maxHeight / origImg.height);
    const displayWidth = origImg.width * scale;
    const displayHeight = origImg.height * scale;
    
    canvas.width = origImg.width;
    canvas.height = origImg.height;
    canvas.style.width = `${displayWidth}px`;
    canvas.style.height = `${displayHeight}px`;
    
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw the current state by compositing original image with the mask canvas
    // First, draw the mask canvas
    ctx.drawImage(maskCanvasRef.current, 0, 0);
    
    // Then, use source-in to only keep the pixels of the original image that overlap with the mask
    ctx.globalCompositeOperation = 'source-in';
    ctx.drawImage(origImg, 0, 0);
    
    // Reset
    ctx.globalCompositeOperation = 'source-over';
  };
  
  useEffect(() => {
    if (!isOpen) return;
    
    // Load images
    const loadImages = async () => {
      const origImg = new Image();
      origImg.crossOrigin = "Anonymous";
      origImg.src = originalImageUrl;
      
      const maskImg = new Image();
      maskImg.crossOrigin = "Anonymous";
      maskImg.src = maskImageUrl;
      
      await Promise.all([
        new Promise(res => { origImg.onload = res; }),
        new Promise(res => { maskImg.onload = res; })
      ]);
      
      originalImgRef.current = origImg;
      maskImgRef.current = maskImg;
      
      // Initialize mask canvas
      const canvas = document.createElement('canvas');
      canvas.width = origImg.width;
      canvas.height = origImg.height;
      const ctx = canvas.getContext('2d');
      
      // Draw the mask image (the transparent PNG from AI)
      ctx.drawImage(maskImg, 0, 0);
      maskCanvasRef.current = canvas;
      
      renderMainCanvas();
    };
    
    loadImages();
  }, [isOpen, originalImageUrl, maskImageUrl]);
  
  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    // Handle both mouse and touch events
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };
  
  const startDrawing = (e) => {
    e.preventDefault();
    setIsDrawing(true);
    draw(e);
  };
  
  const stopDrawing = () => {
    setIsDrawing(false);
    const maskCtx = maskCanvasRef.current?.getContext('2d');
    if (maskCtx) {
      maskCtx.beginPath(); // Reset path
    }
  };
  
  const draw = (e) => {
    if (!isDrawing || !maskCanvasRef.current) return;
    e.preventDefault();
    
    const { x, y } = getCoordinates(e);
    const maskCtx = maskCanvasRef.current.getContext('2d');
    
    maskCtx.lineWidth = brushSize;
    maskCtx.lineCap = 'round';
    maskCtx.lineJoin = 'round';
    
    if (mode === 'erase') {
      maskCtx.globalCompositeOperation = 'destination-out';
      maskCtx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      maskCtx.globalCompositeOperation = 'source-over';
      // To restore, we draw fully opaque white, which will reveal the original image
      maskCtx.strokeStyle = 'white';
    }
    
    maskCtx.lineTo(x, y);
    maskCtx.stroke();
    maskCtx.beginPath();
    maskCtx.moveTo(x, y);
    
    renderMainCanvas();
  };
  
  const handleApply = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // We already have the composited image on the main canvas!
    const dataUrl = canvas.toDataURL('image/png');
    onApply(dataUrl);
  };
  
  if (!isOpen) return null;
  
  return (
    <div role="dialog" aria-modal="true" aria-label="Rapikan potongan" className="fixed inset-0 z-[100] bg-white flex flex-col">
      <div className="flex items-center justify-between gap-4 px-4 md:px-6 h-16 border-b-[3px] border-ink">
        <h2 className="font-extrabold text-xl">Rapikan potongan</h2>
        <button onClick={onClose} aria-label="Batal" className="chip px-3"><X className="w-5 h-5" /></button>
      </div>

      <div ref={containerRef} className="flex-1 min-h-0 flex items-center justify-center p-4 overflow-hidden bg-[url('/checkers.svg')]">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          onTouchCancel={stopDrawing}
          className="cursor-crosshair touch-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4 p-4 md:px-6 border-t-[3px] border-ink bg-secondary">
        <div className="flex" role="group" aria-label="Kuas">
          <button className="chip" aria-pressed={mode === 'erase'} onClick={() => setMode('erase')}><Eraser className="w-5 h-5" />Hapus</button>
          <button className="chip -ml-[3px]" aria-pressed={mode === 'restore'} onClick={() => setMode('restore')}><PenTool className="w-5 h-5" />Kembalikan</button>
        </div>
        <label className="flex items-center gap-3 flex-1 min-w-[220px] font-bold">Kuas
          <input type="range" className="range" min="5" max="150" value={brushSize} onChange={(e) => setBrushSize(parseInt(e.target.value))} />
        </label>
        <Button onClick={handleApply} className="max-sm:w-full"><Check className="w-5 h-5" />Jadikan stiker</Button>
      </div>
    </div>
  );
}
