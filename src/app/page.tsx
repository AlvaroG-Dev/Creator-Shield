import styles from './landing.module.css'
import Link from 'next/link'

export default function Home() {
  return (
    <div className={styles.landingRoot}>
      {/* Navigation */}
      <nav className={styles.navbar}>
        <div className={styles.logo}>
          Creator<span className="text-gradient">Shield</span>
        </div>
        <div className={styles.navLinks}>
          <a href="#features">Features</a>
          <a href="#pricing">Pricing</a>
          <Link href="/auth/login" className={styles.loginLink}>Login</Link>
          <Link href="/auth/signup" className="btn btn-primary btn-sm">Get Started</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.badge}>✨ Powered by Gemini 2.0 Flash</div>
          <h1 className={`${styles.title} animate-fade-in`}>
            Protect Your Content <br />
            <span className="text-gradient">Before You Publish</span>
          </h1>
          <p className={styles.subtitle}>
            The AI-powered legal copilot for creators. Detect copyright issues, ad-compliance risks, and banned symbols in seconds.
          </p>

          <div className={styles.ctaGroup}>
            <Link href="/auth/signup" className="btn btn-primary btn-lg">
              Start Free Scan
            </Link>
            <a href="#demo" className="btn btn-secondary btn-lg">
              See How It Works
            </a>
          </div>

          <div className={styles.statsRow}>
            <div className={styles.stat}>
              <span className={styles.statVal}>10k+</span>
              <span className={styles.statLabel}>Videos Scanned</span>
            </div>
            <div className={styles.statDivider}></div>
            <div className={styles.stat}>
              <span className={styles.statVal}>$2M+</span>
              <span className={styles.statLabel}>Revenue Saved</span>
            </div>
            <div className={styles.statDivider}></div>
            <div className={styles.stat}>
              <span className={styles.statVal}>0</span>
              <span className={styles.statLabel}>Copyright Strikes</span>
            </div>
          </div>
        </div>

        {/* Hero Visual / Dashboard Preview */}
        <div className={`${styles.dashboardPreview} glass-panel`}>
          <div className={styles.dashboardHeader}>
            <div className={styles.dot} style={{ background: '#ef4444' }}></div>
            <div className={styles.dot} style={{ background: '#eab308' }}></div>
            <div className={styles.dot} style={{ background: '#22c55e' }}></div>
            <div className={styles.addressBar}>creatorshield.io/dashboard/report/scan_2918</div>
          </div>

          <div className={styles.dashboardContent}>
            {/* Mock UI of the report page we just built */}
            <div style={{ display: 'flex', gap: '1rem', height: '100%' }}>
              <div style={{ flex: 1, background: '#000', borderRadius: '8px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.5 }}>
                  <svg width="48" height="48" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                {/* Fake timeline markers */}
                <div style={{ position: 'absolute', bottom: '10px', left: '10px', right: '10px', height: '4px', background: 'rgba(255,255,255,0.2)', borderRadius: '2px' }}>
                  <div style={{ position: 'absolute', left: '20%', width: '6px', height: '6px', top: '-1px', background: '#ef4444', borderRadius: '50%' }}></div>
                  <div style={{ position: 'absolute', left: '65%', width: '6px', height: '6px', top: '-1px', background: '#eab308', borderRadius: '50%' }}></div>
                </div>
              </div>
              <div style={{ width: '180px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#eab308' }}>85</div>
                  <div style={{ fontSize: '0.6rem', color: '#888', textTransform: 'uppercase' }}>Compliance Score</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '0.5rem', borderRadius: '8px', fontSize: '0.7rem' }}>
                  <div style={{ color: '#ef4444', fontWeight: 'bold', marginBottom: '0.25rem' }}>Critical Issue</div>
                  <div style={{ color: '#888' }}>Copyright music detected at 02:14</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '0.5rem', borderRadius: '8px', fontSize: '0.7rem' }}>
                  <div style={{ color: '#eab308', fontWeight: 'bold', marginBottom: '0.25rem' }}>Warning</div>
                  <div style={{ color: '#888' }}>Missing ad disclosure</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className={styles.featuresSection}>
        <h2 className={styles.sectionTitle}>Why Top Creators Trust Us</h2>
        <div className={styles.featuresGrid}>
          <div className={`${styles.featureCard} glass-panel`}>
            <div className={styles.featureIcon}>🎵</div>
            <h3>Copyright Guard</h3>
            <p>Instantly detect background music or clips that might get your video demonetized or blocked globally.</p>
          </div>
          <div className={`${styles.featureCard} glass-panel`}>
            <div className={styles.featureIcon}>⚖️</div>
            <h3>Ad Compliance</h3>
            <p>Ensure your content meets advertiser-friendly guidelines (FTC, ASA) to maximize your sponsorship revenue.</p>
          </div>
          <div className={`${styles.featureCard} glass-panel`}>
            <div className={styles.featureIcon}>🌍</div>
            <h3>Global Safety</h3>
            <p>Automatically check for symbols or phrases that are banned or sensitive in specific regions (China, EU, etc).</p>
          </div>
          <div className={`${styles.featureCard} glass-panel`}>
            <div className={styles.featureIcon}>⚡</div>
            <h3>Instant Fixes</h3>
            <p>Get AI-powered suggestions to fix issues. Blur logos, mute audio, or cut scenes with one click.</p>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className={styles.pricingSection}>
        <h2 className={styles.sectionTitle}>Simple Pricing</h2>
        <div className={styles.pricingGrid}>
          {/* Free Tier */}
          <div className={`${styles.pricingCard} glass-panel`}>
            <div className={styles.planName}>Starter</div>
            <div className={styles.planPrice}>$0<span>/mo</span></div>
            <p className={styles.planDesc}>Perfect for hobbyists.</p>
            <ul className={styles.planFeatures}>
              <li>✓ 1 Video Scan per month</li>
              <li>✓ 100 MB Total Storage</li>
              <li>✓ 50 MB Max per file</li>
              <li>✓ Basic Copyright Check</li>
              <li>✓ 720p Analysis</li>
            </ul>
            <Link href="/auth/signup" className="btn btn-secondary" style={{ width: '100%', textAlign: 'center' }}>Start Free</Link>
          </div>

          {/* Pro Tier */}
          <div className={`${styles.pricingCard} ${styles.pricingCardFeatured} glass-panel`}>
            <div className={styles.popularBadge}>Most Popular</div>
            <div className={styles.planName}>Pro Creator</div>
            <div className={styles.planPrice}>$29<span>/mo</span></div>
            <p className={styles.planDesc}>For serious YouTubers.</p>
            <ul className={styles.planFeatures}>
              <li>✓ Unlimited Scans</li>
              <li>✓ 500 MB Total Storage</li>
              <li>✓ 200 MB Max per file</li>
              <li>✓ Advanced Ad Compliance</li>
              <li>✓ 4K Video Analysis</li>
              <li>✓ Priority Support</li>
            </ul>
            <Link href="/auth/signup?plan=pro" className="btn btn-primary" style={{ width: '100%', textAlign: 'center' }}>Get Pro</Link>
          </div>

          {/* Agency Tier */}
          <div className={`${styles.pricingCard} glass-panel`}>
            <div className={styles.planName}>Agency</div>
            <div className={styles.planPrice}>$99<span>/mo</span></div>
            <p className={styles.planDesc}>For MCNs and teams.</p>
            <ul className={styles.planFeatures}>
              <li>✓ Everything in Pro</li>
              <li>✓ Team Management</li>
              <li>✓ API Access</li>
              <li>✓ White-label Reports</li>
            </ul>
            <Link href="/auth/signup" className="btn btn-secondary" style={{ width: '100%', textAlign: 'center' }}>Contact Sales</Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <div>
            <div className={styles.logo}>CreatorShield</div>
            <p style={{ color: 'var(--text-secondary)', marginTop: '1rem', fontSize: '0.9rem' }}>
              © 2025 CreatorShield Inc.<br />
              San Francisco, CA
            </p>
          </div>
          <div className={styles.footerLinks}>
            <h4>Product</h4>
            <a href="#">Features</a>
            <a href="#">Pricing</a>
            <a href="#">API</a>
          </div>
          <div className={styles.footerLinks}>
            <h4>Company</h4>
            <a href="#">About</a>
            <a href="#">Blog</a>
            <a href="#">Careers</a>
          </div>
          <div className={styles.footerLinks}>
            <h4>Legal</h4>
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Security</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
