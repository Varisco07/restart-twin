export const asset = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`

export function Brand() {
  return <a className="brand" href="#" aria-label="Restart Twin, homepage">
    <img src={asset('symbol.svg')} alt="" width="44" height="22" />
    <span>Restart <strong>Twin</strong></span>
  </a>
}
