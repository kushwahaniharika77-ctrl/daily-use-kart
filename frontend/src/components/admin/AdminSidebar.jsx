
import {
  ADMIN_MENU,
  ADMIN_LOGOUT_ITEM,
} from "../../constants/adminMenu";

import { ShieldCheck, X } from "lucide-react";

const AdminSidebar = ({
  activePage = "overview",
  onNavigate,
  onLogout,
  isOpen = false,
  onClose,
}) => {
  const handleNavigation = (page) => {
    if (onNavigate) {
      onNavigate(page);
    }

    if (onClose) {
      onClose();
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-65 flex-col
          bg-[#164b3b] text-white
          shadow-xl
          transition-transform duration-300
          lg:sticky lg:top-0 lg:h-screen lg:translate-x-0
          ${
            isOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }
        `}
      >
        {/* Logo Section */}
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#164b3b]">
              <ShieldCheck size={27} />
            </div>

            <div>
              <h2 className="text-lg font-bold tracking-wide">
                DailyUseKart
              </h2>
              <p className="text-xs text-green-200">
                Admin Panel
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-green-100 hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-5">
          <p className="mb-4 px-3 text-[11px] font-semibold uppercase tracking-[2px] text-green-300">
            Main Menu
          </p>

          <nav className="space-y-1.5">
            {ADMIN_MENU.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigation(item.id)}
                  className={`
                    flex w-full items-center gap-3
                    rounded-xl px-4 py-3
                    text-left text-sm font-medium
                    transition-all duration-200
                    ${
                      isActive
                        ? "bg-white text-[#164b3b] shadow-md"
                        : "text-green-100 hover:bg-white/10 hover:text-white"
                    }
                  `}
                >
                  <Icon size={19} />

                  <span>{item.label}</span>

                  {isActive && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-[#164b3b]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-white/10 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/10 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-200 font-bold text-[#164b3b]">
              A
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                Administrator
              </p>
              <p className="text-xs text-green-200">
                System Admin
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-200 transition hover:bg-red-500/15 hover:text-red-100"
          >
            <ADMIN_LOGOUT_ITEM.icon size={19} />
            <span>{ADMIN_LOGOUT_ITEM.label}</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
