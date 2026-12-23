import { useEffect } from "react";
import { useRouter } from "@tanstack/react-router";
import { metaConsentKey, syncMetaPixel, trackMetaPage } from "@/components/donation/meta-pixel";

export function MetaTracking() {
  const router = useRouter();
  useEffect(() => {
    const track = () => trackMetaPage(router.state.location.pathname);
    track();
    const unsubscribe = router.subscribe("onResolved", track);
    const update = (event: StorageEvent) => {
      if (event.key === metaConsentKey || event.key === null) {
        syncMetaPixel();
        track();
      }
    };
    window.addEventListener("storage", update);
    return () => {
      unsubscribe();
      window.removeEventListener("storage", update);
    };
  }, [router]);
  return null;
}
