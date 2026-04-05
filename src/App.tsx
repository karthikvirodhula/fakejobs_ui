import { useState, useEffect } from 'react'
import axios from 'axios'
import { ShieldAlert, ShieldCheck, AlertTriangle, Send, Loader2, Globe, Link, FileText, Sun, Moon } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface DomainAge {
  domain: string
  age_days: number
  registration_date: string
  registrar: string
  risk_label: string
}

interface ScrapedData {
  title: string
  company_name: string
  location: string
  description: string
  employment_type: string
  required_experience: string
  industry: string
  source_url: string
}

interface PredictionResult {
  fakeness_score: number
  verdict: string
  red_flags: string[]
  social_evidence: string[]
  domain_age: DomainAge | null
  scraped_data?: ScrapedData
  layer_scores: {
    bert: number
    metadata: number
    verification: string
  }
}

type InputMode = 'url' | 'manual'
type Theme = 'light' | 'dark'

function App() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<PredictionResult | null>(null)
  const [inputMode, setInputMode] = useState<InputMode>('url')
  const [jobUrl, setJobUrl] = useState('')
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('theme')
    return (saved as Theme) || 'dark'
  })
  const [formData, setFormData] = useState({
    title: '',
    company_name: '',
    location: '',
    description: '',
    company_profile: '',
    industry: '',
    has_company_logo: 0,
    has_questions: 0
  })

  const hasResult = result !== null || loading

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)
    try {
      if (inputMode === 'url') {
        const response = await axios.post('http://localhost:8000/scrape', { url: jobUrl })
        setResult(response.data)
      } else {
        const response = await axios.post('http://localhost:8000/predict', formData)
        setResult(response.data)
      }
    } catch (error: any) {
      console.error("Error:", error)
      const detail = error?.response?.data?.detail || "Failed to get prediction. Ensure FastAPI is running."
      alert(detail)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('has_') ? parseInt(value) : value
    }))
  }

  return (
    <div className={`app-wrapper ${hasResult ? 'has-results' : ''}`}>
      {/* Theme Toggle */}
      <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      {/* Header */}
      <motion.header layout transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
        <div className="header-top">
          <ShieldCheck size={20} style={{ color: 'var(--primary)' }} />
          <h1>Tri-Modal Veracity Framework</h1>
        </div>
        <p className="subtitle">AI-powered job posting fraud detection</p>
      </motion.header>

      {/* Input */}
      <motion.div className="input-section" layout transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
        <div className="card">
          <div className="mode-toggle">
            <button type="button" className={`mode-tab ${inputMode === 'url' ? 'mode-tab-active' : ''}`}
              onClick={() => setInputMode('url')}>
              <Link size={14} /> Paste URL
            </button>
            <button type="button" className={`mode-tab ${inputMode === 'manual' ? 'mode-tab-active' : ''}`}
              onClick={() => setInputMode('manual')}>
              <FileText size={14} /> Manual Entry
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <AnimatePresence mode="wait">
              {inputMode === 'url' ? (
                <motion.div key="url" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                  <div className="form-group">
                    <label htmlFor="job_url">Job Posting URL</label>
                    <input type="url" id="job_url" required placeholder="https://www.linkedin.com/jobs/view/..."
                      value={jobUrl} onChange={(e) => setJobUrl(e.target.value)} />
                  </div>
                  {!hasResult && (
                    <p className="url-helper-text">
                      Paste a job listing URL from LinkedIn, Indeed, Glassdoor, or any job board. Our AI will extract and analyze the posting.
                    </p>
                  )}
                </motion.div>
              ) : (
                <motion.div key="manual" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                  <div className="form-group">
                    <label htmlFor="title">Job Title</label>
                    <input type="text" id="title" name="title" required placeholder="e.g. Marketing Representative"
                      value={formData.title} onChange={handleInputChange} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="company_name">Company Name</label>
                    <input type="text" id="company_name" name="company_name" required placeholder="e.g. Google"
                      value={formData.company_name} onChange={handleInputChange} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="location">Location</label>
                    <input type="text" id="location" name="location" placeholder="e.g. US, NY, New York"
                      value={formData.location} onChange={handleInputChange} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="description">Job Description</label>
                    <textarea id="description" name="description" rows={5} required placeholder="Paste the full job description here..."
                      value={formData.description} onChange={handleInputChange}></textarea>
                  </div>
                  <div className="form-group">
                    <label htmlFor="company_profile">Company Profile</label>
                    <textarea id="company_profile" name="company_profile" rows={3} placeholder="About the hiring company..."
                      value={formData.company_profile} onChange={handleInputChange}></textarea>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <div className="form-group">
                      <label htmlFor="has_company_logo">Company Logo?</label>
                      <select name="has_company_logo" id="has_company_logo" value={formData.has_company_logo} onChange={handleInputChange}>
                        <option value={0}>No</option>
                        <option value={1}>Yes</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label htmlFor="has_questions">Screening Questions?</label>
                      <select name="has_questions" id="has_questions" value={formData.has_questions} onChange={handleInputChange}>
                        <option value={0}>No</option>
                        <option value={1}>Yes</option>
                      </select>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button type="submit" disabled={loading}>
              {loading ? <Loader2 className="loading-spinner" size={16} /> : <Send size={16} />}
              {loading ? (inputMode === 'url' ? 'Analyzing...' : 'Analyzing...') : 'Verify Posting'}
            </button>
          </form>
        </div>
      </motion.div>

      {/* Results */}
      <AnimatePresence>
        {loading && (
          <motion.div key="loading" className="results-section"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="card result-loading">
              <Loader2 size={24} className="loading-spinner" style={{ color: 'var(--primary)' }} />
              <p className="loading-text">
                {inputMode === 'url' ? 'Scraping page and running AI analysis...' : 'Running tri-modal analysis...'}
              </p>
            </div>
          </motion.div>
        )}

        {result && !loading && (
          <motion.div key="results" className="results-section"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>

            {/* Verdict */}
            <div className={`verdict-banner ${result.verdict === 'Real' ? 'verdict-banner-real' : 'verdict-banner-fraud'}`}>
              <div className="verdict-banner-left">
                {result.verdict === 'Real' ? <ShieldCheck size={22} /> : <ShieldAlert size={22} />}
                <div>
                  <div className="verdict-banner-label">{result.verdict}</div>
                  <div className="verdict-banner-sub">Fakeness Score: {result.fakeness_score}%</div>
                </div>
              </div>
              <div className="verdict-score" style={{ color: result.fakeness_score > 50 ? 'var(--error)' : 'var(--success)' }}>
                {result.fakeness_score}<span style={{ fontSize: '1rem', opacity: 0.4 }}>/100</span>
              </div>
            </div>

            {/* Grid */}
            <div className="results-grid">
              <div className="results-col">
                {/* Layers */}
                <div className="card">
                  <h3 className="section-title">Layer Breakdown</h3>
                  <div className="layer-scores">
                    <div className="layer-card">
                      <span className="layer-val">{result.layer_scores.bert}%</span>
                      <span className="layer-name">BERT</span>
                    </div>
                    <div className="layer-card">
                      <span className="layer-val">{result.layer_scores.metadata}%</span>
                      <span className="layer-name">Metadata</span>
                    </div>
                    <div className="layer-card">
                      <span className="layer-val">{result.layer_scores.verification}</span>
                      <span className="layer-name">Footprint</span>
                    </div>
                  </div>
                </div>

                {/* Domain Age */}
                {result.domain_age && (
                  <div className="card">
                    <h3 className="section-title"><Globe size={14} /> Domain Intelligence</h3>
                    <div className="domain-age-grid">
                      <div className="domain-age-item">
                        <span className="domain-age-label">Domain</span>
                        <span className="domain-age-value">{result.domain_age.domain}</span>
                      </div>
                      <div className="domain-age-item">
                        <span className="domain-age-label">Age</span>
                        <span className="domain-age-value">
                          {result.domain_age.age_days >= 365
                            ? `${Math.floor(result.domain_age.age_days / 365)}y ${result.domain_age.age_days % 365}d`
                            : `${result.domain_age.age_days} days`}
                        </span>
                      </div>
                      <div className="domain-age-item">
                        <span className="domain-age-label">Registered</span>
                        <span className="domain-age-value">{result.domain_age.registration_date}</span>
                      </div>
                      <div className="domain-age-item">
                        <span className="domain-age-label">Registrar</span>
                        <span className="domain-age-value" style={{ fontSize: '0.75rem' }}>{result.domain_age.registrar}</span>
                      </div>
                    </div>
                    <div className={`domain-risk-badge ${
                      result.domain_age.risk_label.includes('High') ? 'risk-high' :
                      result.domain_age.risk_label.includes('Moderate') ? 'risk-moderate' :
                      result.domain_age.risk_label.includes('Low') ? 'risk-low' : 'risk-safe'
                    }`}>{result.domain_age.risk_label}</div>
                  </div>
                )}

                {/* Red Flags */}
                {result.red_flags.length > 0 && (
                  <div className="card">
                    <h3 className="section-title" style={{ color: 'var(--error)' }}>
                      <AlertTriangle size={14} /> Red Flags
                    </h3>
                    {result.red_flags.map((flag, i) => (
                      <div key={i} className="flag-item">
                        <span className="flag-text">{flag}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="results-col">
                {/* Scraped Data */}
                {result.scraped_data && (
                  <div className="card">
                    <h3 className="section-title" style={{ color: 'var(--accent)' }}>
                      <FileText size={14} /> Extracted Job Data
                    </h3>
                    {[
                      ['Title', result.scraped_data.title],
                      ['Company', result.scraped_data.company_name],
                      ['Location', result.scraped_data.location || 'N/A'],
                      ['Type', result.scraped_data.employment_type],
                      ['Experience', result.scraped_data.required_experience],
                      ['Industry', result.scraped_data.industry],
                    ].map(([label, value]) => (
                      <div key={label} className="scraped-data-row">
                        <span className="scraped-data-label">{label}</span>
                        <span className="scraped-data-value">{value}</span>
                      </div>
                    ))}
                    {result.scraped_data.description && (
                      <div className="scraped-data-row" style={{ flexDirection: 'column', gap: '0.2rem' }}>
                        <span className="scraped-data-label">Description</span>
                        <span className="scraped-data-value" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                          {result.scraped_data.description}
                        </span>
                      </div>
                    )}
                    <a href={result.scraped_data.source_url} target="_blank" rel="noopener noreferrer" className="source-link">
                      View original posting ↗
                    </a>
                  </div>
                )}

                {/* Social Evidence */}
                {result.social_evidence && result.social_evidence.length > 0 && (
                  <div className="card">
                    <h3 className="section-title" style={{ color: 'var(--success)' }}>
                      <ShieldCheck size={14} /> Verified Online Presence
                    </h3>
                    {result.social_evidence.map((link, i) => (
                      <a key={i} href={link} target="_blank" rel="noopener noreferrer" className="evidence-link">{link}</a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
