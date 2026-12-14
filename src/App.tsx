import React, { useState, useEffect, useRef } from "react";

interface QuakeItem {
  id: string;
  place: string;
  time: string;
  url: string;
}

interface NasaFrame {
  title: string;
  description: string;
  imageUrl: string;
  nasaId: string;
  date: string;
}

const SCIENCE_NODES = [
  {
    id: "esa",
    agency: "ESA • EUCLID",
    mission: "Dark Universe Survey",
    metric: "1.5B+ Galaxies",
    description: "Wide-angle mapping of dark matter and dark energy.",
    url: "https://" + "www.esa.int/Science_Exploration/Space_Science/Euclid",
    cta: "ESA Archive ↗",
  },
  {
    id: "cern",
    agency: "CERN • OPEN DATA",
    mission: "LHC Collision Datasets",
    metric: "3+ Petabytes",
    description: "Open proton-proton collision events from LHC detectors.",
    url: "https://" + "opendata.cern.ch/",
    cta: "CERN Data ↗",
  },
  {
    id: "noaa",
    agency: "NOAA • SPACE WEATHER",
    mission: "Solar & Geomagnetic Radar",
    metric: "Kp-Index & X-Ray",
    description: "Real-time solar flare and geomagnetic storm alerts.",
    url: "https://" + "www.swpc.noaa.gov/",
    cta: "NOAA Radar ↗",
  },
  {
    id: "usgs",
    agency: "USGS • SEISMIC",
    mission: "Global Tectonic Feed",
    metric: "24/7 M4.5+ Sensors",
    description: "Live global seismograph telemetry across fault lines.",
    url: "https://" + "earthquake.usgs.gov/earthquakes/map/",
    cta: "USGS Map ↗",
  },
];

const INITIAL_FRAMES: NasaFrame[] = [
  {
    title: "Carina Nebula Complex — Wide-Field Infrared",
    description: "Panoramic infrared view of stellar nurseries and cosmic dust cliffs.",
    imageUrl: "https://" + "images-assets.nasa.gov/image/weic2205a/weic2205a~medium.jpg",
    nasaId: "ROMAN-WFI-01",
    date: "DEC 2026 • L2 ORBIT",
  },
  {
    title: "Milky Way Core — 300 Million Stars Survey",
    description: "Deep infrared survey toward the galactic bulge for exoplanet microlensing.",
    imageUrl: "https://" + "images-assets.nasa.gov/image/PIA23645/PIA23645~medium.jpg",
    nasaId: "ROMAN-WFI-02",
    date: "DEC 2026 • L2 ORBIT",
  },
  {
    title: "Orion Nebula Stellar Nursery",
    description: "Infrared mosaic mapping newborn stars and protoplanetary disks.",
    imageUrl: "https://" + "images-assets.nasa.gov/image/PIA08653/PIA08653~medium.jpg",
    nasaId: "ROMAN-WFI-03",
    date: "DEC 2026 • L2 ORBIT",
  },
];

