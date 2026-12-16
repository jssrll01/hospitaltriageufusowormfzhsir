export const geoCost = (base, g, owned, k) => Math.round(base * Math.pow(g, owned) * (Math.pow(g, k) - 1) / (g - 1))
export function affordable(funds, base, g, owned, limit) {
  let k = 0
  let total = 0
  while (k < limit) {
    const c = base * Math.pow(g, owned + k)
    if (total + c > funds) break
    total += c
    k++
  }
  return k
}
