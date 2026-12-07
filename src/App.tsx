import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactNode, RefObject } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity, ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, AudioLines,
  Bell, Check, ChevronDown, ChevronLeft, ChevronRight, CirclePlay, Clock3,
  Disc3, ExternalLink, Filter, Headphones, Heart, Home, Info, ListMusic,
  Menu, Mic2, MoreHorizontal, Pause, Play, Radio, Search, Send, SkipBack,
  SkipForward, SlidersHorizontal, Sparkles, Users, Volume1, Volume2, VolumeX,
  X, Youtube, Zap,
} from 'lucide-react'
import { artists, episodes, releases, shows, signalById, signals, type Artist, type Episode, type Release, type Show } from './data'

type Page = 'home' | 'signals' | 'signal' | 'shows' | 'archive' | 'premieres' | 'artists'
type NowPlaying = { title: string; artist: string; signal: string; artwork: string; kind: string }

const initialTrack: NowPlaying = {
  title: 'Frequency test / demo transmission', artist: 'FREQ SYSTEM', signal: '02', artwork: '/images/02-groove.svg', kind: 'Prototype audio',
}

const navItems: { id: Page; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Overview', icon: Home },
  { id: 'signals', label: 'Signals', icon: Radio },
  { id: 'shows', label: 'Shows & schedule', icon: ListMusic },
  { id: 'archive', label: 'The archive', icon: Disc3 },
  { id: 'premieres', label: 'Premieres', icon: Sparkles },
  { id: 'artists', label: 'Artists', icon: Users },
]

const pageTitles: Record<Page, string> = {
  home: 'Overview', signals: 'The five signals', signal: 'Signal details', shows: 'Shows & schedule',
  archive: 'The archive', premieres: 'New transmissions', artists: 'Artist directory',
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

function App() {
  const [page, setPage] = useState<Page>('home')
  const [activeSignal, setActiveSignal] = useState('02')
  const [selectedSignalId, setSelectedSignalId] = useState('02')
  const [playing, setPlaying] = useState(false)
  const [currentTrack, setCurrentTrack] = useState<NowPlaying>(initialTrack)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(24)
  const [volume, setVolume] = useState(0.72)
  const [muted, setMuted] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [submitOpen, setSubmitOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [videoModal, setVideoModal] = useState<Episode | null>(null)
  const [showFilter, setShowFilter] = useState('ALL')
  const [archiveType, setArchiveType] = useState('ALL')
  const [archiveSignal, setArchiveSignal] = useState('ALL')
  const [liked, setLiked] = useState<string[]>([])
  const [submitted, setSubmitted] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const selectedSignal = signalById(selectedSignalId)
  const signalNow = signalById(activeSignal)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = muted ? 0 : volume
    if (playing) {
      const attempt = audio.play()
      if (attempt) attempt.catch(() => setPlaying(false))
    } else {
      audio.pause()
    }
  }, [playing, volume, muted])

  useEffect(() => {
    const openSubmit = () => setSubmitOpen(true)
    window.addEventListener('open-submit-modal', openSubmit)
    return () => window.removeEventListener('open-submit-modal', openSubmit)
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }
      if (event.key === 'Escape') {
        setSearchOpen(false)
        setSubmitOpen(false)
        setVideoModal(null)
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (searchOpen) window.setTimeout(() => searchRef.current?.focus(), 70)
  }, [searchOpen])

  const navigate = useCallback((next: Page) => {
    setPage(next)
    setMobileMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const playContent = useCallback((item: { title: string; artist?: string; host?: string; signal: string; artwork?: string; image?: string; kind?: string }) => {
    setCurrentTrack({
      title: item.title,
      artist: item.artist ?? item.host ?? 'FREQ SELECTOR',
      signal: item.signal,
      artwork: item.artwork ?? item.image ?? signalById(item.signal).artwork,
      kind: item.kind ?? 'Selected for you',
    })
    setActiveSignal(item.signal)
    setPlaying(true)
  }, [])

  const toggleLike = (id: string) => setLiked((old) => old.includes(id) ? old.filter((item) => item !== id) : [...old, id])

  const openSignal = (id: string) => {
    setSearchOpen(false)
    setSearchQuery('')
    setSelectedSignalId(id)
    setActiveSignal(id)
    navigate('signal')
  }

  const filteredShows = useMemo(() => showFilter === 'ALL' ? shows : shows.filter((show) => show.signal === showFilter), [showFilter])
  const filteredEpisodes = useMemo(() => episodes.filter((episode) => {
    const matchesType = archiveType === 'ALL' || episode.type.toUpperCase() === archiveType
    const matchesSignal = archiveSignal === 'ALL' || episode.signal === archiveSignal
    return matchesType && matchesSignal
  }), [archiveType, archiveSignal])

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []
    const matches = [
      ...signals.filter((s) => `${s.name} ${s.genres.join(' ')} ${s.descriptor}`.toLowerCase().includes(q)).map((s) => ({ id: s.id, title: `Signal ${s.id} / ${s.name}`, subtitle: s.genres.slice(0, 3).join(' · '), type: 'SIGNAL', run: () => openSignal(s.id) })),
      ...shows.filter((s) => `${s.title} ${s.host} ${s.description}`.toLowerCase().includes(q)).map((s) => ({ id: s.id, title: s.title, subtitle: `${s.host} · Signal ${s.signal}`, type: 'SHOW', run: () => { navigate('shows'); setSearchOpen(false) } })),
      ...episodes.filter((e) => `${e.title} ${e.host} ${e.tags.join(' ')}`.toLowerCase().includes(q)).map((e) => ({ id: e.id, title: e.title, subtitle: `${e.type} · ${e.duration}`, type: 'ARCHIVE', run: () => { navigate('archive'); setSearchOpen(false) } })),
      ...artists.filter((a) => `${a.name} ${a.city} ${a.role}`.toLowerCase().includes(q)).map((a) => ({ id: a.id, title: a.name, subtitle: `${a.city} · ${a.role}`, type: 'ARTIST', run: () => { navigate('artists'); setSearchOpen(false) } })),
      ...releases.filter((r) => `${r.title} ${r.artist} ${r.label}`.toLowerCase().includes(q)).map((r) => ({ id: r.id, title: r.title, subtitle: `${r.artist} · ${r.label}`, type: 'RELEASE', run: () => { navigate('premieres'); setSearchOpen(false) } })),
    ]
    return matches.slice(0, 9)
  }, [searchQuery, navigate])

  const activeNav = page === 'signal' ? 'signals' : page

  return (
    <div className="app-shell">
      <div className="ambient ambient-a" />
      <div className="ambient ambient-b" />
      <Sidebar page={activeNav} onNavigate={navigate} onSignal={openSignal} onSubmit={() => setSubmitOpen(true)} />

      <main className="main-shell">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu-button icon-button" aria-label="Open menu" onClick={() => setMobileMenuOpen(true)}><Menu size={18} /></button>
            <div className="breadcrumb"><span>FREQ NETWORK</span><span className="breadcrumb-slash">/</span><strong>{page === 'signal' ? `SIGNAL ${selectedSignalId}` : pageTitles[page].toUpperCase()}</strong></div>
          </div>
          <div className="topbar-actions">
            <button className="search-trigger" onClick={() => setSearchOpen(true)}><Search size={15} /><span>Search the network</span><kbd>⌘ K</kbd></button>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={16} /><i /></button>
            <button className="submit-top-button" onClick={() => setSubmitOpen(true)}>Submit a track <ArrowUpRight size={15} /></button>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div key={`${page}-${selectedSignalId}`} className="page-content" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.24, ease: 'easeOut' }}>
            {page === 'home' && <HomePage onNavigate={navigate} onSignal={openSignal} onPlay={playContent} onVideo={setVideoModal} liked={liked} onLike={toggleLike} />}
            {page === 'signals' && <SignalsPage onOpen={openSignal} onPlay={playContent} />}
            {page === 'signal' && <SignalPage signal={selectedSignal} onPlay={playContent} onNavigate={navigate} onVideo={setVideoModal} />}
            {page === 'shows' && <ShowsPage filter={showFilter} setFilter={setShowFilter} onPlay={playContent} onSignal={openSignal} />}
            {page === 'archive' && <ArchivePage episodes={filteredEpisodes} type={archiveType} setType={setArchiveType} signal={archiveSignal} setSignal={setArchiveSignal} onPlay={playContent} onVideo={setVideoModal} liked={liked} onLike={toggleLike} />}
            {page === 'premieres' && <PremieresPage onPlay={playContent} liked={liked} onLike={toggleLike} />}
            {page === 'artists' && <ArtistsPage onSignal={openSignal} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <PlayerBar
        track={currentTrack}
        playing={playing}
        onToggle={() => setPlaying((value) => !value)}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        muted={muted}
        onVolume={setVolume}
        onMute={() => setMuted((value) => !value)}
        onSeek={(value) => { if (audioRef.current) audioRef.current.currentTime = value; setCurrentTime(value) }}
        onSignal={() => openSignal(currentTrack.signal)}
      />
      <audio ref={audioRef} src="/audio/demo-signal.wav" loop preload="metadata" onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)} onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 24)} />

      <MobileNav page={activeNav} onNavigate={navigate} />

      <AnimatePresence>
        {mobileMenuOpen && <MobileMenu page={activeNav} onNavigate={navigate} onClose={() => setMobileMenuOpen(false)} onSignal={openSignal} />}
        {searchOpen && <SearchModal query={searchQuery} setQuery={setSearchQuery} results={searchResults} onClose={() => { setSearchOpen(false); setSearchQuery('') }} inputRef={searchRef} />}
        {submitOpen && <SubmitModal submitted={submitted} setSubmitted={setSubmitted} onClose={() => setSubmitOpen(false)} />}
        {videoModal && <VideoModal episode={videoModal} onClose={() => setVideoModal(null)} onPlay={() => { playContent({ title: videoModal.title, host: videoModal.host, signal: videoModal.signal, image: videoModal.image, kind: 'Audio preview' }); setVideoModal(null) }} />}
      </AnimatePresence>

      <div className="prototype-note"><span className="prototype-dot" /> INTERACTIVE PROTOTYPE <span>·</span> CONTENT IS SAMPLE DATA</div>
    </div>
  )
}

