
import { ArrowLeft } from "lucide-react";

const SellerHeader = ({ onBack }) => {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl hover:bg-slate-100 transition"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">
              Seller Dashboard
            </h1>

            <p className="text-xs text-slate-400">
              DailyUseKart Seller Panel
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-sm font-medium text-emerald-700">
          <span className="w-2 h-2 bg-emerald-500 rounded-full" />
          Shop Active
        </div>
      </div>
    </header>
  );
};

export default SellerHeader;
