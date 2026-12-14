import React, { useState, useEffect } from "react";

const SPACE_FRAMES = [
  {
    title: "Orion Nebula Stellar Nursery (8-Field Mosaic)",
    sector: "ORION NEBULA • 8 FIELDS",
    id: "ROMAN-FIRST-LIGHT-03",
    date: "DEC 2026 • L2 ORBIT",
    note: "Deep infrared observation mapping newborn stars and protoplanetary disks across the Orion molecular cloud.",
    img: "https://" + "images-assets.nasa.gov/image/PIA08653/PIA08653~medium.jpg",
  },
  {
    title: "Carina Nebula Complex — Billion-Pixel First Light",
    sector: "CARINA NEBULA • 300MP WFI",
    id: "ROMAN-FIRST-LIGHT-01",
    date: "DEC 2026 • L2 ORBIT",
    note: "Wide-field infrared panorama revealing cosmic dust cliffs and active star-forming regions.",
    img: "https://" + "images-assets.nasa.gov/image/weic2205a/weic2205a~medium.jpg",
  },
  {
    title: "Milky Way Galactic Core — 300M Stars Survey",
    sector: "GALACTIC BULGE • 28 FIELDS",
    id: "ROMAN-FIRST-LIGHT-02",
    date: "DEC 2026 • L2 ORBIT",
    note: "Infrared bulge survey resolving 300 million stars to detect rogue exoplanets via microlensing.",
    img: "https://" + "images-assets.nasa.gov/image/PIA23645/PIA23645~medium.jpg",
  },
];

const SECTORS = [
  { name: "Galactic Bulge Survey", coords: "RA 17h 45m • DEC -29°", info: "Microlensing exoplanet census near the Milky Way core." },
  { name: "High-Latitude Field", coords: "RA 03h 32m • DEC -27°", info: "Weak gravitational lensing tomography of dark energy." },
  { name: "Coronagraph Tech Demo", coords: "Target: 47 Ursae Majoris", info: "Direct imaging of reflected light from gas giant exoplanets." },
];

const RESEARCH_GRID = [
  { agency: "ESA • EUCLID", title: "Dark Universe Mission", stat: "1.5B+ Galaxies Mapped", url: "https://" + "www.esa.int/Science_Exploration/Space_Science/Euclid" },
  { agency: "CERN • OPEN DATA", title: "LHC Collision Datasets", stat: "3+ PB Open Telemetry", url: "https://" + "opendata.cern.ch/" },
  { agency: "NOAA • SPACE WEATHER", title: "Solar & Geomagnetic Radar", stat: "Real-Time Kp & X-Ray", url: "https://" + "www.swpc.noaa.gov/" },
  { agency: "USGS • SEISMIC", title: "Global Tectonic Network", stat: "24/7 M4.5+ Sensors", url: "https://" + "earthquake.usgs.gov/earthquakes/map/" },
];

