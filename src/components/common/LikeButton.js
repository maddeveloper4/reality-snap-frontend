import { ThumbsUp, Heart } from 'lucide-react';
import React, { useState } from 'react';

import toast from 'react-hot-toast';

export default function LikeButton({ 
  targetType, 
  targetId, 
  initialCount = 0, 
  initialIsLiked = false,
  onToggle,
  variant = 'heart',
  className = ''
}) {
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [count, setCount] = useState(initialCount);
  const [isLoading, setIsLoading] = useState(false);

  const handleToggleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isLoading) return;

    setIsLiked(!isLiked);
    setCount(prev => isLiked ? Math.max(0, prev - 1) : prev + 1);
    setIsLoading(true);

    try {
      if (onToggle) {
        await onToggle(!isLiked);
      } else {
        // Simulate network request if no onToggle is provided
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    } catch (error) {
      setIsLiked(!isLiked);
      setCount(prev => isLiked ? prev + 1 : Math.max(0, prev - 1));
      toast.error('Failed to update like status');
      console.error('Like toggle error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const Icon = variant === 'heart' ? Heart : FiThumbsUp;
  const activeColorClass = variant === 'heart' ? 'text-red-500 fill-red-500' : 'text-brand-500 fill-brand-500';

  return (
    <button 
      onClick={handleToggleLike}
      disabled={isLoading}
      className={`flex items-center gap-1.5 transition-colors ${
        isLiked 
          ? activeColorClass
          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
      } ${className}`}
      title={isLiked ? 'Unlike' : 'Like'}
    >
      <Icon 
        size={18} 
        className={`transition-transform ${isLiked ? 'scale-110' : 'scale-100'}`} 
      />
      {count > 0 && <span className="text-sm font-medium">{count}</span>}
    </button>
  );
}
