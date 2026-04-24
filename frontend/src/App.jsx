import { useState, useCallback, useRef } from 'react'
import './App.css'

const API_BASE = '/api'
const PUBLIC_BASE = ''

function formatBytes(bytes) {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  let i = 0
  while (bytes >= 1024 && i < units.length - 1) { bytes /= 1024; i++ }
  return `${bytes.toFixed(1)} ${units[i]}`
}

function getFileIcon(mime) {
  if (!mime) return '📄'
  if (mime === 'application/pdf') return '📕'
  return '📘'
}

function getFileType(mime) {
  if (!mime) return 'FILE'
  if (mime === 'application/pdf') return 'PDF'
  if (mime.includes('msword') || mime.includes('wordprocessing')) return 'DOC'
  return 'FILE'
}

function FileTypeTag({ mime }) {
  const type = getFileType(mime)
  return (
    <span className={`file-tag file-tag--${type.toLowerCase()}`}>
      {type}
    </span>
  )
}

function UploadZone({ onUpload, uploading }) {
  const [dragOver, setDragOver] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const inputRef = useRef()

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) setSelectedFile(file)
  }, [])

  const handleDragOver = (e) => { e.preventDefault(); setDragOver(true) }
  const handleDragLeave = () => setDragOver(false)

  const handleFileChange = (e) => {
    if (e.target.files[0]) setSelectedFile(e.target.files[0])
  }

  const handleUpload = () => {
    if (selectedFile) {
      onUpload(selectedFile, () => setSelectedFile(null))
    }
  }

  return (
    <div className="upload-section">
      <div
        className={`drop-zone ${dragOver ? 'drop-zone--active' : ''} ${selectedFile ? 'drop-zone--selected' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !selectedFile && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && !selectedFile && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={handleFileChange}
          style={{ display: 'none' }}
          id="file-input"
        />

        {!selectedFile ? (
          <>
            <div className="drop-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
            </div>
            <p className="drop-title">Drop your file here</p>
            <p className="drop-subtitle">or <span className="drop-link">browse files</span></p>
            <p className="drop-hint">Supports PDF, DOC, DOCX · Max 3 MB</p>
          </>
        ) : (
          <div className="selected-file">
            <span className="selected-icon">{getFileIcon(selectedFile.type)}</span>
            <div className="selected-info">
              <p className="selected-name">{selectedFile.name}</p>
              <p className="selected-size">{formatBytes(selectedFile.size)}</p>
            </div>
            <button
              className="btn-remove"
              onClick={e => { e.stopPropagation(); setSelectedFile(null) }}
              title="Remove"
            >✕</button>
          </div>
        )}
      </div>

      {selectedFile && (
        <button
          className={`btn-upload ${uploading ? 'btn-upload--loading' : ''}`}
          onClick={handleUpload}
          disabled={uploading}
        >
          {uploading ? (
            <>
              <span className="spinner" />
              Uploading…
            </>
          ) : (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              </svg>
              Upload File
            </>
          )}
        </button>
      )}
    </div>
  )
}

function FileCard({ file, onPreview }) {
  return (
    <div className="file-card">
      <div className="file-card__icon">{getFileIcon(file.resume_content_type)}</div>
      <div className="file-card__body">
        <p className="file-card__name" title={file.resume_file_name}>{file.resume_file_name}</p>
        <div className="file-card__meta">
          <FileTypeTag mime={file.resume_content_type} />
          <span className="file-card__size">{formatBytes(Number(file.resume_file_size))}</span>
        </div>
      </div>
      <div className="file-card__actions">
        {file.resume_content_type === 'application/pdf' && (
          <button className="btn-action btn-action--preview" onClick={() => onPreview(file)} title="Preview">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
            Preview
          </button>
        )}
        <a
          href={`${PUBLIC_BASE}${file.resume_url}`}
          download={file.resume_file_name}
          className="btn-action btn-action--download"
          title="Download"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Download
        </a>
      </div>
    </div>
  )
}

function PreviewModal({ file, onClose }) {
  if (!file) return null
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal__header">
          <div className="modal__title">
            <span>{getFileIcon(file.resume_content_type)}</span>
            <p>{file.resume_file_name}</p>
          </div>
          <button className="modal__close" onClick={onClose}>✕</button>
        </div>
        <div className="modal__body">
          <iframe
            src={`${PUBLIC_BASE}${file.resume_url}`}
            title={file.resume_file_name}
            className="pdf-viewer"
          />
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [uploading, setUploading] = useState(false)
  const [files, setFiles] = useState([])
  const [loadingFiles, setLoadingFiles] = useState(false)
  const [toast, setToast] = useState(null) // { type, msg }
  const [previewFile, setPreviewFile] = useState(null)
  const [filesLoaded, setFilesLoaded] = useState(false)

  const showToast = (type, msg) => {
    setToast({ type, msg })
    setTimeout(() => setToast(null), 4000)
  }

  const fetchFiles = async () => {
    setLoadingFiles(true)
    try {
      const res = await fetch(`${API_BASE}/files`)
      const json = await res.json()
      setFiles(json.data || [])
      setFilesLoaded(true)
    } catch {
      showToast('error', 'Failed to load files.')
    } finally {
      setLoadingFiles(false)
    }
  }

  const handleUpload = async (file, onSuccess) => {
    setUploading(true)
    try {
      const form = new FormData()
      form.append('resume', file)
      const res = await fetch(`${API_BASE}/upload-resume`, { method: 'POST', body: form })
      const json = await res.json()
      if (!res.ok) throw new Error(json.message || 'Upload failed')
      showToast('success', `"${file.name}" uploaded successfully!`)
      onSuccess()
      if (filesLoaded) fetchFiles()
    } catch (err) {
      showToast('error', err.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="app">
      {/* Toast */}
      {toast && (
        <div className={`toast toast--${toast.type}`}>
          <span>{toast.type === 'success' ? '✓' : '✕'}</span>
          {toast.msg}
        </div>
      )}

      {/* Preview Modal */}
      <PreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />

      {/* Header */}
      <header className="header">
        <div className="header__logo">
          <div className="logo-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="12" y1="18" x2="12" y2="12"/>
              <line x1="9" y1="15" x2="15" y2="15"/>
            </svg>
          </div>
          <span>FileVault</span>
        </div>
        <div className="header__badge">PDF &amp; DOC storage</div>
      </header>

      <main className="main">
        {/* Hero */}
        <section className="hero">
          <h1 className="hero__title">Upload &amp; Manage<br /><span className="hero__accent">Your Documents</span></h1>
          <p className="hero__sub">Securely store and preview PDF, DOC &amp; DOCX files in one place.</p>
        </section>

        {/* Upload card */}
        <div className="card">
          <div className="card__header">
            <h2 className="card__title">Upload a Document</h2>
            <p className="card__desc">PDF, DOC or DOCX — up to 3 MB</p>
          </div>
          <UploadZone onUpload={handleUpload} uploading={uploading} />
        </div>

        {/* Files card */}
        <div className="card">
          <div className="card__header card__header--flex">
            <div>
              <h2 className="card__title">Uploaded Files</h2>
              <p className="card__desc">All files saved to your server</p>
            </div>
            <button
              className="btn-secondary"
              onClick={fetchFiles}
              disabled={loadingFiles}
            >
              {loadingFiles ? <span className="spinner spinner--sm" /> : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="23 4 23 10 17 10"/>
                  <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
                </svg>
              )}
              {filesLoaded ? 'Refresh' : 'Load Files'}
            </button>
          </div>

          {!filesLoaded ? (
            <div className="files-empty">
              <div className="files-empty__icon">📂</div>
              <p>Click <strong>Load Files</strong> to see your uploads</p>
            </div>
          ) : loadingFiles ? (
            <div className="files-loading">
              <span className="spinner spinner--lg" />
              <p>Fetching files…</p>
            </div>
          ) : files.length === 0 ? (
            <div className="files-empty">
              <div className="files-empty__icon">🗂️</div>
              <p>No files uploaded yet.<br />Upload your first document above!</p>
            </div>
          ) : (
            <div className="files-list">
              {files.map(f => (
                <FileCard key={f.id} file={f} onPreview={setPreviewFile} />
              ))}
            </div>
          )}
        </div>
      </main>

      <footer className="footer">
        <p>FileVault — powered by Express &amp; React</p>
      </footer>
    </div>
  )
}
