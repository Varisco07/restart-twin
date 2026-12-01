export const asset = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`

export function Brand() {
  return <a className="brand" href="#" aria-label="Restart Twin, homepage">
    <span>Restart <strong>Twin</strong></span>
  </a>
}