function Sidebar({ page, onNavigate, onSignal, onSubmit }: { page: Page; onNavigate: (page: Page) => void; onSignal: (id: string) => void; onSubmit: () => void }) {
  return (
    <aside className="sidebar">
      <button className="brand-lockup" onClick={() => onNavigate('home')} aria-label="FREQ home">
        <span className="brand-symbol"><i /><i /><i /><i /></span>
        <span className="brand-word">FREQ<span className="brand-period">.</span><small>INDEPENDENT SIGNAL NETWORK</small></span>
      </button>
      <div className="sidebar-divider" />
      <div className="side-label">YOUR FREQUENCIES</div>
      <nav className="primary-nav">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button key={id} className={`nav-item ${page === id ? 'active' : ''}`} onClick={() => onNavigate(id)}>
            <Icon size={17} strokeWidth={1.75} /><span>{label}</span>{id === 'archive' && <span className="nav-count">24</span>}
          </button>
        ))}
      </nav>
      <div className="sidebar-divider signal-divider" />
      <div className="signal-label-row"><span className="side-label">THE FIVE SIGNALS</span><span className="live-mini"><i /> ON AIR</span></div>
      <div className="sidebar-signals">
        {signals.map((signal) => (
          <button key={signal.id} className="side-signal" onClick={() => onSignal(signal.id)}>
            <span className="signal-number">{signal.id}</span><span className="signal-name">{signal.name}</span><span className="signal-live-dot" style={{ background: signal.color, boxShadow: `0 0 9px ${signal.color}` }} />
          </button>
        ))}
      </div>
      <div className="sidebar-spacer" />
      <div className="submit-card">
        <div className="submit-card-icon"><AudioLines size={17} /></div>
        <strong>Have something<br />worth transmitting?</strong>
        <span>Send us your music, mix or idea.</span>
        <button onClick={onSubmit}>Submit to FREQ <ArrowUpRight size={14} /></button>
      </div>
      <div className="sidebar-footer"><span>MADE FOR THE FREQUENCY SEEKERS</span><span>© 2026 FREQ</span></div>
    </aside>
  )
}

