export default function Footer() {
  return (
    <footer className="relative border-t border-border-subtle">
      {/* Top gradient line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          {/* Logo + Tagline */}
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-white/5 border border-white/10 text-resibo-emerald">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <div>
              <span className="text-sm font-bold text-text-primary tracking-tight">EdgeResQ</span>
              <span className="text-xs text-text-muted ml-2">
                Built for Philippine LGUs
              </span>
            </div>
          </div>

          {/* Links */}
          <div className="flex items-center gap-6 text-xs text-text-muted">
            <a href="#problem" className="hover:text-text-secondary transition-colors">
              Problem
            </a>
            <a href="#how" className="hover:text-text-secondary transition-colors">
              How
            </a>
            <a href="#phone-console" className="hover:text-text-secondary transition-colors">
              Simulator
            </a>
            <a href="#metrics" className="hover:text-text-secondary transition-colors">
              Metrics
            </a>
          </div>

          {/* Copyright */}
          <p className="text-xs text-text-muted font-mono">
            © 2024 EdgeResQ. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
