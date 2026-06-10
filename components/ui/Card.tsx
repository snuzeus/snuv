interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export function Card({ children, className = "", onClick }: CardProps) {
  const base = "bg-white rounded-2xl border border-gray-100 shadow-sm p-4";
  if (onClick) {
    return (
      <button
        onClick={onClick}
        className={`${base} w-full text-left transition-all hover:border-blue-200 hover:shadow-md active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${className}`}
      >
        {children}
      </button>
    );
  }
  return <div className={`${base} ${className}`}>{children}</div>;
}