function MobileNav({ page, onNavigate }: { page: Page; onNavigate: (page: Page) => void }) {
  const items = navItems.filter((item) => ['home', 'signals', 'shows', 'archive', 'artists'].includes(item.id))
  return <nav className="mobile-nav">{items.map(({ id, label, icon: Icon }) => <button key={id} className={page === id ? 'active' : ''} onClick={() => onNavigate(id)}><Icon size={18} /><span>{label === 'Overview' ? 'Home' : label === 'Shows & schedule' ? 'Shows' : label === 'The archive' ? 'Archive' : label}</span></button>)}</nav>
}

function MobileMenu({ page, onNavigate, onClose, onSignal }: { page: Page; onNavigate: (page: Page) => void; onClose: () => void; onSignal: (id: string) => void }) {
  return <motion.div className="mobile-menu-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}><motion.div className="mobile-menu-panel" initial={{ x: -320 }} animate={{ x: 0 }} exit={{ x: -320 }} transition={{ type: 'spring', damping: 28 }} onClick={(e) => e.stopPropagation()}>
    <div className="mobile-menu-head"><span className="brand-word">FREQ<span className="brand-period">.</span></span><button className="icon-button" onClick={onClose}><X size={18} /></button></div>
    <div className="side-label">EXPLORE</div>
    {navItems.map(({ id, label, icon: Icon }) => <button key={id} className={`nav-item ${page === id ? 'active' : ''}`} onClick={() => onNavigate(id)}><Icon size={17} /><span>{label}</span></button>)}
    <div className="sidebar-divider" /><div className="side-label">THE FIVE SIGNALS</div>
    {signals.map((signal) => <button key={signal.id} className="side-signal" onClick={() => { onSignal(signal.id); onClose() }}><span className="signal-number">{signal.id}</span><span className="signal-name">{signal.name}</span><span className="signal-live-dot" style={{ background: signal.color }} /></button>)}
  </motion.div></motion.div>
}

function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) { return <div className={`eyebrow ${className}`}><span className="eyebrow-line" />{children}</div> }
function SectionTitle({ eyebrow, title, detail, action }: { eyebrow: string; title: string; detail?: string; action?: ReactNode }) {
  return <div className="section-title-row"><div><Eyebrow>{eyebrow}</Eyebrow><h2>{title}</h2>{detail && <p>{detail}</p>}</div>{action}</div>
}
function SignalTag({ id }: { id: string }) { const signal = signalById(id); return <span className="signal-tag" style={{ borderColor: `${signal.color}55`, color: signal.color }}><i style={{ background: signal.color }} />{signal.name}</span> }

function HomePage({ onNavigate, onSignal, onPlay, onVideo, liked, onLike }: { onNavigate: (page: Page) => void; onSignal: (id: string) => void; onPlay: (item: any) => void; onVideo: (episode: Episode) => void; liked: string[]; onLike: (id: string) => void }) {
  const leadEpisode = episodes[1]
  return <>
    <section className="home-intro">
      <div className="intro-copy"><Eyebrow>INDEPENDENT ELECTRONIC MUSIC NETWORK · MOROCCO</Eyebrow><h1>Find your<br /><span>frequency.</span></h1><p>Five signals. One frequency. A living broadcast for electronic music, artists and ideas from Morocco and everywhere.</p><div className="intro-actions"><button className="button-primary" onClick={() => onNavigate('signals')}>Explore the signals <ArrowUpRight size={16} /></button><button className="button-quiet" onClick={() => onNavigate('archive')}><CirclePlay size={17} /> Browse the archive</button></div></div>
      <div className="intro-coordinate"><span>33° 35' 21.5" N</span><span>07° 36' 18.7" W</span><span className="coordinate-line" /><span>CASABLANCA / MOROCCO</span></div>
    </section>

    <section className="broadcast-feature">
      <div className="feature-main" style={{ backgroundImage: `linear-gradient(90deg, rgba(8,10,14,.92) 0%, rgba(8,10,14,.63) 48%, rgba(8,10,14,.18) 100%), url('/images/02-groove.svg')` }}>
        <div className="feature-topline"><span className="live-pill"><i /> LIVE TRANSMISSION</span><span className="mono muted">FREQ / 002</span></div>
        <div className="feature-content"><span className="feature-kicker">CURRENTLY ON AIR · SIGNAL 02</span><h2>Body Language<br /><em>Radio.</em></h2><p>House music with a pulse. Warm basslines, swung drums and records that keep a room in motion.</p><div className="feature-bottom"><button className="play-feature" onClick={() => onPlay({ title: 'Body Language Radio', host: 'YAS', signal: '02', artwork: '/images/02-groove.svg', kind: 'Live channel preview' })}><Play size={15} fill="currentColor" /> Tune in now</button><span className="feature-host"><span className="host-avatar">Y</span><span><b>YAS</b><small>RESIDENT SELECTOR</small></span></span></div></div>
        <div className="feature-art-label"><span>02</span><span>GROOVE</span></div>
        <div className="feature-wave"><WaveformBars count={34} /></div>
      </div>
      <div className="feature-aside">
        <div className="aside-station-card"><div className="aside-head"><span className="small-label">TUNED IN</span><span className="signal-number-large">02</span></div><div className="aside-station-name">GROOVE<span>.</span></div><div className="aside-station-desc">THE RHYTHM SECTION</div><div className="aside-divider" /><div className="aside-stat-row"><span>LISTENING NOW</span><strong><span className="stat-live-dot" /> 246</strong></div><div className="aside-stat-row"><span>NEXT UP</span><strong>18:00 <ArrowUpRight size={13} /></strong></div><button className="aside-link" onClick={() => onSignal('02')}>Explore this signal <ArrowRight size={14} /></button></div>
        <div className="frequency-note"><div className="frequency-note-head"><span>FREQ FIELD NOTE</span><span>NO. 001</span></div><p>“The best sound is the one that makes you stop and listen.”</p><span className="note-credit">A NOTE TO OURSELVES / 2026</span></div>
      </div>
    </section>

    <section className="home-section signals-section"><SectionTitle eyebrow="CHOOSE YOUR CHANNEL" title="Five signals. Five worlds." detail="Different energies, one shared frequency." action={<button className="text-link" onClick={() => onNavigate('signals')}>All signals <ArrowUpRight size={14} /></button>} />
      <div className="signal-card-grid">{signals.map((signal) => <SignalCard key={signal.id} signal={signal} onOpen={() => onSignal(signal.id)} onPlay={() => onPlay({ title: signal.now, host: signal.host, signal: signal.id, artwork: signal.artwork, kind: 'Signal preview' })} compact />)}</div>
    </section>

    <section className="home-section transmission-section"><div className="section-title-row"><div><Eyebrow>RECENTLY TRANSMITTED</Eyebrow><h2>Latest from the archive.</h2><p>Good sounds don't disappear when the broadcast ends.</p></div><button className="text-link" onClick={() => onNavigate('archive')}>Explore archive <ArrowUpRight size={14} /></button></div>
      <div className="episode-grid">{episodes.slice(0, 3).map((episode) => <EpisodeCard key={episode.id} episode={episode} onPlay={() => episode.type === 'Video' ? onVideo(episode) : onPlay({ title: episode.title, host: episode.host, signal: episode.signal, image: episode.image, kind: 'Archive playback' })} liked={liked.includes(episode.id)} onLike={() => onLike(episode.id)} />)}</div>
    </section>

    <section className="home-section release-strip-section"><div className="section-title-row"><div><Eyebrow>FRESH FROM THE SOURCE</Eyebrow><h2>New transmissions.</h2><p>Independent releases selected by the FREQ team.</p></div><button className="text-link" onClick={() => onNavigate('premieres')}>All premieres <ArrowUpRight size={14} /></button></div>
      <div className="release-row">{releases.slice(0, 4).map((release) => <ReleaseCard key={release.id} release={release} onPlay={() => onPlay({ title: release.title, artist: release.artist, signal: release.signal, artwork: release.artwork, kind: 'Release preview' })} />)}</div>
    </section>

    <section className="home-bottom-cta"><div><Eyebrow>THE NETWORK IS OPEN</Eyebrow><h2>Your sound belongs<br />on a frequency.</h2><p>Are you a DJ, producer, label or independent voice? Send us something worth hearing.</p></div><button className="button-primary" onClick={() => window.dispatchEvent(new Event('open-submit-modal'))}>Submit your music <ArrowUpRight size={16} /></button><div className="cta-orbit orbit-one" /><div className="cta-orbit orbit-two" /></section>
    <PageFooter />
  </>
}

