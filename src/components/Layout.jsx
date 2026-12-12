
import { Outlet } from "react-router-dom";

import SideBar from "./Sidebar.jsx";
import Header from "./Header";

function Layout() {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">

      {/* SIDEBAR FIJO */}
      <SideBar />

      {/* CONTENEDOR PRINCIPAL */}
      <div className="flex min-w-0 min-h-0 flex-1 flex-col overflow-hidden">

        {/* HEADER */}
        <div className="shrink-0">
          <Header />
        </div>

        {/* CONTENIDO CON SCROLL INDEPENDIENTE */}
        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-6 lg:p-8">

          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>

        </main>

      </div>

    </div>
  );
}

export default Layout;
