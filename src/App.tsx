import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Home } from "./pages/Home";
import { Labs } from "./pages/Labs";
import { NotFound } from "./pages/NotFound";
import { Pay } from "./pages/Pay";
import { Privacy } from "./pages/Privacy";
import { Register } from "./pages/Register";
import { Schools } from "./pages/Schools";
import { Stats } from "./pages/Stats";
import { Terms } from "./pages/Terms";
import { Weekend } from "./pages/Weekend";

// Labs pull in Blockly (browser-only, ~1 MB), so they load on demand and are
// never server-rendered.
const FlightPath = lazy(() => import("./pages/labs/FlightPath"));
const SkySketch = lazy(() => import("./pages/labs/SkySketch"));
const SpamFilter = lazy(() => import("./pages/labs/SpamFilter"));

// Browser-only too: reads projects from localStorage and the link's #hash.
const ModelStudio = lazy(() => import("./pages/labs/ModelStudio"));
const Play = lazy(() => import("./pages/Play"));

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
        <Route path="/weekend" element={<Weekend />} />
        <Route path="/schools" element={<Schools />} />
        <Route path="/pay" element={<Pay />} />
        <Route path="/register" element={<Register />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/stats" element={<Stats />} />
        <Route path="/labs" element={<Labs />} />
        <Route path="/labs/flight-path" element={<Suspense fallback={<LabLoading />}><FlightPath /></Suspense>} />
        <Route path="/labs/sky-sketch" element={<Suspense fallback={<LabLoading />}><SkySketch /></Suspense>} />
        <Route path="/labs/spam-filter" element={<Suspense fallback={<LabLoading />}><SpamFilter /></Suspense>} />
        <Route path="/labs/studio" element={<Suspense fallback={<LabLoading />}><ModelStudio /></Suspense>} />
        <Route path="/play" element={<Suspense fallback={<LabLoading />}><Play /></Suspense>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