function WaveformBars({ count = 24, small = false }: { count?: number; small?: boolean }) {
  return <div className={`waveform ${small ? 'small' : ''}`} aria-hidden="true">{Array.from({ length: count }, (_, index) => <i key={index} style={{ height: `${18 + ((index * 17 + index * index * 3) % 64)}%`, animationDelay: `${(index % 9) * -0.13}s` }} />)}</div>
}

function SignalCard({ signal, onOpen, onPlay, compact = false }: { signal: typeof signals[number]; onOpen: () => void; onPlay: () => void; compact?: boolean }) {
  return <article className={`signal-card ${compact ? 'compact' : ''}`} style={{ '--signal-color': signal.color, '--signal-tint': signal.tint } as CSSProperties}>
    <button className="signal-art-button" onClick={onOpen} aria-label={`Open ${signal.name} signal`}><img src={signal.artwork} alt={`${signal.name} signal artwork`} /><span className="signal-art-shade" /><span className="signal-card-index">SIGNAL / {signal.id}</span><span className="signal-art-arrow"><ArrowUpRight size={17} /></span></button>
    <div className="signal-card-body"><div className="signal-card-heading"><div><h3>{signal.name}<span>.</span></h3><p>{signal.descriptor}</p></div><button className="signal-play-button" onClick={onPlay} aria-label={`Listen to ${signal.name}`}><Play size={14} fill="currentColor" /></button></div>
      <div className="genre-pills">{signal.genres.slice(0, 3).map((genre) => <span key={genre}>{genre}</span>)}</div>
      <div className="signal-card-foot"><span><i className="signal-live-dot" style={{ background: signal.color }} /> {signal.listeners} tuned in</span><button onClick={onOpen}>Explore channel <ArrowRight size={13} /></button></div>
    </div>
  </article>
}

function EpisodeCard({ episode, onPlay, liked, onLike }: { episode: Episode; onPlay: () => void; liked: boolean; onLike: () => void }) {
  return <article className="episode-card">
    <div className="episode-image"><img src={episode.image} alt="" /><span className="episode-type">{episode.type === 'Video' ? <Youtube size={12} /> : <Headphones size={12} />}{episode.type}</span><button className="image-play" onClick={onPlay} aria-label={`Play ${episode.title}`}>{episode.type === 'Video' ? <Youtube size={18} /> : <Play size={17} fill="currentColor" />}</button></div>
    <div className="episode-info"><div className="episode-meta"><SignalTag id={episode.signal} /><span>{episode.date}</span></div><button className="episode-title" onClick={onPlay}>{episode.title}</button><div className="episode-card-foot"><span>{episode.host} <span className="muted-dot">·</span> {episode.duration}</span><button className={`heart-button ${liked ? 'liked' : ''}`} onClick={onLike} aria-label={liked ? 'Remove from saved' : 'Save episode'}><Heart size={15} fill={liked ? 'currentColor' : 'none'} /></button></div></div>
  </article>
}

function ReleaseCard({ release, onPlay }: { release: Release; onPlay: () => void }) {
  return <article className="release-card"><button className="release-art" onClick={onPlay}><img src={release.artwork} alt="" /><span><Play size={15} fill="currentColor" /></span></button><div className="release-meta"><SignalTag id={release.signal} /><span>{release.date}</span></div><button className="release-title" onClick={onPlay}>{release.title}</button><div className="release-artist">{release.artist} <span>—</span> {release.label}</div><div className="release-format">{release.format}</div></article>
}

