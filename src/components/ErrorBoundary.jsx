import React from 'react'
import { HeartPulse } from 'lucide-react'
const KEY = 'hospitaltriage.save.v1'
export default class ErrorBoundary extends React.Component {
  constructor(p) { super(p); this.state = { err: null, confirm: false } }
  static getDerivedStateFromError(err) { return { err } }
  componentDidCatch(e, info) { try { console.error(e, info) } catch (_) {} }
  download = () => {
    try {
      const raw = localStorage.getItem(KEY) || ''
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' }))
      a.download = 'hospital-triage-save.json'
      a.click()
    } catch (_) {}
  }
  wipe = () => {
    if (!this.state.confirm) { this.setState({ confirm: true }); return }
    try { localStorage.removeItem(KEY) } catch (_) {}
    window.location.reload()
  }
  render() {
    if (!this.state.err) return this.props.children
    return (
      <div className="ov" style={{ position: 'fixed' }}>
        <div className="modal">
          <div className="modal-h"><h2>Something went wrong</h2></div>
          <div className="modal-b">
            <div className="empty" style={{ padding: '8px 0' }}><HeartPulse /><p>The app hit an unexpected error. Your progress is stored on this device. Try again first.</p></div>
            <small>{String(this.state.err && this.state.err.message ? this.state.err.message : this.state.err).slice(0, 160)}</small>
          </div>
          <div className="modal-f" style={{ flexWrap: 'wrap' }}>
            <button className="btn pri" onClick={() => this.setState({ err: null, confirm: false })}>Try again</button>
            <button className="btn" onClick={() => window.location.reload()}>Reload</button>
            <button className="btn" onClick={this.download}>Download save</button>
            <button className="btn dng" onClick={this.wipe}>{this.state.confirm ? 'Tap again to erase' : 'Erase data'}</button>
          </div>
        </div>
      </div>
    )
  }
}
