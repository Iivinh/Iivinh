// Vẽ thẻ số liệu (the-sang.svg, the-toi.svg) từ số liệu công khai của GitHub. Chạy: GITHUB_TOKEN=… node the.mjs <tài khoản> <thư mục ra>
import { mkdirSync, writeFileSync } from 'node:fs'

const [, , ten, ra = 'dist'] = process.argv
const CONG_CU = ['Python', 'PyTorch', 'Transformers', 'Elasticsearch', 'Docker', 'JavaScript']
const TEN_NGAN = { 'Jupyter Notebook': 'Jupyter' }

const cau = `query($ten: String!) { user(login: $ten) {
  contributionsCollection { contributionCalendar { totalContributions } }
  repositories(first: 100, privacy: PUBLIC, ownerAffiliations: OWNER, isFork: false) { nodes { name primaryLanguage { name color } } }
} }`
const tra = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'the-so-lieu' },
  body: JSON.stringify({ query: cau, variables: { ten } }),
})
const { data, errors } = await tra.json()
if (!data?.user) throw new Error(JSON.stringify(errors ?? tra.status))

const dongGop = data.user.contributionsCollection.contributionCalendar.totalContributions
const dem = new Map()
for (const { name, primaryLanguage: n } of data.user.repositories.nodes) {
  if (!n || name === ten) continue
  const x = dem.get(n.name) ?? { ten: TEN_NGAN[n.name] ?? n.name, mau: n.color ?? '#888888', so: 0 }
  x.so++
  dem.set(n.name, x)
}
const ngonNgu = [...dem.values()].sort((a, b) => b.so - a.so).slice(0, 5)
const tong = ngonNgu.reduce((t, x) => t + x.so, 0) || 1

const MAU = {
  sang: { nen: '#ffffff', vien: '#CECBF6', chu: '#1f2328', phu: '#59636e', so: '#534AB7', nhan: '#EEEDFE', chuNhan: '#3C3489' },
  toi: { nen: '#0d1117', vien: '#3C3489', chu: '#e6edf3', phu: '#9198a1', so: '#AFA9EC', nhan: '#26215C', chuNhan: '#CECBF6' },
}
const xml = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const RONG = 840

function ve(m) {
  const the = (x, rong) => `<rect x="${x}" y="1" width="${rong}" height="118" rx="10" fill="${m.nen}" stroke="${m.vien}"/>`
  let x = 444
  const thanh = ngonNgu.map((n) => { const r = (372 * n.so) / tong; const o = `<rect x="${x.toFixed(1)}" y="52" width="${Math.max(2, r - 2).toFixed(1)}" height="10" rx="2" fill="${n.mau}"/>`; x += r; return o }).join('')
  let c = 444
  const chuThich = ngonNgu.map((n) => { const o = `<circle cx="${c + 5}" cy="88" r="5" fill="${n.mau}"/><text x="${c + 16}" y="93" font-size="14" fill="${m.phu}">${xml(n.ten)} ${n.so}</text>`; c += 16 + (n.ten.length + 2) * 8 + 18; return o }).join('')
  let k = 0
  const nhan = CONG_CU.map((t) => { const r = Math.round(t.length * 8.4 + 28); const o = `<rect x="${k}" y="138" width="${r}" height="30" rx="6" fill="${m.nhan}"/><text x="${k + r / 2}" y="158" font-size="14" text-anchor="middle" fill="${m.chuNhan}">${t}</text>`; k += r + 10; return o }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${RONG} 170" width="${RONG}" height="170" font-family="-apple-system,'Segoe UI',Helvetica,Arial,sans-serif" role="img"><title>${dongGop} lượt đóng góp trong năm</title>
${the(1, 408)}<text x="25" y="36" font-size="14" fill="${m.phu}">Đóng góp trong năm</text><text x="25" y="92" font-size="44" font-weight="600" fill="${m.so}">${dongGop.toLocaleString('vi-VN')}</text>
${the(420, 419)}<text x="444" y="36" font-size="14" fill="${m.phu}">Ngôn ngữ, theo số kho công khai</text>${thanh}${chuThich}
${nhan}</svg>\n`
}
mkdirSync(ra, { recursive: true })
for (const [kieu, m] of Object.entries(MAU)) writeFileSync(`${ra}/the-${kieu}.svg`, ve(m))
console.log(`${dongGop} đóng góp, ${ngonNgu.map((n) => `${n.ten} ${n.so}`).join(', ')}`)
