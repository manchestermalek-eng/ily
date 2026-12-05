import React from 'react';
import { ProfileBadge } from '../types/launcher';
import { BADGE_TONE_STYLES } from '../utils/badgeLogic';

interface BadgePillProps {
  badge: ProfileBadge;
  draggable?: boolean;
  isDragging?: boolean;
  onDragStart?: (badgeId: string) => void;
  onDragOver?: (e: React.DragEvent, badgeId: string) => void;
  onDrop?: (badgeId: string) => void;
  onDragEnd?: () => void;
}

const MiniSakuraPetal: React.FC = () => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
    className="w-3 h-3 shrink-0"
  >
    <path
      d="M8 1.6C10.8 3.7 12.4 6.6 11.9 9.7C11.5 12.2 9.8 14.1 8 14.8C6.2 14.1 4.5 12.2 4.1 9.7C3.6 6.6 5.2 3.7 8 1.6ZM8 1.6L7.4 3.6L8.6 3.6L8 1.6Z"
      fill="currentColor"
    />
  </svg>
);

export const BadgePill: React.FC<BadgePillProps> = ({
  badge,
  draggable = false,
  isDragging = false,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}) => {
  const toneStyle = BADGE_TONE_STYLES[badge.tone] ?? BADGE_TONE_STYLES.sakura;

  return (
    <span
      draggable={draggable}
      onDragStart={
        draggable && onDragStart
          ? (e) => {
              e.dataTransfer.effectAllowed = 'move';
              e.dataTransfer.setData('text/plain', badge.id);
              onDragStart(badge.id);
            }
          : undefined
      }
      onDragOver={
        draggable && onDragOver ? (e) => onDragOver(e, badge.id) : undefined
      }
      onDrop={
        draggable && onDrop
          ? (e) => {
              e.preventDefault();
              onDrop(badge.id);
            }
          : undefined
      }
      onDragEnd={draggable ? onDragEnd : undefined}
      title={draggable ? 'Drag to reorder badge' : badge.label}
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border backdrop-blur-[8px] text-[11px] font-medium tracking-[0.01em] leading-4 select-none transition-all duration-200 ${
        toneStyle.pillClass
      } ${draggable ? 'cursor-grab active:cursor-grabbing' : ''} ${
        isDragging ? 'opacity-45 scale-95' : 'opacity-100'
      }`}
    >
      {badge.id === 'sak' ? (
        <MiniSakuraPetal />
      ) : badge.symbol ? (
        <span aria-hidden="true" className="text-[11px] leading-none">
          {badge.symbol}
        </span>
      ) : null}
      <span>{badge.label}</span>
    </span>
  );
};
