import React, { useEffect, useRef, useState } from 'react';
import FlipText from './components/FlipText.jsx';

export default function WindTunnel() {
  const canvasRef = useRef(null);
  const [wingAngle, setWingAngle] = useState(55);
  const [rideHeight, setRideHeight] = useState(28);
  const [drsOpen, setDrsOpen] = useState(false);

  const downforce = Math.round(
    (drsOpen ? wingAngle * 0.65 : wingAngle) * 1.4 + (65 - rideHeight) * 1.2
  );
  const topSpeed = Math.round(
    360 - (drsOpen ? wingAngle * 0.25 : wingAngle * 0.55) + (drsOpen ? 14 : 0)
  );
  const isPorpoising = rideHeight < 14;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const particles = Array.from({ length: 140 }, () => ({
      x: Math.random() * canvas.width,
      y: 25 + Math.random() * (canvas.height - 50),
      speed: 3 + Math.random() * 2.5,
      len: 14 + Math.random() * 18,
    }));

    const render = (time) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }

      const bounce = isPorpoising ? Math.sin(time * 0.028) * 6 : 0;
      const carFloorY = canvas.height - 20 - rideHeight + bounce;

      ctx.strokeStyle = '#52525b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, canvas.height - 16);
      ctx.lineTo(canvas.width, canvas.height - 16);
      ctx.stroke();

      particles.forEach((p) => {
        const flowSpeed = drsOpen ? p.speed * 1.35 : p.speed;
        p.x += flowSpeed;

        let dy = 0;
        const inCarX = p.x > 210 && p.x < 610;
        if (inCarX && p.y < carFloorY && p.y > carFloorY - 95) {
          dy = -1.2 - (wingAngle / 100) * (drsOpen ? 0.5 : 1.4);
        }
        const underCar = inCarX && p.y >= carFloorY && p.y <= canvas.height - 16;

        p.y += dy;
        if (p.x > canvas.width) {
          p.x = -20;
          p.y = 25 + Math.random() * (canvas.height - 50);
        }

        if (underCar) {
          ctx.strokeStyle = isPorpoising ? '#e11d48' : '#38bdf8';
          ctx.lineWidth = 2.4;
        } else if (p.x > 210 && p.x < 340 && p.y < carFloorY) {
          ctx.strokeStyle = drsOpen ? '#34d399' : '#f97316';
          ctx.lineWidth = 2;
        } else {
          ctx.strokeStyle = 'rgba(228,228,231,0.55)';
          ctx.lineWidth = 1.4;
        }

        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.len, p.y);
        ctx.stroke();
      });

      ctx.save();
      ctx.translate(0, bounce);

      ctx.fillStyle = '#f4f4f5';
      ctx.beginPath();
      ctx.moveTo(220, carFloorY - 22);
      ctx.lineTo(340, carFloorY - 30);
      ctx.lineTo(410, carFloorY - 62);
      ctx.lineTo(490, carFloorY - 62);
      ctx.lineTo(540, carFloorY - 28);
      ctx.lineTo(615, carFloorY - 12);
      ctx.lineTo(615, carFloorY);
      ctx.lineTo(220, carFloorY);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.translate(230, carFloorY - 62);
      const tilt = drsOpen ? 0.05 : (wingAngle / 100) * 0.55;
      ctx.rotate(-tilt);
      ctx.fillStyle = drsOpen ? '#34d399' : '#e11d48';
      ctx.fillRect(-18, -6, 36, 10);
      ctx.restore();

      ctx.fillStyle = '#e11d48';
      ctx.fillRect(585, carFloorY - 8, 42, 8);

      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#71717a';
      ctx.lineWidth = 4;
      [270, 545].forEach((wx) => {
        ctx.beginPath();
        ctx.arc(wx, carFloorY - 2, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [wingAngle, rideHeight, drsOpen, isPorpoising]);

  return (
    <section id="wind-tunnel" className="section-wrap">
      <h2 className="section-title">Interactive wind tunnel</h2>
      <p className="section-sub">
        Adjust wing angle, ride height, and DRS to see how downforce and top speed trade against each other in real time.
      </p>

      <div className="tunnel-card">
        <canvas ref={canvasRef} width={840} height={290} className="tunnel-canvas" />
        <div className="telemetry-grid">
          <div className="telemetry-cell">
            <div className="telemetry-label">Downforce</div>
            <div className="telemetry-value tabular">{downforce} kg</div>
          </div>
          <div className="telemetry-cell">
            <div className="telemetry-label">Est. top speed</div>
            <div className="telemetry-value tabular is-green">{topSpeed} km/h</div>
          </div>
          <div className="telemetry-cell">
            <div className="telemetry-label">Floor stability</div>
            <div className={`telemetry-value ${isPorpoising ? 'is-red' : 'is-blue'}`}>
              {isPorpoising ? 'Porpoising' : 'Stable'}
            </div>
          </div>
        </div>
      </div>

      <div className="controls-grid">
        <label className="control-label">
          <div className="control-row">
            <span>Rear wing angle</span>
            <span className="tabular is-red">{wingAngle}%</span>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            value={wingAngle}
            onChange={(e) => setWingAngle(Number(e.target.value))}
            className="atelier-slider"
          />
        </label>

        <label className="control-label">
          <div className="control-row">
            <span>Ride height</span>
            <span className="tabular is-blue">{rideHeight} mm</span>
          </div>
          <input
            type="range"
            min="6"
            max="55"
            value={rideHeight}
            onChange={(e) => setRideHeight(Number(e.target.value))}
            className="atelier-slider"
          />
        </label>

        <button
          type="button"
          onClick={() => setDrsOpen((v) => !v)}
          className={`btn-glow btn-drs${drsOpen ? ' is-open' : ''}`}
        >
          <span className="btn-face-clip">
            <FlipText>{drsOpen ? 'DRS open low drag' : 'Open DRS flap'}</FlipText>
          </span>
        </button>
      </div>
    </section>
  );
}