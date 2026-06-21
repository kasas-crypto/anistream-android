// AniStream 404 Page — Ink & Fire design

import { Link } from 'wouter';
import { Home, Search } from 'lucide-react';
import Navbar from '@/components/Navbar';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0a0a0f' }}>
      <Navbar />
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div
            className="text-9xl font-bold mb-4 leading-none"
            style={{
              fontFamily: 'Bebas Neue, sans-serif',
              background: 'linear-gradient(135deg, #e63946, #f4a261)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              letterSpacing: '0.05em',
            }}
          >
            404
          </div>
          <h2
            className="mb-3"
            style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '2rem', color: '#f0f0f8', letterSpacing: '0.05em' }}
          >
            Arc Not Found
          </h2>
          <p
            className="mb-8"
            style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif', fontSize: '0.95rem', lineHeight: 1.6 }}
          >
            This episode doesn't exist in our library. Maybe it was sealed away by a villain.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/">
              <button
                className="btn-fire flex items-center gap-2 px-6 py-3 rounded-xl font-bold"
                style={{ fontFamily: 'Nunito, sans-serif' }}
              >
                <Home size={16} /> Go Home
              </button>
            </Link>
            <Link href="/browse">
              <button
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-colors hover:bg-white/10"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: '#f0f0f8',
                  fontFamily: 'Nunito, sans-serif',
                }}
              >
                <Search size={16} /> Browse Anime
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
