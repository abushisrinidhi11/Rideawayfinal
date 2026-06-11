const SectionTitle = ({
  title,
  subtitle = null,
  icon: Icon = null,
  action = null,
  className = '',
}) => {
  return (
    <div className={`flex items-end justify-between mb-6 ${className}`}>
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
          {Icon && <Icon className="w-6 h-6 text-blue-500" />}
          {title}
        </h2>
        {subtitle && (
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
};

export default SectionTitle;
