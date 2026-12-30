
import { FiSearch, FiSliders } from 'react-icons/fi';

const SearchBar = () => {
  return (
    <div className="px-4 sm:px-8 my-4 max-w-7xl mx-auto">
      <div className="flex items-center space-x-2">
        <div className="flex-1 flex items-center bg-slate-100 rounded-2xl px-4 py-3 border border-slate-200/60 focus-within:border-emerald-700 transition">
          <FiSearch className="text-slate-400 text-lg mr-2 shrink-0" />
          <input 
            type="text" 
            placeholder="Search groceries, electronics, fashion..." 
            className="w-full bg-transparent text-xs sm:text-sm font-medium text-slate-800 focus:outline-none placeholder:text-slate-400"
          />
        </div>
        <button className="bg-emerald-700 hover:bg-emerald-800 text-white p-3 sm:px-4 rounded-2xl shadow-sm transition flex items-center justify-center shrink-0">
          <FiSliders className="text-lg" />
        </button>
      </div>
    </div>
  );
};

export default SearchBar;