import React from 'react';

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
}

export const NavItem = ({ icon, label, active = false }: NavItemProps) => (
  <div className={`flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all ${
    active ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-gray-300'
  }`}>
    <span>{icon}</span>
    <span className="text-sm font-semibold">{label}</span>
  </div>
);
