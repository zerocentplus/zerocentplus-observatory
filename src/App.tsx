import React, { useState, useEffect, useRef } from "react";

export default function App() {
  const [syncOn, setSyncOn] = useState(false);
  const [prog, setProg] = useState(0);
  const [idx, setIdx] = useState(0);
  const [secIdx, setSecIdx] = useState(0);
  const [quakes, setQuakes] = useState<any[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const portal = "https://" + "zerocentplus.framer.website/";
  const orbitUrl = "https://" + "eyes.nasa.gov/apps/solar-system/#/sc_roman";
  const nasaUrl = "https://" + "science.nasa.gov/mission/roman-space-telescope/";
  const mastUrl = "https://" + "www.stsci.edu/roman";

  const imgs = [
    { t: "Carina Nebula — 300MP Infrared", u: "https://" + "images-assets.nasa.gov/image/weic2205a/weic2205a~medium.jpg" },
    { t: "Milky Way Core — 300M Stars", u: "https://" + "images-assets.nasa.gov/image/PIA23645/PIA23645~medium.jpg" },
    { t: "Orion Nebula — Deep Mosaic", u: "https://" + "images-assets.nasa.gov/image/PIA08653/PIA08653~medium.jpg" },
  ];

  const sectors = [
    { n: "Sector 01 • Galactic Bulge", c: "RA 17h 45m • DEC -29°", d: "Microlensing exoplanet census near the Milky Way core." },
    { n: "Sector 02 • High-Latitude Field", c: "RA 03h 32m • DEC -27°", d: "Gravitational lensing tomography probing dark energy." },
    { n: "Sector 03 • Coronagraph Demo", c: "47 Ursae Majoris", d: "Direct imaging of reflected light from gas giant exoplanets." },
  ];

  const nodes = [
    { a: "ESA", m: "Euclid Mission", s: "1.5B+ Galaxies", l: "https://" + "www.esa.int/Science_Exploration/Space_Science/Euclid" },
    { a: "CERN", m: "LHC Open Data", s: "3+ PB Collisions", l: "https://" + "opendata.cern.ch/" },
    { a: "NOAA", m: "Space Weather", s: "Live Kp & X-Ray", l: "https://" + "www.swpc.noaa.gov/" },
    { a: "USGS", m: "Seismic Network", s: "24/7 M4.5+ Feed", l: "https://" + "earthquake.usgs.gov/earthquakes/map/" },
  ];

  useEffect(() => {
    fetch("https://" + "earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson")
      .then((r) => r.json())
      .then((d) => setQuakes((d.features || []).slice(0, 4)))
      .catch(() => {});
  }, []);

  const stopAll = () => {
    setSyncOn(false);
    setProg(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  };

  const toggleAll = () => {
    if (syncOn) {
      stopAll();
      return;
    }
    setSyncOn(true);
    if (audioRef.current) {
      audioRef.current.play().catch(() => {
        if ("speechSynthesis" in window) {
          const u = new SpeechSynthesisUtterance(
            "Welcome to the ZeroCentPlus Open Science Observatory. Viewing live L2 trajectory and infrared telemetry from NASA's Roman Space Telescope, ESA Euclid, CERN, NOAA, and USGS."
          );
          u.lang = "en-US";
          u.onend = () => stopAll();
          window.speechSynthesis.speak(u);
        }
      });
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#07090F", color: "#F4F4F5", fontFamily: "system-ui, sans-serif" }}>
      <audio
        ref={audioRef}
        src="./observatory-briefing.mp3"
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          if (el.duration) setProg((el.currentTime / el.duration) * 100);
        }}
        onEnded={stopAll}
      />

      <header style={{ borderBottom: "1px solid #1E2433", padding: "14px 20px", background: "#090B12" }}>
        <div style={{ maxWidth: "1120px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
          <div>
            <div style={{ fontSize: "10px", fontFamily: "monospace", color: "#38BDF8", fontWeight: "bold" }}>
              PUBLIC GOOD TELEMETRY • ZERO ADS
            </div>
            <h1 style={{ fontSize: "18px", fontWeight: 800, margin: "2px 0 0" }}>
              Roman Space Telescope &amp; Global Science Grid
            </h1>
          </div>
          <a href={portal} style={{ padding: "8px 14px", borderRadius: "8px", background: "#BEF264", color: "#090A0F", fontSize: "12px", fontWeight: 800, textDecoration: "none" }}>
            ← Back to ZeroCentPlus Portal
          </a>
        </div>
      </header>

      <main style={{ maxWidth: "1120px", margin: "0 auto", padding: "22px 20px 52px", display: "flex", flexDirection: "column", gap: "20px" }}>
        {/* COMPACT AUDIO + MINI TRAJECTORY ROW */}
        <section style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "16px", background: "#0E121D", border: "1px solid #222B3F", borderRadius: "14px", padding: "16px" }}>
          <div style={{ flex: "1 1 280px" }}>
            <span style={{ fontSize: "10px", fontFamily: "monospace", color: syncOn ? "#BEF264" : "#38BDF8", fontWeight: "bold" }}>
              {syncOn ? "● AUDIO + TRAJECTORY ACTIVE" : "❚❚ SYNCED BRIEFING & ORBIT"}
            </span>
            <h2 style={{ fontSize: "15px", fontWeight: 800, margin: "4px 0" }}>
              Voice Guide &amp; L2 Trajectory
            </h2>
            <div style={{ width: "100%", maxWidth: "320px", height: "4px", background: "#1E2433", borderRadius: "4px", margin: "8px 0 12px", overflow: "hidden" }}>
              <div style={{ width: `${prog}%`, height: "100%", background: "#BEF264", transition: "width 0.2s" }} />
            </div>
            <button
              onClick={toggleAll}
              style={{ background: syncOn ? "#F43F5E" : "#BEF264", color: syncOn ? "#FFFFFF" : "#090A0F", fontWeight: 800, fontSize: "12px", padding: "9px 16px", borderRadius: "8px", border: "none", cursor: "pointer", fontFamily: "monospace" }}
            >
              {syncOn ? "■ Stop Audio & Orbit" : "▶ Play MP3 & Orbit"}
            </button>
          </div>

          {/* MINI TRAJECTORY VIEWPORT (240x125px) */}
          <div style={{ width: "240px", height: "125px", borderRadius: "10px", overflow: "hidden", border: syncOn ? "1px solid #BEF264" : "1px solid #222B3F", background: "#05070B", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            {syncOn ? (
              <iframe src={orbitUrl} title="Roman L2 Orbit" style={{ width: "100%", height: "100%", border: "none" }} />
            ) : (
              <div style={{ fontSize: "10px", fontFamily: "monospace", color: "#94A3B8", textAlign: "center", padding: "8px" }}>
                MINI ORBIT PAUSED
              </div>
            )}
          </div>
        </section>

        {/* TELESCOPE GALLERY */}
        <section style={{ background: "#0E121D", border: "1px solid #222B3F", borderRadius: "14px", padding: "18px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", gap: "8px" }}>
            <h2 style={{ fontSize: "16px", fontWeight: 800, margin: 0 }}>{imgs[idx].t}</h2>
            <button onClick={() => setIdx((i) => (i + 1) % imgs.length)} style={{ background: "#38BDF8", color: "#090A0F", fontWeight: 800, fontSize: "12px", padding: "7px 14px", borderRadius: "8px", border: "none", cursor: "pointer" }}>
              Next Frame ({idx + 1}/{imgs.length}) →
            </button>
          </div>
          <img src={imgs[idx].u} alt={imgs[idx].t} style={{ width: "100%", height: "360px", objectFit: "cover", borderRadius: "10px", display: "block" }} />
        </section>

        {/* SECTORS & ARCHIVES */}
        <section style={{ background: "#0E121D", border: "1px solid #222B3F", borderRadius: "14px", padding: "18px", display: "grid", gap: "10px" }}>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {sectors.map((s, i) => (
              <button key={s.n} onClick={() => setSecIdx(i)} style={{ padding: "6px 12px", borderRadius: "7px", fontSize: "11px", fontFamily: "monospace", fontWeight: 700, cursor: "pointer", border: secIdx === i ? "1px solid #38BDF8" : "1px solid #22293A", background: secIdx === i ? "rgba(56,189,248,0.16)" : "#080B12", color: secIdx === i ? "#7DD3FC" : "#94A3B8" }}>
                Sector 0{i + 1}
              </button>
            ))}
          </div>
          <div style={{ background: "#07090E", border: "1px solid #1E2638", borderRadius: "10px", padding: "14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", fontFamily: "monospace", color: "#38BDF8" }}>
              <span>{sectors[secIdx].n}</span>
              <span>{sectors[secIdx].c}</span>
            </div>
            <p style={{ fontSize: "13px", color: "#CBD5E1", margin: "6px 0 10px" }}>{sectors[secIdx].d}</p>
            <div style={{ display: "flex", gap: "16px", fontSize: "12px", fontWeight: 700 }}>
              <a href={nasaUrl} target="_blank" rel="noreferrer" style={{ color: "#38BDF8", textDecoration: "none" }}>NASA Roman Mission ↗</a>
              <a href={mastUrl} target="_blank" rel="noreferrer" style={{ color: "#BEF264", textDecoration: "none" }}>STScI MAST Archive ↗</a>
            </div>
          </div>
        </section>

        {/* USGS LIVE */}
        {quakes.length > 0 && (
          <section style={{ background: "#0E1119", border: "1px solid #1E2433", borderRadius: "14px", padding: "16px 18px" }}>
            <div style={{ fontSize: "11px", fontFamily: "monospace", color: "#FBBF24", fontWeight: "bold", marginBottom: "8px" }}>
              LIVE USGS SEISMIC FEED (M4.5+)
            </div>
            <div style={{ display: "grid", gap: "6px" }}>
              {quakes.map((q: any) => (
                <a key={q.id} href={q.properties?.url} target="_blank" rel="noreferrer" style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", fontFamily: "monospace", color: "#E2E8F0", textDecoration: "none", padding: "7px 10px", borderRadius: "6px", background: "#090B10", border: "1px solid #1A202E" }}>
                  <span>{q.properties?.title}</span>
                  <span style={{ color: "#FBBF24" }}>USGS ↗</span>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* 4 GLOBAL RESEARCH NODES */}
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
          {nodes.map((n) => (
            <a key={n.a} href={n.l} target="_blank" rel="noreferrer" style={{ background: "#0F121B", border: "1px solid #1E2433", borderRadius: "12px", padding: "16px", textDecoration: "none", display: "block" }}>
              <div style={{ fontSize: "10px", fontFamily: "monospace", color: "#38BDF8", fontWeight: "bold" }}>{n.a}</div>
              <div style={{ fontSize: "15px", fontWeight: 700, color: "#FFFFFF", margin: "4px 0" }}>{n.m}</div>
              <div style={{ fontSize: "11px", fontFamily: "monospace", color: "#BEF264" }}>{n.s} ↗</div>
            </a>
          ))}
        </section>
      </main>
    </div>
  );
}