function SignalsPage({ onOpen, onPlay }: { onOpen: (id: string) => void; onPlay: (item: any) => void }) {
  return <>
    <PageIntro eyebrow="THE BROADCAST MAP" title={<>Five signals.<br /><span>One frequency.</span></>} description="Each channel has its own character, curators and programming. Pick the energy you're in the mood for." />
    <div className="signals-page-grid">{signals.map((signal) => <SignalCard key={signal.id} signal={signal} onOpen={() => onOpen(signal.id)} onPlay={() => onPlay({ title: signal.now, host: signal.host, signal: signal.id, artwork: signal.artwork, kind: 'Signal preview' })} />)}</div>
    <div className="signals-principle"><div className="principle-icon"><Activity size={20} /></div><div><Eyebrow>ONE NETWORK / MANY PERSPECTIVES</Eyebrow><h3>Genre is a starting point, not a border.</h3><p>Signals guide discovery, but the best music moves between them. Expect crossovers, unexpected guests and programming that keeps the network open.</p></div></div>
    <PageFooter />
  </>
}

function PageIntro({ eyebrow, title, description, action }: { eyebrow: string; title: ReactNode; description: string; action?: ReactNode }) {
  return <section className="page-intro"><div><Eyebrow>{eyebrow}</Eyebrow><h1>{title}</h1><p>{description}</p></div>{action}</section>
}

function SignalPage({ signal, onPlay, onNavigate, onVideo }: { signal: typeof signals[number]; onPlay: (item: any) => void; onNavigate: (page: Page) => void; onVideo: (episode: Episode) => void }) {
  const signalShows = shows.filter((show) => show.signal === signal.id)
  const signalEpisodes = episodes.filter((episode) => episode.signal === signal.id)
  return <>
    <div className="signal-detail-hero" style={{ '--signal-color': signal.color } as CSSProperties}>
      <img src={signal.artwork} alt="" /><div className="detail-hero-overlay" />
      <div className="detail-hero-content"><div className="detail-topline"><span className="detail-index">SIGNAL / {signal.id}</span><span className="live-pill"><i /> ON AIR NOW</span></div><h1>{signal.name}<span>.</span></h1><p className="detail-descriptor">{signal.descriptor}</p><div className="detail-genres">{signal.genres.map((genre) => <span key={genre}>{genre}</span>)}</div><p className="detail-about">{signal.about}</p><button className="button-primary" onClick={() => onPlay({ title: signal.now, host: signal.host, signal: signal.id, artwork: signal.artwork, kind: 'Signal broadcast preview' })}><Play size={15} fill="currentColor" /> Tune into Signal {signal.id}</button></div>
      <div className="detail-side-data"><div><span>RESIDENT</span><strong>{signal.host}</strong></div><div><span>LISTENERS</span><strong>{signal.listeners}</strong></div><div><span>NEXT SHOW</span><strong>{signal.next}</strong></div></div>
    </div>
    <section className="home-section"><SectionTitle eyebrow={`SIGNAL ${signal.id} / PROGRAMMING`} title="On this frequency." detail="The voices and shows shaping this channel." action={<button className="text-link" onClick={() => onNavigate('shows')}>Full schedule <ArrowUpRight size={14} /></button>} />
      {signalShows.length ? <div className="show-list">{signalShows.map((show, index) => <ShowRow key={show.id} show={show} onPlay={() => onPlay({ title: show.title, host: show.host, signal: show.signal, artwork: show.artwork, kind: show.kind })} index={index} />)}</div> : <EmptyState text="New programming for this signal is being prepared." />}
    </section>
    <section className="home-section"><SectionTitle eyebrow="RECENT TRANSMISSIONS" title="From the archive." action={<button className="text-link" onClick={() => onNavigate('archive')}>Browse all <ArrowUpRight size={14} /></button>} />
      {signalEpisodes.length ? <div className="episode-grid">{signalEpisodes.map((episode) => <EpisodeCard key={episode.id} episode={episode} onPlay={() => episode.type === 'Video' ? onVideo(episode) : onPlay({ title: episode.title, host: episode.host, signal: episode.signal, image: episode.image, kind: 'Archive playback' })} liked={false} onLike={() => {}} />)}</div> : <EmptyState text="The archive is collecting its first broadcasts." />}
    </section>
    <PageFooter />
  </>
}

function ShowsPage({ filter, setFilter, onPlay, onSignal }: { filter: string; setFilter: (filter: string) => void; onPlay: (item: any) => void; onSignal: (id: string) => void }) {
  return <>
    <PageIntro eyebrow="THE PROGRAMMING GRID" title={<>Shows, selectors<br /><span>& transmissions.</span></>} description="Resident voices, guest selectors and one-off broadcasts. Find your next favourite show." action={<div className="page-intro-stat"><strong>05</strong><span>ACTIVE SIGNALS</span></div>} />
    <div className="filter-row"><div className="filter-label"><SlidersHorizontal size={15} /> FILTER BY SIGNAL</div><div className="filter-chips"><button className={filter === 'ALL' ? 'selected' : ''} onClick={() => setFilter('ALL')}>All shows</button>{signals.map((signal) => <button key={signal.id} className={filter === signal.id ? 'selected' : ''} onClick={() => setFilter(signal.id)}><i style={{ background: signal.color }} />{signal.name}</button>)}</div></div>
    <div className="schedule-highlight"><div><Eyebrow>THE WEEK AHEAD</Eyebrow><h2>Keep a little<br /><span>space for sound.</span></h2><p>Programming that moves with the week. Tune in live or catch the replay later.</p></div><div className="schedule-days"><div className="schedule-day active"><span>MON</span><strong>07</strong><i /></div><div className="schedule-day"><span>TUE</span><strong>08</strong></div><div className="schedule-day"><span>WED</span><strong>09</strong></div><div className="schedule-day"><span>THU</span><strong>10</strong></div><div className="schedule-day"><span>FRI</span><strong>11</strong></div><div className="schedule-day"><span>SAT</span><strong>12</strong></div><div className="schedule-day"><span>SUN</span><strong>13</strong></div></div></div>
    <div className="show-list-heading"><Eyebrow>UPCOMING PROGRAMMING</Eyebrow><span>{filteredShowCount(filter)} SHOWS IN VIEW</span></div>
    <div className="show-list">{(filter === 'ALL' ? shows : shows.filter((show) => show.signal === filter)).map((show, index) => <ShowRow key={show.id} show={show} onPlay={() => onPlay({ title: show.title, host: show.host, signal: show.signal, artwork: show.artwork, kind: show.kind })} index={index} onSignal={() => onSignal(show.signal)} />)}</div>
    <div className="schedule-note"><Clock3 size={15} /><span>All times shown in Morocco local time (WET / UTC+0).</span><span className="demo-note">SAMPLE SCHEDULE</span></div>
    <PageFooter />
  </>
}
function filteredShowCount(filter: string) { return filter === 'ALL' ? shows.length : shows.filter((show) => show.signal === filter).length }

