import { Component } from 'react'
import type { ReactNode } from 'react'

export class PageRecovery extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children

    return <main className="page-recovery" role="alert">
      <h1>La pagina non si è caricata</h1>
      <p>Ricarica la demo per riprovare.</p>
      <button className="button button-outline" onClick={() => window.location.reload()}>Ricarica la pagina</button>
    </main>
  }
}