export default function App() {
  const [frames, setFrames] = useState(SPACE_FRAMES);
  const [idx, setIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [filter, setFilter] = useState("Roman Dec 2026");
  const [sec, setSec] = useState(0);
  const [quakes, setQuakes] = useState<any[]>([]);

  const portal = "https://" + "zerocentplus.framer.website/";
  const romanHub = "https://" + "science.nasa.gov/mission/roman-space-telescope/";
  const mastHub = "https://" + "www.stsci.edu/roman";

  const switchFeed = (tag: string) => {
    setFilter(tag);
    if (tag === "Roman Dec 2026") {
      setFrames(SPACE_FRAMES);
      setIdx(0);
      return;
    }
    const q = tag === "Deep Galaxies" ? "Deep Field Galaxies" : tag === "Exoplanet Disks" ? "Exoplanet NASA" : "Roman Space Telescope";
    fetch("https://" + `images-api.nasa.gov/search?q=${encodeURIComponent(q)}&media_type=image&year_start=2024`)
      .then((r) => r.json())
      .then((d) => {
        const list = (d.collection?.items || [])
          .filter((it: any) => it.links?.[0]?.href)
          .slice(0, 10)
          .map((it: any) => ({
            title: it.data?.[0]?.title || "NASA Deep Space Observation",
            sector: "NASA GODDARD / STScI ARCHIVE",
            id: it.data?.[0]?.nasa_id || "NASA-L2",
            date: (it.data?.[0]?.date_created || "2026").slice(0, 10),
            note: (it.data?.[0]?.description || "").replace(/<[^>]*>?/gm, "").slice(0, 240),
            img: it.links[0].href,
          }));
        if (list.length > 0) {
          setFrames(list);
          setIdx(0);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (!autoPlay || frames.length <= 1) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % frames.length), 6000);
    return () => clearInterval(t);
  }, [autoPlay, frames.length]);

  useEffect(() => {
    fetch("https://" + "earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson")
      .then((r) => r.json())
      .then((d) => setQuakes((d.features || []).slice(0, 5)))
      .catch(() => {});
  }, []);

  const cur = frames[idx % frames.length] || SPACE_FRAMES[0];

  return (
    <div style={{ minHeight: "100vh", background: "#07090F", color: "#F4F4F5", fontFamily: "system-ui, sans-serif" }}>
      <header style={{ borderBottom: "1px solid #1E2433", background: "#090B12", padding: "16px 24px" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <div style={{ fontSize: "11px", fontFamily: "monospace", color: "#38BDF8", fontWeight: "bold" }}>
              L2 ORBIT ACTIVE • 1.4 TB/DAY DOWNLINK • ZERO ADS PUBLIC GOOD
            </div>
            <h1 style={{ fontSize: "20px", fontWeight: 800, margin: "4px 0 0" }}>
              Nancy Grace Roman Space Telescope &amp; Global Science Grid
            </h1>
          </div>
          <a href={portal} style={{ padding: "8px 14px", borderRadius: "8px", background: "#131826", border: "1px solid #263147", color: "#E2E8F0", fontSize: "12px", fontWeight: 700, textDecoration: "none" }}>
            ← Back to ZeroCentPlus Portal
          </a>
        </div>
      </header>

      <main style={{ maxWidth: "1200px", margin: "0 auto", padding: "28px 20px 60px", display: "flex", flexDirection: "column", gap: "26px" }}>
        <section style={{ background: "linear-gradient(135deg, #101624 0%, #0D111A 100%)", border: "1px solid #26324A", borderRadius: "16px", padding: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
            <div>
              <span style={{ fontSize: "10px", fontFamily: "monospace", background: "#16A34A", color: "#FFF", padding: "3px 8px", borderRadius: "5px", fontWeight: "bold" }}>
                ● ROMAN L2 ORBITAL TELEMETRY (300MP WFI INFRARED)
              </span>
              <h2 style={{ fontSize: "18px", fontWeight: 800, margin: "8px 0 0" }}>
                Live Deep-Space Telescope Observations
              </h2>
            </div>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {["Roman Dec 2026", "Roman Live API", "Deep Galaxies", "Exoplanet Disks"].map((tag) => (
                <button
                  key={tag}
                  onClick={() => switchFeed(tag)}
                  style={{
                    padding: "7px 12px",
                    borderRadius: "8px",
                    fontSize: "11px",
                    fontFamily: "monospace",
                    fontWeight: 700,
                    cursor: "pointer",
                    border: filter === tag ? "1px solid #38BDF8" : "1px solid #22293A",
                    background: filter === tag ? "rgba(56,189,248,0.18)" : "#0B0E17",
                    color: filter === tag ? "#7DD3FC" : "#94A3B8",
                  }}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div style={{ position: "relative", width: "100%", height: "500px", borderRadius: "12px", overflow: "hidden", border: "1px solid #26324A", background: "#04060A", marginBottom: "16px" }}>
            <img src={cur.img} alt={cur.title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            <div style={{ position: "absolute", top: "14px", left: "14px", background: "rgba(7,9,15,0.84)", border: "1px solid rgba(56,189,248,0.4)", padding: "6px 12px", borderRadius: "8px", fontFamily: "monospace", fontSize: "11px", color: "#BEF264" }}>
              ● {cur.sector}
            </div>
            <div style={{ position: "absolute", bottom: "14px", right: "14px", display: "flex", gap: "8px" }}>
              <button
                onClick={() => setAutoPlay((a) => !a)}
                style={{ background: autoPlay ? "rgba(22,163,74,0.92)" : "rgba(9,11,16,0.9)", border: "1px solid #4ADE80", color: "#FFF", fontWeight: 700, fontSize: "11px", padding: "8px 12px", borderRadius: "8px", cursor: "pointer", fontFamily: "monospace" }}
              >
                {autoPlay ? "● Auto-Feed: ON (6s)" : "❚❚ Auto-Feed: PAUSED"}
              </button>
              <button
                onClick={() => setIdx((i) => (i + 1) % frames.length)}
                style={{ background: "#38BDF8", border: "none", color: "#090A0F", fontWeight: 800, fontSize: "12px", padding: "8px 16px", borderRadius: "8px", cursor: "pointer" }}
              >
                Next Frame ({(idx % frames.length) + 1}/{frames.length}) →
              </button>
            </div>
          </div>

          <div style={{ background: "#07090E", border: "1px solid #1E2638", borderRadius: "10px", padding: "16px", display: "grid", gap: "8px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", fontFamily: "monospace", color: "#BEF264", flexWrap: "wrap", gap: "8px" }}>
              <span>TELEMETRY ID: {cur.id}</span>
              <span>TIMESTAMP: {cur.date}</span>
            </div>
            <h3 style={{ fontSize: "16px", fontWeight: 700, margin: 0 }}>{cur.title}</h3>
            <p style={{ fontSize: "13px", color: "#CBD5E1", lineHeight: 1.5, margin: "2px 0 8px" }}>{cur.note}</p>
            <div style={{ display: "flex", gap: "18px", flexWrap: "wrap", fontSize: "12px", fontWeight: 700 }}>
              <a href={romanHub} target="_blank" rel="noreferrer" style={{ color: "#38BDF8", textDecoration: "none" }}>NASA Roman Space Telescope Official Mission ↗</a>
              <a href={mastHub} target="_blank" rel="noreferrer" style={{ color: "#BEF264", textDecoration: "none" }}>STScI MAST Raw Telescope Dataset Archive ↗</a>
            </div>
          </div>
        </section>

        <section style={{ background: "#0E121D", border: "1px solid #222B3F", borderRadius: "14px", padding: "18px", display: "grid", gap: "12px" }}>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {SECTORS.map((s, i) => (
              <button key={s.name} onClick={() => setSec(i)} style={{ padding: "7px 14px", borderRadius: "7px", fontSize: "11px", fontFamily: "monospace", fontWeight: 700, cursor: "pointer", border: sec === i ? "1px solid #38BDF8" : "1px solid #22293A", background: sec === i ? "rgba(56,189,248,0.16)" : "#0B0E17", color: sec === i ? "#7DD3FC" : "#94A3B8" }}>
                Survey Sector 0{i + 1}
              </button>
            ))}
          </div>
          <div style={{ background: "#07090E", border: "1px solid #1E2638", borderRadius: "10px", padding: "14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", fontFamily: "monospace", color: "#38BDF8" }}>
              <span>{SECTORS[sec].name}</span>
              <span>{SECTORS[sec].coords}</span>
            </div>
            <p style={{ fontSize: "13px", color: "#CBD5E1", margin: "6px 0 0" }}>{SECTORS[sec].info}</p>
          </div>
        </section>

        {quakes.length > 0 && (
          <section style={{ background: "#0E1119", border: "1px solid #1E2433", borderRadius: "14px", padding: "18px 20px" }}>
            <div style={{ fontSize: "11px", fontFamily: "monospace", color: "#FBBF24", fontWeight: "bold", marginBottom: "10px" }}>
              LIVE USGS SEISMIC FEED (M4.5+ GLOBAL EVENTS • LAST 24H)
            </div>
            <div style={{ display: "grid", gap: "8px" }}>
              {quakes.map((q: any) => (
                <a key={q.id} href={q.properties?.url} target="_blank" rel="noreferrer" style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", fontFamily: "monospace", color: "#E2E8F0", textDecoration: "none", padding: "8px 12px", borderRadius: "8px", background: "#090B10", border: "1px solid #1A202E" }}>
                  <span>{q.properties?.title}</span>
                  <span style={{ color: "#FBBF24" }}>USGS ↗</span>
                </a>
              ))}
            </div>
          </section>
        )}

        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "18px" }}>
          {RESEARCH_GRID.map((n) => (
            <a key={n.agency} href={n.url} target="_blank" rel="noreferrer" style={{ background: "#0F121B", border: "1px solid #1E2433", borderRadius: "14px", padding: "20px", textDecoration: "none", display: "block" }}>
              <div style={{ fontSize: "10px", fontFamily: "monospace", color: "#38BDF8", fontWeight: "bold" }}>{n.agency}</div>
              <div style={{ fontSize: "16px", fontWeight: 700, color: "#FFFFFF", margin: "6px 0 4px" }}>{n.title}</div>
              <div style={{ fontSize: "11px", fontFamily: "monospace", color: "#BEF264" }}>{n.stat} ↗</div>
            </a>
          ))}
        </section>
      </main>
    </div>
  );
}
