import { useSyncExternalStore } from 'react'
import { asset } from './Brand'
import { themeChangeEvent } from './preferences'

function subscribe(onChange: () => void) {
  window.addEventListener(themeChangeEvent, onChange)
  return () => window.removeEventListener(themeChangeEvent, onChange)
}

export function AuroraImage({ alt, className }: { alt: string; className?: string }) {
  const light = useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme === 'light', () => false)
  return <img className={className} src={asset(light ? 'aurora-light.webp' : 'aurora.webp')} alt={alt} width="1440" height="960" fetchPriority={className === 'factory-hero' ? 'high' : undefined}/>
}
