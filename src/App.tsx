import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Home } from "./pages/Home";
import { Labs } from "./pages/Labs";
import { NotFound } from "./pages/NotFound";
import { Privacy } from "./pages/Privacy";
import { Register } from "./pages/Register";
import { Stats } from "./pages/Stats";
import { Terms } from "./pages/Terms";

// Labs pull in Blockly (browser-only, ~1 MB), so they load on demand and are
// never server-rendered.
const FlightPath = lazy(() => import("./pages/labs/FlightPath"));
const SkySketch = lazy(() => import("./pages/labs/SkySketch"));
const SpamFilter = lazy(() => import("./pages/labs/SpamFilter"));

function LabLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="section-kicker">Loading lab…</p>
    </div>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/stats" element={<Stats />} />
        <Route path="/labs" element={<Labs />} />
        <Route path="/labs/flight-path" element={<Suspense fallback={<LabLoading />}><FlightPath /></Suspense>} />
        <Route path="/labs/sky-sketch" element={<Suspense fallback={<LabLoading />}><SkySketch /></Suspense>} />
        <Route path="/labs/spam-filter" element={<Suspense fallback={<LabLoading />}><SpamFilter /></Suspense>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
