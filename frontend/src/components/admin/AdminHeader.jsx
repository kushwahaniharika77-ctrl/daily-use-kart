
import { useState } from "react";
import {
  Bell,
  Menu,
  Search,
  UserCircle,
} from "lucide-react";

const AdminHeader = ({
  pageTitle = "Overview",
  adminName = "Administrator",
  onMenuClick,
  onSearch,
}) => {
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearchChange = (value) => {
    setSearchTerm(value);

    if (onSearch) {
      onSearch(value);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 shadow-sm sm:px-6 lg:px-8">
      {/* Left Section */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu size={24} />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold text-slate-800 sm:text-xl">
            {pageTitle}
          </h1>

          <p className="hidden text-xs text-slate-400 sm:block">
            Welcome to DailyUseKart Admin Panel
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Search */}
        <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 sm:flex">
          <Search size={18} className="text-slate-400" />

          <input
            type="search"
            value={searchTerm}
            onChange={(event) =>
              handleSearchChange(event.target.value)
            }
            placeholder="Search..."
            className="w-28 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 md:w-40"
            aria-label="Search dashboard"
          />
        </div>

        {/* Notifications - UI placeholder */}
        <div
          className="relative rounded-xl p-2.5 text-slate-500"
          title="Notifications"
        >
          <Bell size={21} />

          <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-red-500" />
        </div>

        {/* Admin Profile */}
        <div className="flex items-center gap-2 border-l border-slate-200 pl-3 sm:gap-3 sm:pl-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e5f2ec] text-[#164b3b]">
            <UserCircle size={25} />
          </div>

          <div className="hidden sm:block">
            <p className="max-w-32 truncate text-sm font-semibold text-slate-700">
              {adminName}
            </p>

            <p className="text-xs text-slate-400">
              Super Admin
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