function ShowRow({ show, onPlay, index, onSignal }: { show: Show; onPlay: () => void; index: number; onSignal?: () => void }) {
  return <article className="show-row"><span className="show-row-number">{String(index + 1).padStart(2, '0')}</span><img className="show-row-art" src={show.artwork} alt="" /><div className="show-row-main"><div className="show-row-title-line"><button onClick={onPlay}>{show.title}</button><span className="show-kind">{show.kind}</span></div><p>{show.description}</p><div className="show-row-meta"><span>{show.host}</span><span>·</span><button onClick={onSignal}><SignalTag id={show.signal} /></button></div></div><div className="show-row-time"><strong>{show.time}</strong><span>{show.duration}</span></div><button className="row-play-button" onClick={onPlay} aria-label={`Play ${show.title}`}><Play size={14} fill="currentColor" /></button></article>
}

function ArchivePage({ episodes: visibleEpisodes, type, setType, signal, setSignal, onPlay, onVideo, liked, onLike }: { episodes: Episode[]; type: string; setType: (value: string) => void; signal: string; setSignal: (value: string) => void; onPlay: (item: any) => void; onVideo: (episode: Episode) => void; liked: string[]; onLike: (id: string) => void }) {
  return <>
    <PageIntro eyebrow="NOTHING GETS LOST" title={<>The archive is<br /><span>always open.</span></>} description="Past broadcasts, recorded sessions, guest mixes and sounds worth coming back to." action={<div className="archive-count"><strong>024</strong><span>TRANSMISSIONS<br />AND COUNTING</span></div>} />
    <div className="archive-feature"><div className="archive-feature-art"><img src="/images/03-techno.svg" alt="" /><span className="archive-feature-mark">FREQ<br />ARCHIVE</span></div><div className="archive-feature-copy"><Eyebrow>EDITOR'S PICK / 001</Eyebrow><h2>Concrete<br /><em>Studies.</em></h2><p>NØR strips it back to the essentials in a high-pressure session recorded for the network.</p><div className="archive-feature-meta"><SignalTag id="03" /><span>VIDEO SESSION</span><span>46:18</span></div><button className="button-primary" onClick={() => onVideo(episodes[2])}><Play size={14} fill="currentColor" /> Watch the session</button></div></div>
    <div className="archive-controls"><div className="archive-filter-group"><span className="filter-label"><Filter size={14} /> FORMAT</span><div className="filter-chips"><button className={type === 'ALL' ? 'selected' : ''} onClick={() => setType('ALL')}>All</button><button className={type === 'AUDIO' ? 'selected' : ''} onClick={() => setType('AUDIO')}><Headphones size={13} /> Audio</button><button className={type === 'VIDEO' ? 'selected' : ''} onClick={() => setType('VIDEO')}><Youtube size={13} /> Video</button></div></div><div className="archive-filter-group"><span className="filter-label">SIGNAL</span><select value={signal} onChange={(e) => setSignal(e.target.value)}><option value="ALL">All signals</option>{signals.map((s) => <option key={s.id} value={s.id}>{s.id} / {s.name}</option>)}</select></div></div>
    <div className="archive-results-top"><Eyebrow>THE COLLECTION</Eyebrow><span>{visibleEpisodes.length} TRANSMISSIONS FOUND</span></div>
    {visibleEpisodes.length ? <div className="archive-grid">{visibleEpisodes.map((episode) => <EpisodeCard key={episode.id} episode={episode} onPlay={() => episode.type === 'Video' ? onVideo(episode) : onPlay({ title: episode.title, host: episode.host, signal: episode.signal, image: episode.image, kind: 'Archive playback' })} liked={liked.includes(episode.id)} onLike={() => onLike(episode.id)} />)}</div> : <EmptyState text="No transmissions match those filters. Try another signal or format." />}
    <PageFooter />
  </>
}

function PremieresPage({ onPlay, liked, onLike }: { onPlay: (item: any) => void; liked: string[]; onLike: (id: string) => void }) {
  const featured = releases[0]
  return <>
    <PageIntro eyebrow="NEW MUSIC / FIRST LISTEN" title={<>Fresh sound.<br /><span>Direct signal.</span></>} description="A listening post for independent releases, label discoveries and new electronic music from Morocco and beyond." />
    <div className="premiere-feature"><div className="premiere-feature-art"><img src={featured.artwork} alt="" /><span className="premiere-stamp">FREQ<br />SELECTED</span></div><div className="premiere-feature-copy"><Eyebrow>FEATURED PREMIERE / 06 DEC 2026</Eyebrow><h2>{featured.title}<span>.</span></h2><div className="premiere-byline">{featured.artist} <span>·</span> {featured.label}</div><p>A new transmission selected for the network. An expansive, rooted release that moves between organic textures and electronic pulse.</p><div className="premiere-feature-tags"><SignalTag id={featured.signal} /><span>{featured.format}</span></div><button className="button-primary" onClick={() => onPlay({ title: featured.title, artist: featured.artist, signal: featured.signal, artwork: featured.artwork, kind: 'Premiere preview' })}><Play size={14} fill="currentColor" /> Play premiere</button></div></div>
    <section className="home-section premiere-list-section"><SectionTitle eyebrow="RECENTLY ADDED" title="On rotation." detail="New releases selected by the FREQ curators." /><div className="release-grid">{releases.map((release) => <div className="release-row-card" key={release.id}><ReleaseCard release={release} onPlay={() => onPlay({ title: release.title, artist: release.artist, signal: release.signal, artwork: release.artwork, kind: 'Release preview' })} /><button className={`heart-button release-heart ${liked.includes(release.id) ? 'liked' : ''}`} onClick={() => onLike(release.id)} aria-label="Save release"><Heart size={15} fill={liked.includes(release.id) ? 'currentColor' : 'none'} /></button></div>)}</div></section>
    <PageFooter />
  </>
}

