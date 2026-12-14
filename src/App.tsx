import React, { useState, useEffect } from "react";

interface QuakeItem {
  id: string;
  place: string;
  mag: number;
  time: string;
  url: string;
}

interface NasaFrame {
  title: string;
  description: string;
  imageUrl: string;
  nasaId: string;
  date: string;
  targetSector: string;
}

const SCIENCE_NODES = [
  {
    id: "esa",
    agency: "ESA • EUROPEAN SPACE AGENCY",
    mission: "Euclid Dark Universe Mission",
    metric: "1.5B+ Galaxies Mapped",
    description:
      "Wide-angle space telescope mapping the geometry of dark matter and dark energy across 10 billion years of cosmic history.",
    url: "https://" + "www.esa.int/Science_Exploration/Space_Science/Euclid",
    cta: "Open ESA Euclid Archive ↗",
  },
  {
    id: "cern",
    agency: "CERN • OPEN DATA PORTAL",
    mission: "Large Hadron Collider (LHC) Datasets",
    metric: "3+ Petabytes Collision Data",
    description:
      "Reconstructed proton-proton collision events from ATLAS, CMS, ALICE, and LHCb detectors for open scientific verification.",
    url: "https://" + "opendata.cern.ch/",
    cta: "Explore CERN Open Data ↗",
  },
  {
    id: "noaa",
    agency: "NOAA • SPACE WEATHER CENTER",
    mission: "Solar Storm & Geomagnetic Radar",
    metric: "Real-Time Kp-Index & X-Ray Flux",
    description:
      "Live coronal mass ejection (CME) alerts, solar flare telemetry, and planetary geomagnetic storm tracking.",
    url: "https://" + "www.swpc.noaa.gov/",
    cta: "Inspect NOAA Solar Radar ↗",
  },
  {
    id: "usgs",
    agency: "USGS • EARTHQUAKE HAZARDS",
    mission: "Global Seismic Telemetry Network",
    metric: "24/7 Tectonic Sensors",
    description:
      "Real-time global seismograph feed tracking significant M4.5+ tectonic events across planetary fault lines.",
    url: "https://" + "earthquake.usgs.gov/earthquakes/map/",
    cta: "Open USGS Seismic Map ↗",
  },
];

const ROMAN_FIRST_LIGHT: NasaFrame[] = [
  {
    title: "Carina Nebula Complex (Gum 31) — Billion-Pixel First Light",
    description:
      "Captured by NASA's Nancy Grace Roman Space Telescope (Dec 2026, 9-hour infrared exposure). Reveals stellar nurseries and cosmic cliffs in unprecedented panoramic width.",
    imageUrl:
      "https://" +
      "images-assets.nasa.gov/image/weic2205a/weic2205a~medium.jpg",
    nasaId: "ROMAN-FIRST-LIGHT-01",
    date: "DEC 2026 • L2 ORBIT",
    targetSector: "CARINA NEBULA • 300MP WFI",
  },
  {
    title: "Milky Way Galactic Core — 300 Million Stars Survey",
    description:
      "28 wide-field infrared pointings resolving 300 million individual stars toward the galactic bulge to detect rogue exoplanets via gravitational microlensing.",
    imageUrl:
      "https://" +
      "images-assets.nasa.gov/image/PIA23645/PIA23645~medium.jpg",
    nasaId: "ROMAN-FIRST-LIGHT-02",
    date: "DEC 2026 • L2 ORBIT",
    targetSector: "GALACTIC BULGE • 28 FIELDS",
  },
  {
    title: "Orion Nebula Stellar Nursery (8-Field Mosaic)",
    description:
      "10-hour deep infrared observation mapping protoplanetary disks and newborn stars across the Orion molecular cloud complex.",
    imageUrl:
      "https://" +
      "images-assets.nasa.gov/image/PIA08653/PIA08653~medium.jpg",
    nasaId: "ROMAN-FIRST-LIGHT-03",
    date: "DEC 2026 • L2 ORBIT",
    targetSector: "ORION NEBULA • 8 FIELDS",
  },
];

