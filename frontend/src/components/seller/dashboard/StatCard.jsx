
const StatCard = ({ title, value, change, icon: Icon }) => {
  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs sm:text-sm text-slate-400">
            {title}
          </p>

          <h3 className="text-xl sm:text-2xl font-bold mt-2 text-slate-900">
            {value}
          </h3>

          <p className="text-xs text-emerald-600 mt-1">
            {change}
          </p>
        </div>

        {Icon && (
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
