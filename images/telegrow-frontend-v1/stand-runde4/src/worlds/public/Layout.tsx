import { Outlet } from "react-router-dom";
import { SiteHeader } from "@/shared/SiteHeader";
import { Footer } from "@/shared/Footer";
export function PublicLayout() {
  return (
    <div className="public-shell">
      <SiteHeader />
      <main id="main-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
