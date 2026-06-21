// AniStream Navbar — Ink & Fire design
// Sticky top nav with fire logo, search, and navigation links

import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'wouter';
import { Search, X, Menu, Tv2 } from 'lucide-react';
import { searchAnime, getDisplayTitle, getImageUrl, type Anime } from '@/lib/anime-api';

const LOGO_URL = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663780317423/9SW6yE9CPAdPmFhP4e23xb/logo-icon-jh74NA4dLtAFxSxuo8BACW.png';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Anime[]>([]);
  const [searching, setSearching] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [location] = useLocation();
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
        setResults([]);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSearch = (val: string) => {
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!val.trim()) { setResults([]); return; }
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await searchAnime(val);
        setResults(res.data.slice(0, 6));
      } catch { /* silent */ }
      setSearching(false);
    }, 500);
  };

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/browse', label: 'Browse' },
    { href: '/watchlist', label: 'Watchlist' },
  ];

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: scrolled
          ? 'rgba(10,10,15,0.95)'
          : 'linear-gradient(to bottom, rgba(10,10,15,0.85) 0%, transparent 100%)',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(230,57,70,0.15)' : 'none',
      }}
    >
      <div className="container flex items-center justify-between h-16">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <img src={LOGO_URL} alt="AniStream" className="w-9 h-9 object-contain" />
          <span
            className="text-2xl font-bold tracking-wider hidden sm:block"
            style={{
              fontFamily: 'Bebas Neue, sans-serif',
              background: 'linear-gradient(135deg, #e63946, #f4a261)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            AniStream
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-semibold tracking-wide transition-colors duration-150"
              style={{
                fontFamily: 'Nunito, sans-serif',
                color: location === link.href ? '#e63946' : 'rgba(240,240,248,0.75)',
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right: Search + Cast icon */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <div ref={searchRef} className="relative">
            {searchOpen ? (
              <div className="flex items-center gap-2">
                <div className="relative">
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={e => handleSearch(e.target.value)}
                    placeholder="Search anime..."
                    className="w-48 sm:w-64 h-9 px-3 pr-8 rounded-lg text-sm outline-none"
                    style={{
                      background: 'rgba(26,26,38,0.95)',
                      border: '1px solid rgba(230,57,70,0.4)',
                      color: '#f0f0f8',
                      fontFamily: 'Nunito, sans-serif',
                    }}
                  />
                  {searching && (
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-t-transparent rounded-full animate-spin"
                      style={{ borderColor: '#e63946', borderTopColor: 'transparent' }} />
                  )}
                </div>
                <button onClick={() => { setSearchOpen(false); setResults([]); setQuery(''); }}
                  className="text-muted-foreground hover:text-foreground transition-colors">
                  <X size={18} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setSearchOpen(true)}
                className="w-9 h-9 flex items-center justify-center rounded-lg transition-colors hover:bg-white/10"
                style={{ color: 'rgba(240,240,248,0.75)' }}
              >
                <Search size={18} />
              </button>
            )}

            {/* Search Results Dropdown */}
            {results.length > 0 && (
              <div
                className="absolute top-12 right-0 w-72 rounded-xl overflow-hidden shadow-2xl z-50"
                style={{ background: '#12121a', border: '1px solid rgba(230,57,70,0.2)' }}
              >
                {results.map((anime, i) => (
                  <Link
                    key={anime.mal_id}
                    href={`/anime/${anime.mal_id}`}
                    onClick={() => { setSearchOpen(false); setResults([]); setQuery(''); }}
                    className="flex items-center gap-3 px-3 py-2 hover:bg-white/5 transition-colors"
                    style={{ animationDelay: `${i * 40}ms` }}
                  >
                    <img
                      src={getImageUrl(anime, 'small')}
                      alt={getDisplayTitle(anime)}
                      className="w-10 h-14 object-cover rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate" style={{ color: '#f0f0f8', fontFamily: 'Nunito, sans-serif' }}>
                        {getDisplayTitle(anime)}
                      </p>
                      <p className="text-xs" style={{ color: '#8888aa' }}>
                        {anime.type} · {anime.year || 'N/A'}
                        {anime.score && ` · ★ ${anime.score}`}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Watchlist icon */}
          <Link href="/watchlist" className="w-9 h-9 flex items-center justify-center rounded-lg transition-colors hover:bg-white/10"
            style={{ color: 'rgba(240,240,248,0.75)' }}>
            <Tv2 size={18} />
          </Link>

          {/* Mobile menu */}
          <button
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors"
            style={{ color: 'rgba(240,240,248,0.75)' }}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden px-4 pb-4 pt-2" style={{ background: 'rgba(10,10,15,0.98)' }}>
          {navLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block py-3 text-base font-semibold border-b"
              style={{
                fontFamily: 'Nunito, sans-serif',
                color: location === link.href ? '#e63946' : 'rgba(240,240,248,0.75)',
                borderColor: 'rgba(255,255,255,0.06)',
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
