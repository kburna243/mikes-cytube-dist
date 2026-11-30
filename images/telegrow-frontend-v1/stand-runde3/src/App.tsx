import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { config } from "@/config";
import { AgeGate } from "@/shared/AgeGate";
import { DemoBanner } from "@/shared/DemoBanner";
import { MotionSystem } from "@/shared/motion";
import { PublicLayout } from "@/worlds/public/Layout";
import { HomePage } from "@/worlds/public/HomePage";
import { StrainDetailPage, StrainsPage } from "@/worlds/public/StrainsPages";
import { ClubsPage, ConcentratesPage, EventsPage } from "@/worlds/public/DirectoryPages";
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
import { AppGuard } from "@/worlds/app/AppLayout";
import { HubPage, LogbookPage, MorePage, TentsPage } from "@/worlds/app/AppPages";
import { ClimatePage } from "@/worlds/app/ClimatePage";
import {
  AdminDiagnosticsPage,
  AdminErrorReportsPage,
  AdminGuard,
  AdminNotFound,
  AdminOrdersPage,
  AdminOverviewPage,
  AdminUsersPage,
} from "@/worlds/admin/AdminWorld";
import { KitchenLayout, KitchenPage, RecipeDetailPage } from "@/worlds/kitchen/KitchenWorld";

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
  if (pathname.startsWith("/app/tagebuch")) return "Grow-Tagebuch · TeleGrow App";
  if (pathname.startsWith("/app/mehr")) return "Konto & Einstellungen · TeleGrow App";
  if (pathname.startsWith("/app")) return "Hub · TeleGrow App";
  if (pathname.startsWith("/admin/bestellungen")) return "Bestellungen · TeleGrow Admin";
  if (pathname.startsWith("/admin/diagnose")) return "Diagnose · TeleGrow Admin";
  if (pathname.startsWith("/admin/fehlerberichte")) return "Fehlerberichte · TeleGrow Admin";
  if (pathname.startsWith("/admin/nutzer")) return "Nutzer · TeleGrow Admin";
  if (pathname.startsWith("/admin")) return "Übersicht · TeleGrow Admin";
  if (pathname.startsWith("/kitchen/rezepte/")) return "Rezept · TeleGrow Kitchen";
  if (pathname.startsWith("/kitchen")) return "Kitchen · TeleGrow";
  return "TeleGrow";
}

function RouteEffects() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    document.title = getPageTitle(location.pathname);
  }, [location.pathname]);

  return null;
}

export default function App() {
  return (
    <AgeGate>
      <BrowserRouter basename={config.routerBasename}>
        <RouteEffects />
        <DemoBanner />
        <MotionSystem>
        <Routes>
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="strains" element={<StrainsPage />} />
            <Route path="strains/:id" element={<StrainDetailPage />} />
            <Route path="concentrates" element={<ConcentratesPage />} />
            <Route path="clubs" element={<ClubsPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="news" element={<NewsPage />} />
            <Route path="wissen" element={<WissenPage />} />
            <Route path="forum" element={<ForumPage />} />
            <Route path="shop" element={<ShopPage />} />
            <Route path="download" element={<DownloadPage />} />
            <Route path="support" element={<SupportPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="anmelden" element={<Navigate to="/login" replace />} />
            <Route path="impressum" element={<ImprintPage />} />
            <Route path="datenschutz" element={<PrivacyPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route path="/app" element={<AppGuard />}>
            <Route index element={<HubPage />} />
            <Route path="zelte" element={<TentsPage />} />
            <Route path="klima" element={<ClimatePage />} />
            <Route path="tagebuch" element={<LogbookPage />} />
            <Route path="mehr" element={<MorePage />} />
            <Route path="*" element={<Navigate to="/app" replace />} />
          </Route>

          <Route path="/admin" element={<AdminGuard />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="bestellungen" element={<AdminOrdersPage />} />
            <Route path="diagnose" element={<AdminDiagnosticsPage />} />
            <Route path="fehlerberichte" element={<AdminErrorReportsPage />} />
            <Route path="nutzer" element={<AdminUsersPage />} />
            <Route path="*" element={<AdminNotFound />} />
          </Route>

          <Route path="/kitchen" element={<KitchenLayout />}>
            <Route index element={<KitchenPage />} />
            <Route path="rezepte/:id" element={<RecipeDetailPage />} />
            <Route path="*" element={<Navigate to="/kitchen" replace />} />
          </Route>
        </Routes>
        </MotionSystem>
      </BrowserRouter>
    </AgeGate>
  );
}