function ArtistsPage({ onSignal }: { onSignal: (id: string) => void }) {
  const [query, setQuery] = useState('')
  const [signal, setSignal] = useState('ALL')
  const visible = artists.filter((artist) => `${artist.name} ${artist.city} ${artist.role}`.toLowerCase().includes(query.toLowerCase()) && (signal === 'ALL' || artist.signal === signal))
  return <>
    <PageIntro eyebrow="PEOPLE BEHIND THE FREQUENCY" title={<>Meet the voices<br /><span>behind the sound.</span></>} description="DJs, producers, live artists, selectors and independent thinkers shaping the electronic music landscape." action={<div className="artist-count"><strong>05</strong><span>FEATURED<br />ARTISTS</span></div>} />
    <div className="artist-toolbar"><div className="artist-search"><Search size={15} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find an artist or city..." /></div><select value={signal} onChange={(e) => setSignal(e.target.value)}><option value="ALL">All signals</option>{signals.map((s) => <option value={s.id} key={s.id}>{s.name}</option>)}</select></div>
    <div className="artist-grid">{visible.map((artist) => <ArtistCard key={artist.id} artist={artist} onSignal={() => onSignal(artist.signal)} />)}</div>
    {!visible.length && <EmptyState text="No artists found. Try a different name or signal." />}
    <div className="artist-callout"><div className="callout-icon"><Mic2 size={20} /></div><div><Eyebrow>ADD YOUR NAME TO THE FREQUENCY</Eyebrow><h3>We haven't heard your sound yet.</h3><p>Our artist directory grows with the community. Send us your work and tell us what you're building.</p></div><button className="button-secondary" onClick={() => window.dispatchEvent(new Event('open-submit-modal'))}>Introduce yourself <ArrowUpRight size={15} /></button></div>
    <PageFooter />
  </>
}

function ArtistCard({ artist, onSignal }: { artist: Artist; onSignal: () => void }) {
  const signal = signalById(artist.signal)
  return <article className="artist-card"><div className="artist-image"><img src={artist.image} alt="" /><span className="artist-image-noise" /><span className="artist-monogram">{artist.name.slice(0, 2)}</span><span className="artist-city">{artist.city.toUpperCase()}</span></div><div className="artist-card-info"><div><h3>{artist.name}</h3><span>{artist.role}</span></div><button className="artist-signal" onClick={onSignal} style={{ color: signal.color, borderColor: `${signal.color}55` }}>S{artist.signal}</button></div><p>{artist.bio}</p><button className="artist-view" onClick={onSignal}>Explore their signal <ArrowUpRight size={13} /></button></article>
}

function PlayerBar({ track, playing, onToggle, currentTime, duration, volume, muted, onVolume, onMute, onSeek, onSignal }: { track: NowPlaying; playing: boolean; onToggle: () => void; currentTime: number; duration: number; volume: number; muted: boolean; onVolume: (value: number) => void; onMute: () => void; onSeek: (value: number) => void; onSignal: () => void }) {
  const signal = signalById(track.signal)
  const progress = duration ? (currentTime / duration) * 100 : 0
  return <div className="player-bar">
    <div className="player-track"><button className="player-art" onClick={onSignal}><img src={track.artwork} alt="" /></button><div className="player-track-copy"><span className="player-overline"><i /> {playing ? 'NOW TRANSMITTING' : 'READY TO TRANSMIT'}</span><strong>{track.title}</strong><span>{track.artist} <b>·</b> <em style={{ color: signal.color }}>{signal.name}</em></span></div><button className="player-heart" aria-label="Save current track"><Heart size={15} /></button></div>
    <div className="player-controls"><div className="player-control-buttons"><button className="player-small-control" aria-label="Previous track"><SkipBack size={15} /></button><button className="player-main-control" onClick={onToggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}</button><button className="player-small-control" aria-label="Next track"><SkipForward size={15} /></button></div><div className="player-timeline"><span>{formatTime(currentTime)}</span><input type="range" min="0" max={Math.max(duration, 1)} value={Math.min(currentTime, duration || 0)} onChange={(e) => onSeek(Number(e.target.value))} style={{ '--range-progress': `${progress}%` } as CSSProperties} aria-label="Playback position" /><span>{formatTime(duration)}</span></div></div>
    <div className="player-right"><div className="player-channel" onClick={onSignal}><span>ON SIGNAL</span><strong><i style={{ background: signal.color }} />{signal.id} / {signal.name}</strong></div><div className="volume-control"><button onClick={onMute} aria-label={muted ? 'Unmute' : 'Mute'}>{muted || volume === 0 ? <VolumeX size={16} /> : volume < .45 ? <Volume1 size={16} /> : <Volume2 size={16} />}</button><input type="range" min="0" max="1" step=".01" value={muted ? 0 : volume} onChange={(e) => { onVolume(Number(e.target.value)); if (Number(e.target.value) > 0 && muted) onMute() }} style={{ '--range-progress': `${(muted ? 0 : volume) * 100}%` } as CSSProperties} aria-label="Volume" /></div><button className="player-queue-button" aria-label="Queue"><ListMusic size={17} /></button></div>
  </div>
}

