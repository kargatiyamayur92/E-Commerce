
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import SidebarFormDrawer from "../components/common/SidebarFormDrawer";

export default function MainLayout() {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-[#f9fcfsac3]">
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        <Outlet />
      </main>

      <Footer />

      <SidebarFormDrawer />
    </div>
  );
}
