import { useState, useRef, useCallback, useEffect } from "react";
import { geoPath, geoNaturalEarth1 } from "d3-geo";
import { feature } from "topojson-client";
import world110 from "world-atlas/land-110m.json";

const LOCATIONS = [
  { id: 1, city: "New York", country: "United States", continent: "North America", lat: 40.71, lng: -74.01 },
  { id: 2, city: "Atlanta", country: "United States", continent: "North America", lat: 33.75, lng: -84.39 },
  { id: 3, city: "Miami", country: "United States", continent: "North America", lat: 25.76, lng: -80.19 },
  { id: 4, city: "Chicago", country: "United States", continent: "North America", lat: 41.88, lng: -87.63 },
  { id: 5, city: "Dallas", country: "United States", continent: "North America", lat: 32.78, lng: -96.80 },
  { id: 6, city: "Los Angeles", country: "United States", continent: "North America", lat: 34.05, lng: -118.24 },
  { id: 7, city: "Silicon Valley", country: "United States", continent: "North America", lat: 37.39, lng: -122.08 },
  { id: 8, city: "Seattle", country: "United States", continent: "North America", lat: 47.61, lng: -122.33 },
  { id: 9, city: "Honolulu", country: "United States", continent: "North America", lat: 21.31, lng: -157.86 },
  { id: 10, city: "Toronto", country: "Canada", continent: "North America", lat: 43.65, lng: -79.38 },
  { id: 11, city: "Mexico City", country: "Mexico", continent: "North America", lat: 19.43, lng: -99.13 },
  { id: 12, city: "São Paulo", country: "Brazil", continent: "South America", lat: -23.55, lng: -46.63 },
  { id: 13, city: "Santiago", country: "Chile", continent: "South America", lat: -33.45, lng: -70.67 },
  { id: 14, city: "London", country: "United Kingdom", continent: "Europe", lat: 51.51, lng: -0.13 },
  { id: 15, city: "Amsterdam", country: "Netherlands", continent: "Europe", lat: 52.37, lng: 4.90 },
  { id: 16, city: "Frankfurt", country: "Germany", continent: "Europe", lat: 50.11, lng: 8.68 },
  { id: 17, city: "Paris", country: "France", continent: "Europe", lat: 48.86, lng: 2.35 },
  { id: 18, city: "Madrid", country: "Spain", continent: "Europe", lat: 40.42, lng: -3.70 },
  { id: 19, city: "Stockholm", country: "Sweden", continent: "Europe", lat: 59.33, lng: 18.07 },
  { id: 20, city: "Warsaw", country: "Poland", continent: "Europe", lat: 52.23, lng: 21.01 },
  { id: 21, city: "Tokyo", country: "Japan", continent: "Asia", lat: 35.68, lng: 139.69 },
  { id: 22, city: "Osaka", country: "Japan", continent: "Asia", lat: 34.69, lng: 135.50 },
  { id: 23, city: "Seoul", country: "South Korea", continent: "Asia", lat: 37.57, lng: 126.98 },
  { id: 24, city: "Singapore", country: "Singapore", continent: "Asia", lat: 1.35, lng: 103.82 },
  { id: 25, city: "Mumbai", country: "India", continent: "Asia", lat: 19.08, lng: 72.88 },
  { id: 26, city: "Bangalore", country: "India", continent: "Asia", lat: 12.97, lng: 77.59 },
  { id: 27, city: "Sydney", country: "Australia", continent: "Oceania", lat: -33.87, lng: 151.21 },
  { id: 28, city: "Melbourne", country: "Australia", continent: "Oceania", lat: -37.81, lng: 144.96 },
  { id: 29, city: "Tel Aviv", country: "Israel", continent: "Middle East", lat: 32.09, lng: 34.77 },
  { id: 30, city: "Johannesburg", country: "South Africa", continent: "Africa", lat: -26.20, lng: 28.04 },
];

const CONTINENTS = ["All", "North America", "South America", "Europe", "Asia", "Oceania", "Middle East", "Africa"];