function SearchModal({ query, setQuery, results, onClose, inputRef }: { query: string; setQuery: (query: string) => void; results: { id: string; title: string; subtitle: string; type: string; run: () => void }[]; onClose: () => void; inputRef: RefObject<HTMLInputElement> }) {
  return <motion.div className="modal-backdrop search-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}><motion.div className="search-modal glass-panel" initial={{ opacity: 0, y: -15, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: .98 }} transition={{ duration: .18 }} onMouseDown={(e) => e.stopPropagation()}>
    <div className="search-modal-input"><Search size={19} /><input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search artists, shows, signals, releases..." /><kbd>ESC</kbd><button className="icon-button" onClick={onClose}><X size={17} /></button></div>
    <div className="search-modal-body">{!query.trim() ? <div className="search-empty"><Eyebrow>START EXPLORING</Eyebrow><p>Search the network by artist, show, genre or signal.</p><div className="search-suggestions"><button onClick={() => setQuery('House')}>House</button><button onClick={() => setQuery('Casablanca')}>Casablanca</button><button onClick={() => setQuery('Techno')}>Techno</button><button onClick={() => setQuery('Moroccan')}>Moroccan electronic</button></div></div> : results.length ? <div className="search-results"><span className="side-label">SEARCH RESULTS / {results.length}</span>{results.map((result) => <button key={`${result.type}-${result.id}`} className="search-result" onClick={result.run}><span className="search-result-icon">{result.type === 'SIGNAL' ? <Radio size={16} /> : result.type === 'ARTIST' ? <Users size={16} /> : result.type === 'RELEASE' ? <Disc3 size={16} /> : <ListMusic size={16} />}</span><span className="search-result-copy"><strong>{result.title}</strong><small>{result.subtitle}</small></span><span className="search-result-type">{result.type}</span><ArrowUpRight size={14} /></button>)}</div> : <div className="search-empty"><Search size={22} /><p>No results found for “{query}”. Try another search.</p></div>}</div>
    <div className="search-modal-footer"><span><kbd>↵</kbd> to select</span><span><kbd>ESC</kbd> to close</span><span className="search-footer-brand">FREQ SEARCH / 001</span></div>
  </motion.div></motion.div>
}

function SubmitModal({ submitted, setSubmitted, onClose }: { submitted: boolean; setSubmitted: (value: boolean) => void; onClose: () => void }) {
  return <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}><motion.div className="submit-modal glass-panel" initial={{ opacity: 0, y: 20, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 15, scale: .98 }} onMouseDown={(e) => e.stopPropagation()}>
    <div className="modal-head"><div><Eyebrow>OPEN FREQUENCY / ARTIST SUBMISSIONS</Eyebrow><h2>{submitted ? 'Message received.' : 'Put your sound\non the map.'}</h2></div><button className="icon-button" onClick={onClose}><X size={18} /></button></div>
    {submitted ? <div className="submit-success"><div className="success-check"><Check size={23} /></div><h3>You're on our radar.</h3><p>This is a prototype, so your submission hasn't been sent to a real inbox. Connect the form to your preferred backend before launch.</p><button className="button-primary" onClick={() => { setSubmitted(false); onClose() }}>Back to the network <ArrowRight size={15} /></button></div> : <form className="submission-form" onSubmit={(e) => { e.preventDefault(); setSubmitted(true) }}>
      <p>We want to hear from DJs, producers, labels, collectives and people with something to say about electronic music.</p>
      <div className="form-grid"><label>Your name<input required placeholder="Artist / project name" /></label><label>Email address<input type="email" required placeholder="you@example.com" /></label><label>What are you sending?<select defaultValue="DJ mix"><option>DJ mix</option><option>Original music / release</option><option>Live performance</option><option>Show or editorial idea</option><option>Label / collective</option></select></label><label>Preferred signal<select defaultValue="Not sure yet"><option>Not sure yet</option>{signals.map((s) => <option key={s.id}>{s.id} / {s.name}</option>)}</select></label></div>
      <label>Link to your work<input type="url" placeholder="SoundCloud, YouTube, Bandcamp, Drive..." /></label><label>A little context<textarea rows={3} placeholder="Tell us what we're listening to..." /></label>
      <div className="form-footer"><span>NO ATTACHMENTS / LINKS ONLY</span><button type="submit" className="button-primary">Send to FREQ <Send size={14} /></button></div>
    </form>}
  </motion.div></motion.div>
}

function VideoModal({ episode, onClose, onPlay }: { episode: Episode; onClose: () => void; onPlay: () => void }) {
  return <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}><motion.div className="video-modal glass-panel" initial={{ opacity: 0, y: 20, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 15, scale: .98 }} onMouseDown={(e) => e.stopPropagation()}>
    <div className="video-preview"><img src={episode.image} alt="" /><div className="video-preview-overlay"><div className="video-preview-mark"><AudioLines size={28} /><span>FREQ / SESSION</span></div><button className="video-preview-play" onClick={onPlay}><Play size={19} fill="currentColor" /></button><span className="video-preview-note">VIDEO ASSET PLACEHOLDER</span></div><button className="video-close icon-button" onClick={onClose}><X size={18} /></button></div>
    <div className="video-modal-info"><div><Eyebrow>RECORDED TRANSMISSION / {episode.date}</Eyebrow><h2>{episode.title}</h2><p>{episode.host} · Signal {episode.signal} · {episode.duration}</p></div><button className="button-primary" onClick={onPlay}><Headphones size={15} /> Play audio preview</button></div>
    <div className="video-modal-disclaimer"><Info size={14} /> This prototype uses a visual placeholder. Replace it with your hosted session video or YouTube/Vimeo embed before launch.</div>
  </motion.div></motion.div>
}

function EmptyState({ text }: { text: string }) { return <div className="empty-state"><AudioLines size={21} /><p>{text}</p></div> }
function PageFooter() { return <footer className="page-footer"><div className="footer-brand">FREQ<span>.</span></div><span>INDEPENDENT SIGNAL NETWORK / MOROCCO</span><span>FIVE SIGNALS. ONE FREQUENCY.</span></footer> }

export default App
