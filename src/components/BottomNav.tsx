import { Network, Users, MessageSquare, Image, Calendar } from 'lucide-react';
import { cn } from '../lib/utils';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function BottomNav({ activeTab, setActiveTab }: BottomNavProps) {
  const tabs = [
    { id: 'tree', label: 'Trah', icon: Network },
    { id: 'members', label: 'Anggota', icon: Users },
    { id: 'forum', label: 'Forum', icon: MessageSquare },
    { id: 'album', label: 'Album', icon: Image },
    { id: 'events', label: 'Events', icon: Calendar },
  ];

  return (
    <nav className="bg-white border-t border-neutral-100 px-2 py-2 flex justify-around items-center z-10">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all duration-200",
              isActive ? "text-green-600 bg-green-50" : "text-neutral-400 hover:text-neutral-600"
            )}
          >
            <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
            <span className={cn(
              "text-[10px] mt-1 font-semibold uppercase tracking-tighter",
              isActive ? "opacity-100" : "opacity-70"
            )}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
