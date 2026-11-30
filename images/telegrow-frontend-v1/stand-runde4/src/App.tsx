import { useEffect } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { config } from "@/config";
import { AgeGate } from "@/shared/AgeGate";
import { DemoBanner } from "@/shared/DemoBanner";
import { MotionSystem } from "@/shared/motion";
import { CommandPalette } from "@/shared/CommandPalette";
import { NavigationTransitions } from "@/shared/NavigationTransitions";
import { PublicLayout } from "@/worlds/public/Layout";
import { HomePage } from "@/worlds/public/HomePage";
import { StrainDataPage } from "@/worlds/public/StrainDataPage";
import { StrainExplorerPage } from "@/worlds/public/StrainExplorer";
import { ConcentratesPage } from "@/worlds/public/DirectoryPages";
import { ClubsMapPage } from "@/worlds/public/ClubsMapPage";
import { EventsTimelinePage } from "@/worlds/public/EventsTimelinePage";
import { ForumPage, NewsPage, WissenPage } from "@/worlds/public/ContentPages";
import {
  DownloadPage,
  ImprintPage,
  LoginPage,
  NotFoundPage,
  PrivacyPage,
  ShopPage,
  SupportPage,
} from "@/worlds/public/ServicePages";
import { TentsPage } from "@/worlds/app/AppPages";
import { SettingsPage } from "@/worlds/app/SettingsPage";
import { GrowerLayout } from "@/worlds/app/FieldLayout";
import { CockpitPage } from "@/worlds/app/CockpitPage";
import { DiaryPage } from "@/worlds/app/DiaryPage";
import {
  AdminDiagnosticsPage,
  AdminErrorReportsPage,
  AdminGuard,
  AdminNotFound,
  AdminOrdersPage,
  AdminOverviewPage,
  AdminUsersPage,
} from "@/worlds/admin/AdminWorld";
import {
  KitchenPage as KitchenArchive,
  RecipeDetailPage,
} from "@/worlds/kitchen/KitchenWorld";
import { KitchenLabLayout, KitchenLabPage } from "@/worlds/kitchen/KitchenLab";

function getPageTitle(pathname: string): string {
  if (pathname === "/") return "TeleGrow · Anbauwerkzeug und Sortenwissen";
  if (pathname.startsWith("/strains")) return "Sorten-Datenbank · TeleGrow";
  if (pathname.startsWith("/concentrates")) return "Konzentrate · TeleGrow";
  if (pathname.startsWith("/clubs")) return "Clubs & Anbauvereine · TeleGrow";
  if (pathname.startsWith("/events")) return "Veranstaltungen · TeleGrow";
  if (pathname.startsWith("/news")) return "News · TeleGrow";
  if (pathname.startsWith("/wissen")) return "Wissen · TeleGrow";
  if (pathname.startsWith("/forum")) return "Forum · TeleGrow";
  if (pathname.startsWith("/shop")) return "Shop-Anfragen · TeleGrow";
  if (pathname.startsWith("/download")) return "Apps · TeleGrow";
  if (pathname.startsWith("/support")) return "Support · TeleGrow";
  if (pathname.startsWith("/login")) return "Anmelden · TeleGrow";
  if (pathname.startsWith("/impressum")) return "Impressum · TeleGrow";
  if (pathname.startsWith("/datenschutz")) return "Datenschutz · TeleGrow";
  if (pathname.startsWith("/app/zelte")) return "Zelte · TeleGrow App";
  if (pathname.startsWith("/app/klima")) return "Klima · TeleGrow App";
  if (pathname.startsWith("/app/tagebuch"))
    return "Grow-Tagebuch · TeleGrow App";
  if (pathname.startsWith("/app/mehr"))
    return "Konto & Einstellungen · TeleGrow App";
  if (pathname.startsWith("/app")) return "Hub · TeleGrow App";
  if (pathname.startsWith("/admin/bestellungen"))
    return "Bestellungen · TeleGrow Admin";
  if (pathname.startsWith("/admin/diagnose"))
    return "Diagnose · TeleGrow Admin";
  if (pathname.startsWith("/admin/fehlerberichte"))
    return "Fehlerberichte · TeleGrow Admin";
  if (pathname.startsWith("/admin/nutzer")) return "Nutzer · TeleGrow Admin";
  if (pathname.startsWith("/admin")) return "Übersicht · TeleGrow Admin";
  if (pathname.startsWith("/kitchen/rezepte/"))
    return "Rezept · TeleGrow Kitchen";
  if (pathname.startsWith("/kitchen")) return "Kitchen · TeleGrow";
  return "TeleGrow";
}

function RouteEffects() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    document.title = getPageTitle(location.pathname);
    if (!location.hash) return;
    const id = decodeURIComponent(location.hash.slice(1));
    const scroll = () => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: "instant", block: "start" });
        return true;
      }
      return false;
    };
    if (scroll()) return;
    const observer = new MutationObserver(() => {
      if (scroll()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const timeout = window.setTimeout(() => observer.disconnect(), 5000);
    return () => {
      observer.disconnect();
      window.clearTimeout(timeout);
    };
  }, [location.pathname, location.hash]);

  return null;
}

export default function App() {
  return (
    <AgeGate>
      <BrowserRouter basename={config.routerBasename}>
        <RouteEffects />
        <NavigationTransitions />
        <DemoBanner />
        <CommandPalette />
        <MotionSystem>
          <Routes>
            <Route path="/" element={<PublicLayout />}>
              <Route index element={<HomePage />} />
              <Route path="strains" element={<StrainExplorerPage />} />
              <Route path="strains/:id" element={<StrainDataPage />} />
              <Route path="concentrates" element={<ConcentratesPage />} />
              <Route path="clubs" element={<ClubsMapPage />} />
              <Route path="events" element={<EventsTimelinePage />} />
              <Route path="news" element={<NewsPage />} />
              <Route path="wissen" element={<WissenPage />} />
              <Route path="forum" element={<ForumPage />} />
              <Route path="shop" element={<ShopPage />} />
              <Route path="download" element={<DownloadPage />} />
              <Route path="support" element={<SupportPage />} />
              <Route path="login" element={<LoginPage />} />
              <Route
                path="anmelden"
                element={<Navigate to="/login" replace />}
              />
              <Route path="impressum" element={<ImprintPage />} />
              <Route path="datenschutz" element={<PrivacyPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            <Route path="/app" element={<GrowerLayout />}>
              <Route index element={<CockpitPage />} />
              <Route path="zelte" element={<TentsPage />} />
              <Route path="klima" element={<CockpitPage climateOnly />} />
              <Route path="tagebuch" element={<DiaryPage />} />
              <Route path="mehr" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/app" replace />} />
            </Route>

            <Route path="/admin" element={<AdminGuard />}>
              <Route index element={<AdminOverviewPage />} />
              <Route path="bestellungen" element={<AdminOrdersPage />} />
              <Route path="diagnose" element={<AdminDiagnosticsPage />} />
              <Route
                path="fehlerberichte"
                element={<AdminErrorReportsPage />}
              />
              <Route path="nutzer" element={<AdminUsersPage />} />
              <Route path="*" element={<AdminNotFound />} />
            </Route>

            <Route path="/kitchen" element={<KitchenLabLayout />}>
              <Route index element={<KitchenLabPage />} />
              <Route path="archiv" element={<KitchenArchive />} />
              <Route path="rezepte/:id" element={<RecipeDetailPage />} />
              <Route path="*" element={<Navigate to="/kitchen" replace />} />
            </Route>
          </Routes>
        </MotionSystem>
      </BrowserRouter>
    </AgeGate>
  );
}