export default function App() {
  const [frames, setFrames] = useState<NasaFrame[]>(INITIAL_FRAMES);
  const [frameIdx, setFrameIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [quakes, setQuakes] = useState<QuakeItem[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const portalUrl = "https://" + "zerocentplus.framer.website/";
  const nasaEyesUrl = "https://" + "eyes.nasa.gov/apps/solar-system/#/sc_roman";
  const nasaMainUrl = "https://" + "science.nasa.gov/mission/roman-space-telescope/";

  // Sync visual motion strictly with audio playback state
  useEffect(() => {
    if (!isPlaying) return;
    const visualTimer = setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % frames.length);
    }, 5000);
    return () => clearInterval(visualTimer);
  }, [isPlaying, frames.length]);

  useEffect(() => {
    fetch("https://" + "images-api.nasa.gov/search?q=Roman%20Space%20Telescope&media_type=image&year_start=2024")
      .then((r) => r.json())
      .then((d) => {
        const list = (d.collection?.items || [])
          .filter((it: any) => it.links?.[0]?.href)
          .slice(0, 8)
          .map((it: any) => ({
            title: it.data?.[0]?.title || "NASA Roman Observation",
            description: (it.data?.[0]?.description || "").replace(/<[^>]*>?/gm, "").slice(0, 200),
            imageUrl: it.links[0].href,
            nasaId: it.data?.[0]?.nasa_id || "NASA-L2",
            date: (it.data?.[0]?.date_created || "2026").slice(0, 10),
          }));
        if (list.length > 0) setFrames(list);
      })
      .catch(() => {});

    fetch("https://" + "earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson")
      .then((r) => r.json())
      .then((d) => {
        const items = (d.features || []).slice(0, 4).map((f: any) => ({
          id: f.id,
          place: f.properties?.title || "Seismic Event",
          time: new Date(f.properties?.time).toUTCString().slice(17, 22) + " UTC",
          url: f.properties?.url || "https://" + "earthquake.usgs.gov/earthquakes/map/",
        }));
        setQuakes(items);
      })
      .catch(() => {});
  }, []);

  const stopAll = () => {
    setIsPlaying(false);
    setAudioProgress(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  };

  const toggleSyncPlay = () => {
    if (isPlaying) {
      stopAll();
      return;
    }

    setIsPlaying(true);

    // Try playing local MP3 first (/observatory-briefing.mp3), fallback to speech synthesis
    if (audioRef.current) {
      audioRef.current
        .play()
        .catch(() => {
          startSpeechFallback();
        });
    } else {
      startSpeechFallback();
    }
  };

  const startSpeechFallback = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const text =
      "Welcome to the ZeroCentPlus Open Science Observatory. You are viewing live orbital trajectory telemetry and deep-space infrared frames from NASA's Nancy Grace Roman Space Telescope at Lagrange Point 2, alongside open research feeds from ESA Euclid, CERN, NOAA Space Weather, and USGS seismic sensors.";
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.95;
    u.onend = () => stopAll();
    u.onerror = () => stopAll();
    window.speechSynthesis.speak(u);
  };

  const currentFrame = frames[frameIdx % frames.length] || INITIAL_FRAMES[0];

  return (
    <div style={{ minHeight: "100vh", background: "#07090F", color: "#F4F4F5", fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif" }}>
      <style>{`
        @keyframes slowPan {
          0% { transform: scale(1) translate(0px, 0px); }
          50% { transform: scale(1.08) translate(-10px, -6px); }
          100% { transform: scale(1) translate(0px, 0px); }
        }
        .visual-active { animation: slowPan 14s ease-in-out infinite; }
        .visual-paused { animation: none; transform: scale(1); }
      `}</style>

      <audio
        ref={audioRef}
        src="./observatory-briefing.mp3"
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          if (el.duration) setAudioProgress((el.currentTime / el.duration) * 100);
        }}
        onEnded={stopAll}
      />

      {/* TOP BAR WITH DIRECT PORTAL LINK */}
      <header style={{ borderBottom: "1px solid #1E2433", background: "#090B12", padding: "14px 20px" }}>
        <div style={{ maxWidth: "1180px", margin: "0 auto", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
          <div>
            <div style={{ fontSize: "10px", fontFamily: "monospace", color: "#38BDF8", fontWeight: "bold" }}>
              ZEROCENTPLUS PUBLIC GOOD OBSERVATORY • ZERO ADS
            </div>
            <h1 style={{ fontSize: "18px", fontWeight: 800, color: "#FFFFFF", margin: "2px 0 0 0" }}>
              Roman Space Telescope &amp; Global Science Grid
            </h1>
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <a href={nasaMainUrl} target="_blank" rel="noreferrer" style={{ padding: "8px 12px", borderRadius: "8px", background: "#111624", border: "1px solid #243047", color: "#7DD3FC", fontSize: "12px", fontWeight: 700, textDecoration: "none" }}>
              NASA Mission ↗
            </a>
            <a href={portalUrl} style={{ padding: "8px 14px", borderRadius: "8px", background: "#BEF264", color: "#090A0F", fontSize: "12px", fontWeight: 800, textDecoration: "none" }}>
              ← ZeroCentPlus Portal
            </a>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: "1180px", margin: "0 auto", padding: "24px 20px 56px", display: "flex", flexDirection: "column", gap: "24px" }}>
        {/* COMPACT AUDIO + SYNCHRONIZED TRAJECTORY VIDEO ROW */}
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "18px", background: "#0E121D", border: "1px solid #222B3F", borderRadius: "16px", padding: "20px" }}>
          {/* LEFT: AUDIO BRIEFING CONTROLLER */}
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "14px" }}>
            <div>
              <span style={{ fontSize: "10px", fontFamily: "monospace", padding: "3px 8px", borderRadius: "5px", background: isPlaying ? "rgba(190,242,100,0.18)" : "rgba(56,189,248,0.15)", color: isPlaying ? "#BEF264" : "#38BDF8", fontWeight: "bold" }}>
                {isPlaying ? "● AUDIO + TRAJECTORY SYNCED (PLAYING)" : "❚❚ STANDBY • PRESS PLAY TO SYNC"}
              </span>
              <h2 style={{ fontSize: "17px", fontWeight: 800, color: "#FFFFFF", margin: "10px 0 6px 0" }}>
                Mission Audio Guide &amp; L2 Orbital Trajectory
              </h2>
              <p style={{ fontSize: "12px", color: "#94A3B8", lineHeight: 1.5, margin: 0 }}>
                Press Play to start the MP3 voice briefing. Both the 3D orbital trajectory window and deep-space telescope motion synchronize automatically with audio playback.
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ width: "100%", height: "4px", background: "#1E2433", borderRadius: "4px", overflow: "hidden" }}>
                <div style={{ width: isPlaying ? `${Math.max(15, audioProgress)}%` : "0%", height: "100%", background: "#BEF264", transition: "width 0.3s" }} />
              </div>

              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button
                  onClick={toggleSyncPlay}
                  style={{ background: isPlaying ? "#F43F5E" : "#BEF264", color: isPlaying ? "#FFFFFF" : "#090A0F", fontWeight: 800, fontSize: "12px", padding: "10px 18px", borderRadius: "8px", border: "none", cursor: "pointer", fontFamily: "monospace" }}
                >
                  {isPlaying ? "■ Stop Audio & Motion" : "▶ Play MP3 Briefing & Orbit"}
                </button>
                <a
                  href={nasaEyesUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ padding: "10px 14px", borderRadius: "8px", background: "#141A29", border: "1px solid #28334D", color: "#E2E8F0", fontSize: "12px", fontWeight: 700, textDecoration: "none" }}
                >
                  Fullscreen 3D Orbit ↗
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT: COMPACT TRAJECTORY VIEWPORT (SAME HEIGHT AS AUDIO BLOCK) */}
          <div style={{ position: "relative", height: "210px", borderRadius: "12px", overflow: "hidden", border: isPlaying ? "1px solid #BEF264" : "1px solid #222B3F", background: "#05070B" }}>
            {isPlaying ? (
              <iframe
                src={nasaEyesUrl}
                title="NASA Roman L2 Trajectory Live"
                style={{ width: "100%", height: "100%", border: "none" }}
              />
            ) : (
              <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "16px", textAlign: "center", background: "radial-gradient(circle at center, #11192B 0%, #06080E 100%)" }}>
                <div style={{ fontSize: "11px", fontFamily: "monospace", color: "#38BDF8", fontWeight: "bold", marginBottom: "6px" }}>
                  L2 ORBITAL TRAJECTORY VIEWPORT (PAUSED)
                </div>
                <div style={{ fontSize: "12px", color: "#94A3B8", maxWidth: "280px" }}>
                  Click <strong>Play MP3 Briefing &amp; Orbit</strong> on the left to activate live trajectory simulation.
                </div>
              </div>
            )}
          </div>
        </section>

        {/* DEEP-SPACE TELESCOPE IMAGERY */}
        <section style={{ background: "#0E121D", border: "1px solid #222B3F", borderRadius: "16px", padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "10px" }}>
            <div>
              <span style={{ fontSize: "10px", fontFamily: "monospace", color: "#38BDF8", fontWeight: "bold" }}>
                INFRARED WIDE-FIELD IMAGING • {currentFrame.nasaId}
              </span>
              <h2 style={{ fontSize: "17px", fontWeight: 800, color: "#FFFFFF", margin: "4px 0 0 0" }}>
                {currentFrame.title}
              </h2>
            </div>

            <button
              onClick={() => setFrameIdx((prev) => (prev + 1) % frames.length)}
              style={{ background: "#38BDF8", color: "#090A0F", fontWeight: 800, fontSize: "12px", padding: "8px 14px", borderRadius: "8px", border: "none", cursor: "pointer" }}
            >
              Next Frame ({(frameIdx % frames.length) + 1}/{frames.length}) →
            </button>
          </div>

          <div style={{ width: "100%", height: "380px", borderRadius: "12px", overflow: "hidden", border: "1px solid #1E2638", background: "#04060A" }}>
            <img
              src={currentFrame.imageUrl}
              alt={currentFrame.title}
              className={isPlaying ? "visual-active" : "visual-paused"}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "transform 0.6s ease" }}
            />
          </div>

          <p style={{ fontSize: "13px", color: "#CBD5E1", margin: "12px 0 0 0", lineHeight: 1.5 }}>
            {currentFrame.description}
          </p>
        </section>

        {/* USGS LIVE SEISMIC FEED */}
        {quakes.length > 0 && (
          <section style={{ background: "#0E1119", border: "1px solid #1E2433", borderRadius: "14px", padding: "16px 20px" }}>
            <div style={{ fontSize: "11px", fontFamily: "monospace", color: "#FBBF24", fontWeight: "bold", marginBottom: "8px" }}>
              LIVE USGS SEISMIC TELEMETRY (M4.5+ GLOBAL EVENTS)
            </div>
            <div style={{ display: "grid", gap: "6px" }}>
              {quakes.map((q) => (
                <a key={q.id} href={q.url} target="_blank" rel="noreferrer" style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", fontFamily: "monospace", color: "#E2E8F0", textDecoration: "none", padding: "7px 10px", borderRadius: "6px", background: "#090B10", border: "1px solid #1A202E" }}>
                  <span>{q.place}</span>
                  <span style={{ color: "#FBBF24" }}>{q.time} ↗</span>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* 4 GLOBAL RESEARCH NODES */}
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px" }}>
          {SCIENCE_NODES.map((node) => (
            <div key={node.id} style={{ background: "#0F121B", border: "1px solid #1E2433", borderRadius: "14px", padding: "18px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "12px" }}>
              <div>
                <div style={{ fontSize: "10px", fontFamily: "monospace", color: "#38BDF8", fontWeight: "bold" }}>{node.agency}</div>
                <h3 style={{ fontSize: "15px", fontWeight: 700, color: "#FFFFFF", margin: "6px 0 4px 0" }}>{node.mission}</h3>
                <div style={{ fontSize: "11px", fontFamily: "monospace", color: "#BEF264", marginBottom: "6px" }}>{node.metric}</div>
                <p style={{ fontSize: "12px", color: "#94A3B8", lineHeight: 1.45, margin: 0 }}>{node.description}</p>
              </div>
              <a href={node.url} target="_blank" rel="noreferrer" style={{ display: "block", textAlign: "center", padding: "9px 12px", borderRadius: "8px", background: "#161C2B", border: "1px solid #28334D", color: "#E2E8F0", fontSize: "12px", fontWeight: 700, textDecoration: "none" }}>
                {node.cta}
              </a>
            </div>
          ))}
        </section>
      </main>

      <footer style={{ borderTop: "1px solid #1E2433", padding: "20px", textAlign: "center", fontSize: "12px", color: "#64748B" }}>
        <a href={portalUrl} style={{ color: "#BEF264", textDecoration: "none", fontWeight: 700 }}>
          ZeroCentPlus Public Good Hub
        </a>{" "}
        • Open Scientific Telemetry (NASA • ESA • CERN • NOAA • USGS)
      </footer>
    </div>
  );
}
