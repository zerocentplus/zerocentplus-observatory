import React, { useState, useEffect, useRef } from "react";

export default function App() {
  const [syncActive, setSyncActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [imgIdx, setImgIdx] = useState(0);
  const [sector, setSector] = useState(0);
  const [quakes, setQuakes] = useState<any[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const portal = "https://" + "zerocentplus.framer.website/";
  const orbitView = "https://" + "eyes.nasa.gov/apps/solar-system/#/sc_roman";
  const romanHub = "https://" + "science.nasa.gov/mission/roman-space-telescope/";
  const mastHub = "https://" + "www.stsci.edu/roman";

  const gallery = [
    {
      cap: "Carina Nebula — 300MP Wide-Field Infrared",
      src: "https://" + "images-assets.nasa.gov/image/weic2205a/weic2205a~medium.jpg",
    },
    {
      cap: "Milky Way Bulge — 300M Stars Survey",
      src: "https://" + "images-assets.nasa.gov/image/PIA23645/PIA23645~medium.jpg",
    },
    {
      cap: "Orion Nebula — Infrared Mosaic",
      src: "https://" + "images-assets.nasa.gov/image/PIA08653/PIA08653~medium.jpg",
    },
  ];

  const sectors = [
    { name: "Galactic Bulge", ra: "RA 17h 45m • DEC -29°", info: "Microlensing exoplanet census near the Milky Way core." },
    { name: "High-Latitude Field", ra: "RA 03h 32m • DEC -27°", info: "Gravitational lensing tomography of dark energy." },
    { name: "Coronagraph Demo", ra: "47 Ursae Majoris", info: "Direct imaging of gas giant exoplanets via starlight mask." },
  ];

  const agencies = [
    { tag: "ESA", name: "Euclid Mission", sub: "1.5B+ Galaxies", link: "https://" + "www.esa.int/Science_Exploration/Space_Science/Euclid" },
    { tag: "CERN", name: "LHC Open Data", sub: "3+ PB Collisions", link: "https://" + "opendata.cern.ch/" },
    { tag: "NOAA", name: "Space Weather", sub: "Live Kp & X-Ray", link: "https://" + "www.swpc.noaa.gov/" },
    { tag: "USGS", name: "Seismic Feed", sub: "24/7 M4.5+ Sensors", link: "https://" + "earthquake.usgs.gov/earthquakes/map/" },
  ];

  useEffect(() => {
    if (!syncActive) return;
    const t = setInterval(() => setImgIdx((i) => (i + 1) % gallery.length), 6000);
    return () => clearInterval(t);
  }, [syncActive]);

  useEffect(() => {
    fetch("https://" + "earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson")
      .then((r) => r.json())
      .then((d) => setQuakes((d.features || []).slice(0, 4)))
      .catch(() => {});
  }, []);

  const stopAll = () => {
    setSyncActive(false);
    setProgress(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const toggleAll = () => {
    if (syncActive) {
      stopAll();
      return;
    }
    setSyncActive(true);
    audioRef.current?.play().catch(() => setSyncActive(false));
  };

  return (
    <div style={{ minHeight: "100vh", background: "#07090F", color: "#F4F4F5", fontFamily: "system-ui, sans-serif" }}>
      <audio
        ref={audioRef}
        src="./observatory-briefing.mp3"
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          if (el.duration) setProgress((el.currentTime / el.duration) * 100);
        }}
        onEnded={stopAll}
      />

      <header style={{ borderBottom: "1px solid #1E2433", padding: "14px 20px", background: "#090B12" }}>
        <div style={{ maxWidth: "1140px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
          <div>
            <div style={{ fontSize: "10px", fontFamily: "monospace", color: "#38BDF8", fontWeight: "bold" }}>
              PUBLIC GOOD TELEMETRY • ZERO ADS
            </div>
            <h1 style={{ fontSize: "18px", fontWeight: 800, margin: "2px 0 0" }}>
              Roman Space Telescope &amp; Global Science Grid
            </h1>
          </div>
          <a href={portal} style={{ padding: "8px 14px", borderRadius: "8px", background: "#BEF264", color: "#090A0F", fontSize: "12px", fontWeight: 800, textDecoration: "none" }}>
            ← ZeroCentPlus Portal
          </a>
        </div>
      </header>

      <main style={{ maxWidth: "1140px", margin: "0 auto", padding: "22px 20px 52px", display: "flex", flexDirection: "column", gap: "20px" }}>
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "16px", background: "#0E121D", border: "1px solid #222B3F", borderRadius: "14px", padding: "18px" }}>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: "185px", gap: "10px" }}>
            <div>
              <span style={{ fontSize: "10px", fontFamily: "monospace", color: syncActive ? "#BEF264" : "#38BDF8", fontWeight: "bold" }}>
                {syncActive ? "● MP3 + TRAJECTORY ACTIVE" : "❚❚ SYNCED AUDIO & ORBIT"}
              </span>
              <h2 style={{ fontSize: "16px", fontWeight: 800, margin: "6px 0" }}>
                Audio Briefing &amp; L2 Trajectory
              </h2>
              <p style={{ fontSize: "12px", color: "#94A3B8", margin: 0, lineHeight: 1.45 }}>
                Controls both the MP3 voice briefing and the orbital trajectory window together.
              </p>
            </div>
            <div>
              <div style={{ width: "100%", height: "4px", background: "#1E2433", borderRadius: "4px", marginBottom: "10px", overflow: "hidden" }}>
                <div style={{ width: `${progress}%`, height: "100%", background: "#BEF264", transition: "width 0.2s" }} />
              </div>
              <button
                onClick={toggleAll}
                style={{ background: syncActive ? "#F43F5E" : "#BEF264", color: syncActive ? "#FFFFFF" : "#090A0F", fontWeight: 800, fontSize: "12px", padding: "10px 16px", borderRadius: "8px", border: "none", cursor: "pointer", fontFamily: "monospace" }}
              >
                {syncActive ? "■ Stop MP3 & Orbit" : "▶ Play MP3 & Orbit"}
              </button>
            </div>
          </div>

          <div style={{ height: "185px", borderRadius: "10px", overflow: "hidden", border: syncActive ? "1px solid #BEF264" : "1px solid #222B3F", background: "#05070B", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {syncActive ? (
              <iframe src={orbitView} title="Roman L2 Orbit" style={{ width: "100%", height: "100%", border: "none" }} />
            ) : (
              <div style={{ fontSize: "11px", fontFamily: "monospace", color: "#94A3B8", textAlign: "center", padding: "12px" }}>
                ORBIT VIEWPORT PAUSED • PRESS PLAY TO SYNC
              </div>
            )}
          </div>
        </section>

        <section style={{ background: "#0E121D", border: "1px solid #222B3F", borderRadius: "14px", padding: "18px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", gap: "8px" }}>
            <h2 style={{ fontSize: "16px", fontWeight: 800, margin: 0 }}>{gallery[imgIdx].cap}</h2>
            <button onClick={() => setImgIdx((i) => (i + 1) % gallery.length)} style={{ background: "#38BDF8", color: "#090A0F", fontWeight: 800, fontSize: "12px", padding: "7px 14px", borderRadius: "8px", border: "none", cursor: "pointer" }}>
              Next Frame ({imgIdx + 1}/{gallery.length}) →
            </button>
          </div>
          <img src={gallery[imgIdx].src} alt={gallery[imgIdx].cap} style={{ width: "100%", height: "360px", objectFit: "cover", borderRadius: "10px", display: "block" }} />
        </section>

        <section style={{ background: "#0E121D", border: "1px solid #222B3F", borderRadius: "14px", padding: "18px", display: "grid", gap: "10px" }}>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {sectors.map((s, i) => (
              <button key={s.name} onClick={() => setSector(i)} style={{ padding: "6px 12px", borderRadius: "7px", fontSize: "11px", fontFamily: "monospace", fontWeight: 700, cursor: "pointer", border: sector === i ? "1px solid #38BDF8" : "1px solid #22293A", background: sector === i ? "rgba(56,189,248,0.16)" : "#080B12", color: sector === i ? "#7DD3FC" : "#94A3B8" }}>
                Sector 0{i + 1}
              </button>
            ))}
          </div>
          <div style={{ background: "#07090E", border: "1px solid #1E2638", borderRadius: "10px", padding: "14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", fontFamily: "monospace", color: "#38BDF8" }}>
              <span>{sectors[sector].name}</span>
              <span>{sectors[sector].ra}</span>
            </div>
            <p style={{ fontSize: "13px", color: "#CBD5E1", margin: "6px 0 10px" }}>{sectors[sector].info}</p>
            <div style={{ display: "flex", gap: "16px", fontSize: "12px", fontWeight: 700 }}>
              <a href={romanHub} target="_blank" rel="noreferrer" style={{ color: "#38BDF8", textDecoration: "none" }}>NASA Roman Mission ↗</a>
              <a href={mastHub} target="_blank" rel="noreferrer" style={{ color: "#BEF264", textDecoration: "none" }}>STScI MAST Archive ↗</a>
            </div>
          </div>
        </section>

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

        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
          {agencies.map((a) => (
            <a key={a.tag} href={a.link} target="_blank" rel="noreferrer" style={{ background: "#0F121B", border: "1px solid #1E2433", borderRadius: "12px", padding: "16px", textDecoration: "none", display: "block" }}>
              <div style={{ fontSize: "10px", fontFamily: "monospace", color: "#38BDF8", fontWeight: "bold" }}>{a.tag}</div>
              <div style={{ fontSize: "15px", fontWeight: 700, color: "#FFFFFF", margin: "4px 0" }}>{a.name}</div>
              <div style={{ fontSize: "11px", fontFamily: "monospace", color: "#BEF264" }}>{a.sub} ↗</div>
            </a>
          ))}
        </section>
      </main>
    </div>
  );
}
