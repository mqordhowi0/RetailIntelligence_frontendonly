import React from 'react';

const Card = ({ children, className = "", title, icon }) => {
  return (
    <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden ${className}`}>
      {(title || icon) && (
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h6 className="m-0 font-bold text-gray-800 flex items-center gap-2">
                {icon && <span className="text-blue-500">{icon}</span>}
                {title}
            </h6>
        </div>
      )}
      <div className="p-6">
        {children}
      </div>
    </div>
  );
};

export default Card;