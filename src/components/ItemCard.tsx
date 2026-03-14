import { MapPin, Calendar, Tag, Cpu, CheckCircle2, AlertCircle, Clock, Pencil } from 'lucide-react';
import type { Item } from '../types';

interface ItemCardProps {
  item: Item;
  onResolve?: (id: string) => void;
  onEdit?: (item: Item) => void;
  isAdmin?: boolean;
  canEdit?: boolean;
}

const STATUS_CONFIG = {
  Lost: {
    bg: 'bg-red-100',
    text: 'text-red-700',
    border: 'border-red-200',
    dot: 'bg-red-500',
    icon: AlertCircle,
    label: 'LOST',
  },
  Found: {
    bg: 'bg-green-100',
    text: 'text-green-700',
    border: 'border-green-200',
    dot: 'bg-green-500',
    icon: CheckCircle2,
    label: 'FOUND',
  },
  Resolved: {
    bg: 'bg-gray-100',
    text: 'text-gray-600',
    border: 'border-gray-200',
    dot: 'bg-gray-400',
    icon: Clock,
    label: 'RESOLVED',
  },
};

const CATEGORY_COLORS: Record<string, string> = {
  Electronics: 'bg-blue-100 text-blue-700',
  Clothing: 'bg-purple-100 text-purple-700',
  Books: 'bg-orange-100 text-orange-700',
  Keys: 'bg-yellow-100 text-yellow-700',
  Wallet: 'bg-pink-100 text-pink-700',
  Bag: 'bg-teal-100 text-teal-700',
  'ID Card': 'bg-indigo-100 text-indigo-700',
  Other: 'bg-gray-100 text-gray-600',
};

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function ItemCard({ item, onResolve, onEdit, isAdmin, canEdit }: ItemCardProps) {
  const status = STATUS_CONFIG[item.status];
  const StatusIcon = status.icon;

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col">
      {/* Image */}
      <div className="relative h-44 bg-gray-100 overflow-hidden">
        <img
          src={item.imageUrl}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400';
          }}
        />
        {/* Status badge overlay */}
        <div className={`absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${status.bg} ${status.text} ${status.border} backdrop-blur-sm`}>
          <span className={`w-1.5 h-1.5 rounded-full ${status.dot} animate-pulse`} />
          <StatusIcon className="w-3 h-3" />
          {status.label}
        </div>
        {/* AI badge */}
        {item.aiTagged && (
          <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/60 backdrop-blur-sm text-white px-2 py-1 rounded-full text-[10px] font-semibold">
            <Cpu className="w-2.5 h-2.5 text-blue-300" />
            AI Tagged
          </div>
        )}
        {/* Match score */}
        {item.matchScore && item.status !== 'Resolved' && (
          <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-sm text-white px-2 py-0.5 rounded-full text-[10px] font-bold">
            {item.matchScore}% match
          </div>
        )}
        {/* Edit overlay button — appears on hover if canEdit */}
        {(canEdit || isAdmin) && onEdit && (
          <button
            onClick={() => onEdit(item)}
            className="absolute bottom-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-white/90 backdrop-blur-sm text-[#7B1C1C] px-2.5 py-1 rounded-full text-[10px] font-bold shadow-md hover:bg-white"
          >
            <Pencil className="w-3 h-3" />
            Edit
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        {/* Category + Title */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex-1">
            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-1.5 ${CATEGORY_COLORS[item.category] || 'bg-gray-100 text-gray-600'}`}>
              <Tag className="inline w-2.5 h-2.5 mr-1" />
              {item.category}
            </span>
            <h3 className="font-bold text-gray-900 text-sm leading-snug line-clamp-1">{item.title}</h3>
          </div>
        </div>

        <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-3 flex-1">{item.description}</p>

        <div className="space-y-1.5 border-t border-gray-50 pt-3">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <MapPin className="w-3 h-3 text-[#7B1C1C] flex-shrink-0" />
            <span className="line-clamp-1">{item.location}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Calendar className="w-3 h-3 text-[#7B1C1C] flex-shrink-0" />
            <span>{formatDate(item.dateReported)}</span>
          </div>
        </div>

        {/* Reporter + Action Buttons */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50 gap-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-[#7B1C1C]/10 rounded-full flex items-center justify-center">
              <span className="text-[10px] font-bold text-[#7B1C1C]">{item.reportedBy.avatar}</span>
            </div>
            <div>
              <p className="text-[10px] font-semibold text-gray-700 leading-none">{item.reportedBy.name.split(' ')[0]}</p>
              <p className="text-[9px] text-gray-400">{item.reportedBy.enrollmentId}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {/* Edit button (shown inline for non-hover fallback on mobile) */}
            {(canEdit || isAdmin) && onEdit && (
              <button
                onClick={() => onEdit(item)}
                className="text-[10px] font-bold bg-gray-100 hover:bg-[#7B1C1C]/10 text-gray-600 hover:text-[#7B1C1C] px-2 py-1.5 rounded-lg transition-colors flex items-center gap-1"
              >
                <Pencil className="w-3 h-3" />
                Edit
              </button>
            )}
            {/* Resolve button */}
            {isAdmin && item.status !== 'Resolved' && onResolve && (
              <button
                onClick={() => onResolve(item.id)}
                className="text-[10px] font-bold bg-green-600 hover:bg-green-700 text-white px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
              >
                <CheckCircle2 className="w-3 h-3" />
                Resolve
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