const CONTINENT_COLORS = {
  "North America": "#0D7C66",
  "South America": "#E88D3F",
  "Europe": "#2E75B6",
  "Asia": "#D94F6B",
  "Oceania": "#8B5CF6",
  "Middle East": "#D4A843",
  "Africa": "#E55D3A",
};

function mercatorX(lng, w) {
  return ((lng + 180) / 360) * w;
}
function mercatorY(lat, h) {
  const latRad = (lat * Math.PI) / 180;
  const mercN = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
  return h / 2 - (mercN * h) / (2 * Math.PI);
}

// NOTE: fallback simplified world landmass paths used if TopoJSON render fails.
const WORLD_PATH = `M115,95L120,92L128,90L135,93L140,98L145,95L148,90L155,88L160,92L158,98L152,102L145,105L138,108L130,107L122,102L115,98Z
M170,80L178,76L185,78L192,82L198,86L205,84L210,80L218,78L225,82L230,88L228,95L222,100L215,103L208,100L200,96L192,92L185,90L178,86Z
M60,85L68,80L75,78L82,82L88,88L92,95L88,102L80,108L72,112L65,110L58,105L55,98L58,92Z
M240,75L248,72L256,70L264,74L270,80L275,88L272,95L265,100L258,98L250,94L244,88L240,82Z
M290,90L298,86L305,88L312,92L318,98L315,105L308,108L300,106L294,100L290,95Z
M340,78L348,75L356,78L362,84L365,92L360,98L352,100L345,96L340,88Z
M380,65L388,60L396,62L404,68L410,76L408,85L400,90L392,88L386,80L380,72Z
M155,130L162,126L170,128L178,134L182,142L178,150L170,154L162,152L155,146L152,138Z
M200,145L208,140L215,142L220,148L218,156L210,160L202,158L198,152Z
M350,108L358,104L366,108L372,116L370,124L364,128L356,126L350,118Z
M395,130L402,126L410,128L416,135L412,142L405,145L398,140Z
M435,88L443,82L452,85L458,92L456,100L448,105L440,102L435,95Z
M465,100L473,95L480,98L486,106L483,114L476,118L468,115L465,108Z`;

