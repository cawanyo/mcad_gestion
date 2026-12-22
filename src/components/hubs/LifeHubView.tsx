'use client';

import React from 'react';
import {
  Cake,
  BarChart3,
  ArrowRight
} from 'lucide-react';
import { User } from '@/types';

interface LifeHubViewProps {
  onNavigate: (viewId: string) => void;
  currentUser: User | null;
  birthdaysCount?: number;
}

export const LifeHubView: React.FC<LifeHubViewProps> = ({
  onNavigate,
  currentUser,
  birthdaysCount = 0,
}) => {
  const cards = [
    {
      id: 'birthdays',
      title: 'Anniversaires du mois',
      description: "Souhaitez un mot à chacun.",
      icon: Cake,
      badge: birthdaysCount > 0 ? `${birthdaysCount} ce mois` : undefined,
    },
    {
      id: 'stats',
      title: 'Statistiques',
      description: "Services, membres et répartition par pôle.",
      icon: BarChart3,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6 py-2 sm:py-4">
      <div className="pb-4 border-b border-zinc-200">
        <h1 className="text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight">Vie du MCAD</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onNavigate(card.id)}
              className="text-left p-3.5 rounded-2xl bg-white hover:bg-zinc-50 border border-zinc-200 hover:border-zinc-300 transition flex items-center justify-between group shadow-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-zinc-100 border border-zinc-200 text-zinc-900 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-xs font-bold text-zinc-900 group-hover:text-blue-600 transition-colors truncate">
                      {card.title}
                    </h2>
                    {card.badge && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-zinc-100 text-zinc-700 border border-zinc-200 shrink-0">
                        {card.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-500 truncate mt-0.5">{card.description}</p>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition shrink-0 ml-2" />
            </button>
          );
        })}
      </div>
    </div>
  );
};