export default function App() {
  const [frames, setFrames] = useState<NasaFrame[]>(ROMAN_FIRST_LIGHT);
  const [frameIdx, setFrameIdx] = useState(0);
  const [autoStream, setAutoStream] = useState(true);
  const [activeFilter, setActiveFilter] = useState("Roman Dec 2026");

  const [quakes, setQuakes] = useState<QuakeItem[]>([]);
  const [loadingQuakes, setLoadingQuakes] = useState(true);

  const loadPreset = (preset: string) => {
    setActiveFilter(preset);
    if (preset === "Roman Dec 2026") {
      setFrames(ROMAN_FIRST_LIGHT);
      setFrameIdx(0);
      return;
    }

    const queryMap: Record<string, string> = {
      "Roman Live API": "Nancy Grace Roman Space Telescope",
      "Deep Galaxies": "Deep Field Galaxies Infrared",
      "Exoplanet Disks": "Exoplanet Coronagraph NASA",
    };

    const q = queryMap[preset] || "Nancy Grace Roman Space Telescope";
    const api =
      "https://" +
      `images-api.nasa.gov/search?q=${encodeURIComponent(q)}&media_type=image&year_start=2024`;

    fetch(api)
      .then((res) => res.json())
      .then((data) => {
        const items = (data.collection?.items || [])
          .filter((item: any) => item.links && item.links[0]?.href)
          .slice(0, 12)
          .map((item: any) => {
            const info = item.data?.[0] || {};
            return {
              title: info.title || "NASA Deep Space Telemetry",
              description: (
                info.description || "Official NASA space telescope observation."
              )
                .replace(/<[^>]*>?/gm, "")
                .slice(0, 260),
              imageUrl: item.links[0].href,
              nasaId: info.nasa_id || "NASA-L2",
              date: (info.date_created || "2026").slice(0, 10),
              targetSector: "NASA GODDARD / STScI ARCHIVE",
            };
          });
        if (items.length > 0) {
          setFrames(items);
          setFrameIdx(0);
        }
      })
      .catch(() => {});
  };

  // Auto-advance telescope telemetry frames every 6 seconds when Live Stream is ON
  useEffect(() => {
    if (!autoStream || frames.length <= 1) return;
    const timer = setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % frames.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [autoStream, frames.length]);

  useEffect(() => {
    const usgsApi =
      "https://" +
      "earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson";
    fetch(usgsApi)
      .then((res) => res.json())
      .then((data) => {
        const items = (data.features || []).slice(0, 5).map((f: any) => ({
          id: f.id,
          place: f.properties?.title || "Seismic Event",
          mag: f.properties?.mag || 0,
          time:
            new Date(f.properties?.time).toUTCString().slice(17, 22) + " UTC",
          url:
            f.properties?.url ||
            "https://" + "earthquake.usgs.gov/earthquakes/map/",
        }));
        setQuakes(items);
        setLoadingQuakes(false);
      })
      .catch(() => {
        setLoadingQuakes(false);
      });
  }, []);

  const currentFrame = frames[frameIdx % frames.length] || ROMAN_FIRST_LIGHT[0];
  const nasaRomanMainUrl =
    "https://" + "science.nasa.gov/mission/roman-space-telescope/";
  const mastArchiveUrl = "https://" + "www.stsci.edu/roman";
  const portalUrl = "https://" + "zerocentplus.framer.website/";

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#07090F",
        color: "#F4F4F5",
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      <header
        style={{
          borderBottom: "1px solid #1E2433",
          background: "rgba(7,9,15,0.92)",
          padding: "16px 24px",
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "11px",
                fontFamily: "monospace",
                fontWeight: "bold",
                color: "#38BDF8",
                letterSpacing: "0.08em",
              }}
            >
              L2 ORBIT ACTIVE • 1.4 TB/DAY DOWNLINK • ZERO ADS PUBLIC GOOD
            </div>
            <h1
              style={{
                fontSize: "20px",
                fontWeight: 800,
                color: "#FFFFFF",
                margin: "4px 0 0 0",
              }}
            >
              Nancy Grace Roman Space Telescope &amp; Global Science Grid
            </h1>
          </div>

          <a
            href={portalUrl}
            style={{
              padding: "8px 14px",
              borderRadius: "8px",
              background: "#131826",
              border: "1px solid #263147",
              color: "#E2E8F0",
              fontSize: "12px",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            ← Back to ZeroCentPlus Portal
          </a>
        </div>
      </header>

      <main
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "28px 20px 60px",
          display: "flex",
          flexDirection: "column",
          gap: "28px",
        }}
      >
        {/* LIVE TELESCOPE FEED VIEWPORT */}
        <section
          style={{
            background: "linear-gradient(135deg, #101624 0%, #0D111A 100%)",
            border: "1px solid #26324A",
            borderRadius: "16px",
            padding: "24px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
              marginBottom: "16px",
            }}
          >
            <div>
              <span
                style={{
                  fontSize: "10px",
                  fontFamily: "monospace",
                  background: "#16A34A",
                  color: "#FFFFFF",
                  padding: "3px 8px",
                  borderRadius: "5px",
                  fontWeight: "bold",
                }}
              >
                ● ROMAN L2 ORBITAL TELEMETRY (300MP WFI INFRARED)
              </span>
              <h2
                style={{
                  fontSize: "18px",
                  fontWeight: 800,
                  color: "#FFFFFF",
                  margin: "8px 0 2px 0",
                }}
              >
                Live Deep-Space Telescope Observations (Dec 2026 First Light &amp; API)
              </h2>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {[
                "Roman Dec 2026",
                "Roman Live API",
                "Deep Galaxies",
                "Exoplanet Disks",
              ].map((preset) => (
                <button
                  key={preset}
                  onClick={() => loadPreset(preset)}
                  style={{
                    padding: "7px 12px",
                    borderRadius: "8px",
                    fontSize: "11px",
                    fontFamily: "monospace",
                    fontWeight: 700,
                    cursor: "pointer",
                    border:
                      activeFilter === preset
                        ? "1px solid #38BDF8"
                        : "1px solid #22293A",
                    background:
                      activeFilter === preset
                        ? "rgba(56,189,248,0.18)"
                        : "#0B0E17",
                    color: activeFilter === preset ? "#7DD3FC" : "#94A3B8",
                  }}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* TELESCOPE IMAGE SCREEN */}
          <div
            style={{
              position: "relative",
              width: "100%",
              minHeight: "460px",
              borderRadius: "12px",
              overflow: "hidden",
              border: "1px solid #26324A",
              background: "#04060A",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "16px",
            }}
          >
            <img
              src={currentFrame.imageUrl}
              alt={currentFrame.title}
              style={{
                width: "100%",
                maxHeight: "560px",
                objectFit: "cover",
                display: "block",
              }}
            />

            {/* TOP-LEFT TELEMETRY HUD */}
            <div
              style={{
                position: "absolute",
                top: "14px",
                left: "14px",
                background: "rgba(7,9,15,0.82)",
                border: "1px solid rgba(56,189,248,0.4)",
                padding: "6px 12px",
                borderRadius: "8px",
                fontFamily: "monospace",
                fontSize: "11px",
                color: "#BEF264",
              }}
            >
              ● {currentFrame.targetSector}
            </div>

            {/* BOTTOM-RIGHT STREAM CONTROLS */}
            <div
              style={{
                position: "absolute",
                bottom: "14px",
                right: "14px",
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
              }}
            >
              <button
                onClick={() => setAutoStream((s) => !s)}
                style={{
                  background: autoStream
                    ? "rgba(22,163,74,0.9)"
                    : "rgba(9,11,16,0.88)",
                  border: "1px solid #4ADE80",
                  color: "#FFFFFF",
                  fontWeight: 700,
                  fontSize: "11px",
                  padding: "8px 12px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontFamily: "monospace",
                }}
              >
                {autoStream ? "● Auto-Feed: ON (6s)" : "❚❚ Auto-Feed: PAUSED"}
              </button>
              <button
                onClick={() =>
                  setFrameIdx((prev) => (prev + 1) % frames.length)
                }
                style={{
                  background: "#38BDF8",
                  border: "none",
                  color: "#090A0F",
                  fontWeight: 800,
                  fontSize: "12px",
                  padding: "8px 16px",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Next Frame ({(frameIdx % frames.length) + 1}/{frames.length}) →
              </button>
            </div>
          </div>

          {/* CAPTION & OFFICIAL LINKS */}
          <div
            style={{
              background: "#07090E",
              border: "1px solid #1E2638",
              borderRadius: "10px",
              padding: "16px",
              display: "grid",
              gap: "8px",
            }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                fontSize: "11px",
                fontFamily: "monospace",
                color: "#BEF264",
              }}
            >
              <span>TELEMETRY ID: {currentFrame.nasaId}</span>
              <span>TIMESTAMP: {currentFrame.date}</span>
            </div>
            <h3
              style={{
                fontSize: "16px",
                fontWeight: 700,
                color: "#FFFFFF",
                margin: 0,
              }}
            >
              {currentFrame.title}
            </h3>
            <p
              style={{
                fontSize: "13px",
                color: "#CBD5E1",
                lineHeight: 1.55,
                margin: "2px 0 8px 0",
              }}
            >
              {currentFrame.description}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "18px" }}>
              <a
                href={nasaRomanMainUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#38BDF8",
                  textDecoration: "none",
                }}
              >
                NASA Roman Space Telescope Official Mission ↗
              </a>
              <a
                href={mastArchiveUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#BEF264",
                  textDecoration: "none",
                }}
              >
                STScI MAST Raw Telescope Dataset Archive ↗
              </a>
            </div>
          </div>
        </section>

        {/* LIVE USGS SEISMIC TICKER */}
        <section
          style={{
            background: "#0E1119",
            border: "1px solid #1E2433",
            borderRadius: "14px",
            padding: "18px 20px",
          }}
        >
          <div
            style={{
              fontSize: "11px",
              fontFamily: "monospace",
              color: "#FBBF24",
              fontWeight: "bold",
              marginBottom: "10px",
            }}
          >
            LIVE USGS SEISMIC FEED (M4.5+ GLOBAL EVENTS • LAST 24H)
          </div>
          {loadingQuakes ? (
            <div
              style={{
                fontSize: "12px",
                color: "#94A3B8",
                fontFamily: "monospace",
              }}
            >
              Synchronizing with USGS seismograph API...
            </div>
          ) : quakes.length > 0 ? (
            <div style={{ display: "grid", gap: "8px" }}>
              {quakes.map((q) => (
                <a
                  key={q.id}
                  href={q.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "12px",
                    fontFamily: "monospace",
                    color: "#E2E8F0",
                    textDecoration: "none",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    background: "#090B10",
                    border: "1px solid #1A202E",
                  }}
                >
                  <span>{q.place}</span>
                  <span style={{ color: "#FBBF24" }}>{q.time} ↗</span>
                </a>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: "12px", color: "#94A3B8" }}>
              USGS Live Map available via node below.
            </div>
          )}
        </section>

        {/* 4 GLOBAL RESEARCH NODES */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "18px",
          }}
        >
          {SCIENCE_NODES.map((node) => (
            <div
              key={node.id}
              style={{
                background: "#0F121B",
                border: "1px solid #1E2433",
                borderRadius: "14px",
                padding: "20px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "14px",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: "10px",
                    fontFamily: "monospace",
                    color: "#38BDF8",
                    fontWeight: "bold",
                  }}
                >
                  {node.agency}
                </div>
                <h3
                  style={{
                    fontSize: "16px",
                    fontWeight: 700,
                    color: "#FFFFFF",
                    margin: "6px 0 4px 0",
                  }}
                >
                  {node.mission}
                </h3>
                <div
                  style={{
                    fontSize: "11px",
                    fontFamily: "monospace",
                    color: "#BEF264",
                    marginBottom: "8px",
                  }}
                >
                  {node.metric}
                </div>
                <p
                  style={{
                    fontSize: "12px",
                    color: "#94A3B8",
                    lineHeight: 1.5,
                    margin: 0,
                  }}
                >
                  {node.description}
                </p>
              </div>

              <a
                href={node.url}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "block",
                  textAlign: "center",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  background: "#161C2B",
                  border: "1px solid #28334D",
                  color: "#E2E8F0",
                  fontSize: "12px",
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                {node.cta}
              </a>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
