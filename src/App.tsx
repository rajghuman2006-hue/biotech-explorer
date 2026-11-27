import { useEffect } from "react";
import { useIsMobile } from "./hooks/useIsMobile";
import { useBioStore } from "./store/useBioStore";
import DesktopWorkspace from "./components/layout/DesktopWorkspace";
import MobileWorkspace from "./components/layout/MobileWorkspace";
import type { UAKnowledgeGraph } from "./types/biotech";

export function App() {
  const isMobile = useIsMobile(768);
  const setGraph = useBioStore((s) => s.setGraph);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}knowledge-graph.json`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: UAKnowledgeGraph | null) => {
        if (data && Array.isArray(data.nodes)) {
          setGraph(data);
        }
      })
      .catch(() => {
        // Offline / fallback handled cleanly
      });
  }, [setGraph]);

  if (isMobile) {
    return <MobileWorkspace />;
  }

  return <DesktopWorkspace />;
}

export default App;
