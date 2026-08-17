import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';

export default function Home() {
  const router = useRouter();
  const { user, loading } = useAuth();
  
  useEffect(() => {
    if (loading) return;
    if (user) {
      if (['admin', 'moderator', 'content_manager'].includes(user.role)) {
        router.replace('/admin');
      } else if (user.role === 'buyer') {
        router.replace('/properties?listingType=sale');
      } else {
        router.replace('/dashboard');
      }
    } else {
      router.replace('/auth/login');
    }
  }, [router, user, loading]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
      <p className="text-gray-500 dark:text-gray-400">Loading Reality Snap...</p>
    </div>
  );
}
