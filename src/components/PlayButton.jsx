import { Play, Pause } from 'lucide-react';
import styles from './PlayButton.module.css';

export default function PlayButton({ isPlaying = false, onClick, size = 'md', className = '' }) {
  const sizeClasses = {
    sm: 'w-9 h-9',
    md: 'w-12 h-12',
    lg: 'w-14 h-14',
  };

  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 24 : 20;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isPlaying ? 'Pausar' : 'Tocar'}
      className={`${styles.playBtn} ${sizeClasses[size]} ${className}`}
    >
      {isPlaying ? (
        <Pause size={iconSize} fill="currentColor" />
      ) : (
        <Play size={iconSize} fill="currentColor" className="ml-0.5" />
      )}
    </button>
  );
}