export default function JavelinaDNSMap() {
  const [filter, setFilter] = useState("All");
  const [hovered, setHovered] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const svgRef = useRef(null);

  const W = 800;
  const H = 450;

  const filtered = filter === "All" ? LOCATIONS : LOCATIONS.filter((l) => l.continent === filter);
  const counts = {};
  LOCATIONS.forEach((l) => {
    counts[l.continent] = (counts[l.continent] || 0) + 1;
  });

  const handleWheel = useCallback(
    (e) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.15 : 0.15;
      setZoom((z) => Math.max(1, Math.min(6, z + delta)));
    },
    []
  );

  useEffect(() => {
    const el = svgRef.current;
    if (el) {
      el.addEventListener("wheel", handleWheel, { passive: false });
      return () => el.removeEventListener("wheel", handleWheel);
    }
  }, [handleWheel]);

  const onMouseDown = (e) => {
    if (zoom <= 1) return;
    setDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };
  const onMouseMove = (e) => {
    if (!dragging) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };
  const onMouseUp = () => setDragging(false);

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif", background: "#0B1929", minHeight: "100vh", color: "#E8ECF1", padding: 0, margin: 0 }}>
      {/* Fonts are loaded in index.html for stability across browsers */}

      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #0B1929 0%, #132B47 100%)", borderBottom: "1px solid rgba(13,124,102,0.3)", padding: "28px 32px 20px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 6 }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#0D7C66", boxShadow: "0 0 12px rgba(13,124,102,0.6)" }} />
          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: "#0D7C66", fontWeight: 700 }}>JAVELINA DNS</span>
          <span style={{ fontSize: 11, color: "#4A6A8A", letterSpacing: 1 }}>by Irongrove LLC</span>
        </div>
        <h1 style={{ margin: 0, fontSize: 30, fontWeight: 700, letterSpacing: -0.5, color: "#F0F4F8" }}>
          Global Server Network
        </h1>
        <p style={{ margin: "6px 0 0", fontSize: 14, color: "#6B8AAD", fontWeight: 400 }}>
          30 Points of Presence &bull; 6 Continents &bull; 19 Countries &bull; Anycast-Enabled
        </p>
      </div>

      {/* Filter Bar */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: "16px 32px", background: "rgba(11,25,41,0.95)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        {CONTINENTS.map((c) => {
          const active = filter === c;
          const color = c === "All" ? "#0D7C66" : CONTINENT_COLORS[c];
          return (
            <button
              key={c}
              onClick={() => setFilter(c)}
              style={{
                padding: "6px 16px",
                borderRadius: 20,
                border: active ? `2px solid ${color}` : "2px solid rgba(255,255,255,0.08)",
                background: active ? `${color}22` : "transparent",
                color: active ? color : "#6B8AAD",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.2s",
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              {c} {c !== "All" && <span style={{ opacity: 0.6 }}>({counts[c] || 0})</span>}
            </button>
          );
        })}
        <div style={{ marginLeft: "auto", display: "flex", gap: 6, alignItems: "center" }}>
          <button onClick={() => setZoom((z) => Math.min(6, z + 0.5))} style={{ ...zoomBtnStyle }}>+</button>
          <span style={{ fontSize: 11, color: "#4A6A8A", fontFamily: "'Space Mono', monospace", minWidth: 40, textAlign: "center" }}>{zoom.toFixed(1)}x</span>
          <button onClick={() => setZoom((z) => Math.max(1, z - 0.5))} style={{ ...zoomBtnStyle }}>−</button>
          <button onClick={resetView} style={{ ...zoomBtnStyle, width: "auto", padding: "4px 10px", fontSize: 10 }}>Reset</button>
        </div>
      </div>

      {/* Map */}
      <div
        ref={svgRef}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        style={{
          overflow: "hidden",
          cursor: zoom > 1 ? (dragging ? "grabbing" : "grab") : "default",
          position: "relative",
          background: "radial-gradient(ellipse at 50% 40%, #132B47 0%, #0B1929 70%)",
        }}
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{
            width: "100%",
            height: "auto",
            maxHeight: "60vh",
            display: "block",
            transform: `scale(${zoom}) translate(${pan.x / zoom}px, ${pan.y / zoom}px)`,
            transformOrigin: "center center",
            transition: dragging ? "none" : "transform 0.3s ease",
          }}
        >
          {/* Grid lines */}
          {[-60, -30, 0, 30, 60].map((lat) => (
            <line key={`lat${lat}`} x1={0} y1={mercatorY(lat, H)} x2={W} y2={mercatorY(lat, H)} stroke="rgba(255,255,255,0.03)" strokeWidth={0.5} />
          ))}
          {[-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150].map((lng) => (
            <line key={`lng${lng}`} x1={mercatorX(lng, W)} y1={0} x2={mercatorX(lng, W)} y2={H} stroke="rgba(255,255,255,0.03)" strokeWidth={0.5} />
          ))}

          {/* High-fidelity world landmass rendered from TopoJSON (Natural Earth projection) */}
          {(() => {
            try {
              const land = feature(world110, world110.objects.land);
              const projection = geoNaturalEarth1().fitSize([W, H], land);
              const pathGen = geoPath().projection(projection);
              return <path d={pathGen(land)} fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.06)" strokeWidth={0.4} />;
            } catch (err) {
              return <path d={WORLD_PATH} fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.04)" strokeWidth={0.4} />;
            }
          })()}

          {/* Location pins */}
          {filtered.map((loc) => {
            // NOTE: project geographic coordinates to SVG space using Natural Earth.
            let x = mercatorX(loc.lng, W);
            let y = mercatorY(loc.lat, H);
            try {
              const land = feature(world110, world110.objects.land);
              const projection = geoNaturalEarth1().fitSize([W, H], land);
              const p = projection([loc.lng, loc.lat]);
              if (p && p.length === 2) {
                x = p[0];
                y = p[1];
              }
            } catch (err) {
              // NOTE: fallback to local mercator projection helpers when needed.
            }
            const color = CONTINENT_COLORS[loc.continent];
            const isHovered = hovered === loc.id;
            return (
              <g
                key={loc.id}
                onMouseEnter={() => setHovered(loc.id)}
                onMouseLeave={() => setHovered(null)}
                style={{ cursor: "pointer" }}
              >
                {/* Pulse ring */}
                <circle cx={x} cy={y} r={isHovered ? 14 : 8} fill="none" stroke={color} strokeWidth={0.6} opacity={0.3}>
                  <animate attributeName="r" from={isHovered ? 8 : 5} to={isHovered ? 20 : 12} dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" from="0.4" to="0" dur="2s" repeatCount="indefinite" />
                </circle>
                {/* Glow */}
                <circle cx={x} cy={y} r={isHovered ? 10 : 5} fill={color} opacity={0.15} />
                {/* Dot */}
                <circle cx={x} cy={y} r={isHovered ? 5 : 3} fill={color} stroke="#0B1929" strokeWidth={1} style={{ transition: "r 0.2s" }} />

                {/* Tooltip */}
                {isHovered && (
                  <g>
                    <rect x={x + 8} y={y - 32} width={Math.max(loc.city.length, loc.country.length) * 6.5 + 30} height={40} rx={6} fill="#132B47" stroke={color} strokeWidth={0.8} opacity={0.95} />
                    <text x={x + 16} y={y - 16} fill="#F0F4F8" fontSize={10} fontWeight={600} fontFamily="DM Sans, sans-serif">{loc.city}</text>
                    <text x={x + 16} y={y - 4} fill="#6B8AAD" fontSize={8.5} fontFamily="DM Sans, sans-serif">{loc.country} · {loc.continent}</text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Stats bar */}
      <div style={{ display: "flex", justifyContent: "center", gap: 40, padding: "20px 32px", background: "rgba(11,25,41,0.98)", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        {[
          { label: "PoPs Online", value: "30" },
          { label: "Continents", value: "6" },
          { label: "Countries", value: "19" },
          { label: "Avg Latency", value: "<30ms" },
        ].map((s) => (
          <div key={s.label} style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 22, fontWeight: 700, color: "#0D7C66" }}>{s.value}</div>
            <div style={{ fontSize: 10, color: "#4A6A8A", textTransform: "uppercase", letterSpacing: 1.5, marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Location Grid */}
      <div style={{ padding: "24px 32px 40px" }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, color: "#8BA4C0", marginBottom: 16, letterSpacing: 0.5 }}>
          {filter === "All" ? "All 30 Server Locations" : `${filter} — ${filtered.length} Node${filtered.length !== 1 ? "s" : ""}`}
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>
          {filtered.map((loc) => {
            const color = CONTINENT_COLORS[loc.continent];
            return (
              <div
                key={loc.id}
                onMouseEnter={() => setHovered(loc.id)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  background: hovered === loc.id ? `${color}15` : "rgba(255,255,255,0.02)",
                  border: `1px solid ${hovered === loc.id ? `${color}44` : "rgba(255,255,255,0.05)"}`,
                  borderRadius: 8,
                  padding: "12px 16px",
                  transition: "all 0.2s",
                  cursor: "default",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 7, height: 7, borderRadius: "50%", background: color, flexShrink: 0, boxShadow: `0 0 6px ${color}66` }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#E0E8F0" }}>{loc.city}</span>
                </div>
                <div style={{ fontSize: 11, color: "#5A7A9A", marginTop: 3, paddingLeft: 15 }}>{loc.country}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div style={{ textAlign: "center", padding: "20px 32px 28px", borderTop: "1px solid rgba(255,255,255,0.04)", color: "#3A5570", fontSize: 11 }}>
        © 2025 Irongrove LLC &bull; Javelina DNS Premium Infrastructure &bull; Anycast-Enabled Global Network
      </div>
    </div>
  );
}

const zoomBtnStyle = {
  width: 28,
  height: 28,
  borderRadius: 6,
  border: "1px solid rgba(255,255,255,0.1)",
  background: "rgba(255,255,255,0.04)",
  color: "#8BA4C0",
  fontSize: 14,
  fontWeight: 700,
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontFamily: "'DM Sans', sans-serif",
};
