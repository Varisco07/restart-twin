import { asset } from './Brand'
import { useLightTheme } from './preferences'

export function AuroraImage({ alt, className }: { alt: string; className?: string }) {
  const light = useLightTheme()
  return <img className={className} src={asset(light ? 'aurora-light.webp' : 'aurora.webp')} alt={alt} width="1440" height="960" fetchPriority={className === 'factory-hero' ? 'high' : undefined}/>
}
