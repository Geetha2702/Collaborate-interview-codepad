import React, { useRef, useState, useEffect, useCallback } from 'react';
import { X, Eraser, Trash2, Download, Pencil } from 'lucide-react';
import toast from 'react-hot-toast';

const COLORS = ['#22d3ee', '#34d399', '#ffffff', '#fbbf24', '#f472b6', '#a78bfa'];

const WhiteboardModal = ({ socket, roomId, onClose }) => {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });

  const [color, setColor] = useState('#22d3ee');
  const [lineWidth, setLineWidth] = useState(3);
  const [isEraser, setIsEraser] = useState(false);

  const drawSegment = useCallback((ctx, stroke) => {
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = stroke.eraser ? '#080c15' : stroke.color;
    ctx.lineWidth = stroke.eraser ? stroke.lineWidth * 5 : stroke.lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.moveTo(stroke.x0, stroke.y0);
    ctx.lineTo(stroke.x1, stroke.y1);
    ctx.stroke();
    ctx.restore();
  }, []);

  const fillBackground = useCallback((canvas) => {
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#080c15';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    fillBackground(canvas);
  }, [fillBackground]);

  useEffect(() => {
    if (!socket) return;
    const onRemoteDraw = ({ stroke }) => {
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx && stroke) drawSegment(ctx, stroke);
    };
    const onRemoteClear = () => {
      if (canvasRef.current) fillBackground(canvasRef.current);
    };
    socket.on('whiteboard-draw', onRemoteDraw);
    socket.on('whiteboard-clear', onRemoteClear);
    return () => {
      socket.off('whiteboard-draw', onRemoteDraw);
      socket.off('whiteboard-clear', onRemoteClear);
    };
  }, [socket, drawSegment, fillBackground]);

  const getCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e) => {
    drawingRef.current = true;
    lastPosRef.current = getCoords(e);
  };

  const moveDraw = (e) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const next = getCoords(e);
    const stroke = {
      x0: lastPosRef.current.x,
      y0: lastPosRef.current.y,
      x1: next.x,
      y1: next.y,
      color,
      lineWidth,
      eraser: isEraser,
    };
    drawSegment(ctx, stroke);
    socket?.emit('whiteboard-draw', { roomId, stroke });
    lastPosRef.current = next;
  };

  const endDraw = () => {
    drawingRef.current = false;
  };

  const handleClear = () => {
    if (!canvasRef.current) return;
    fillBackground(canvasRef.current);
    socket?.emit('whiteboard-clear', { roomId });
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `syncround-whiteboard-${roomId}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
    toast.success('Whiteboard saved as PNG!');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="card"
        style={{ width: 'min(960px, 95vw)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="problem-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7 }}>
              <Pencil size={16} color="#22d3ee" /> Collaborative Whiteboard
            </h2>
            <span className="badge badge-success" style={{ fontSize: 10.5 }}>
              <span className="live-dot" /> Synced Live
            </span>
          </div>
          <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            padding: '10px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            background: 'rgba(0,0,0,0.22)',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setColor(c);
                  setIsEraser(false);
                }}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  background: c,
                  border: !isEraser && color === c ? '2px solid #ffffff' : '2px solid transparent',
                  cursor: 'pointer',
                  transform: !isEraser && color === c ? 'scale(1.15)' : 'scale(1)',
                }}
                aria-label={`Select color ${c}`}
              />
            ))}
            <input
              type="range"
              min={2}
              max={12}
              value={lineWidth}
              onChange={(e) => setLineWidth(Number(e.target.value))}
              style={{ width: 80, accentColor: '#22d3ee', marginLeft: 8 }}
              title="Brush size"
            />
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className={`btn btn-sm ${isEraser ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setIsEraser((v) => !v)}
            >
              <Eraser size={13} /> Eraser
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleDownload}>
              <Download size={13} /> PNG
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={handleClear}>
              <Trash2 size={13} /> Clear
            </button>
          </div>
        </div>

        <div style={{ padding: 12, background: '#05070c' }}>
          <canvas
            ref={canvasRef}
            width={1100}
            height={560}
            style={{
              width: '100%',
              height: 'auto',
              borderRadius: 10,
              border: '1px solid var(--border-default)',
              cursor: isEraser ? 'cell' : 'crosshair',
              touchAction: 'none',
              display: 'block',
            }}
            onMouseDown={startDraw}
            onMouseMove={moveDraw}
            onMouseUp={endDraw}
            onMouseLeave={endDraw}
            onTouchStart={startDraw}
            onTouchMove={moveDraw}
            onTouchEnd={endDraw}
          />
        </div>
      </div>
    </div>
  );
};

export default WhiteboardModal;
