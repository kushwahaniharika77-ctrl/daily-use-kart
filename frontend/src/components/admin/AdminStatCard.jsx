
const AdminStatCard = ({
  title,
  value = 0,
  icon: Icon,
  subtitle,
  color = "green",
}) => {
  const colorStyles = {
    green: {
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      border: "hover:border-emerald-200",
    },
    blue: {
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      border: "hover:border-blue-200",
    },
    purple: {
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
      border: "hover:border-purple-200",
    },
    orange: {
      iconBg: "bg-orange-50",
      iconColor: "text-orange-600",
      border: "hover:border-orange-200",
    },
    pink: {
      iconBg: "bg-pink-50",
      iconColor: "text-pink-600",
      border: "hover:border-pink-200",
    },
    cyan: {
      iconBg: "bg-cyan-50",
      iconColor: "text-cyan-600",
      border: "hover:border-cyan-200",
    },
    indigo: {
      iconBg: "bg-indigo-50",
      iconColor: "text-indigo-600",
      border: "hover:border-indigo-200",
    },
  };

  const styles = colorStyles[color] || colorStyles.green;

  return (
    <div
      className={`
        rounded-2xl border border-slate-200
        bg-white p-4 shadow-sm
        transition-all duration-300
        hover:-translate-y-1 hover:shadow-md
        sm:p-5
        ${styles.border}
      `}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-3 wrap-break-word text-2xl font-bold text-slate-800 sm:text-3xl">
            {value}
          </h3>

          {subtitle && (
            <p className="mt-2 text-xs text-slate-400">
              {subtitle}
            </p>
          )}
        </div>

        {Icon && (
          <div
            className={`
              flex h-11 w-11 shrink-0
              items-center justify-center
              rounded-xl
              ${styles.iconBg}
              ${styles.iconColor}
              sm:h-12 sm:w-12
            `}
          >
            <Icon size={23} />
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminStatCard;
