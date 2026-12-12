import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import LiquidGlassCanvas from "../components/three/LiquidGlassCanvas";
import SidebarFormDrawer from "../components/common/SidebarFormDrawer";

export default function MainLayout() {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#f9fcfsac3]">
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <Footer />
      <SidebarFormDrawer />
    </div>
  );
}
