import { Router } from 'express'

const router = Router()

const CDN = 'https://6ptotvmi5753.edge.naverncp.com/KBO_IMAGE/emblem/regular/fixed'

const KBO_TEAMS = [
  { id: 'HT', name: 'KIA 타이거즈', shortName: 'KIA', color: '#EA0029', city: '광주', logoUrl: `${CDN}/emblem_HT.png` },
  { id: 'SS', name: '삼성 라이온즈', shortName: '삼성', color: '#074CA1', city: '대구', logoUrl: `${CDN}/emblem_SS.png` },
  { id: 'LG', name: 'LG 트윈스', shortName: 'LG', color: '#C30452', city: '서울', logoUrl: `${CDN}/emblem_LG.png` },
  { id: 'OB', name: '두산 베어스', shortName: '두산', color: '#131230', city: '서울', logoUrl: `${CDN}/emblem_OB.png` },
  { id: 'KT', name: 'KT 위즈', shortName: 'KT', color: '#231F20', city: '수원', logoUrl: `${CDN}/emblem_KT.png` },
  { id: 'SK', name: 'SSG 랜더스', shortName: 'SSG', color: '#CE0E2D', city: '인천', logoUrl: `${CDN}/emblem_SK.png` },
  { id: 'LT', name: '롯데 자이언츠', shortName: '롯데', color: '#041E42', city: '부산', logoUrl: `${CDN}/emblem_LT.png` },
  { id: 'HH', name: '한화 이글스', shortName: '한화', color: '#FF6600', city: '대전', logoUrl: `${CDN}/emblem_HH.png` },
  { id: 'NC', name: 'NC 다이노스', shortName: 'NC', color: '#071D3D', city: '창원', logoUrl: `${CDN}/emblem_NC.png` },
  { id: 'WO', name: '키움 히어로즈', shortName: '키움', color: '#570514', city: '서울', logoUrl: `${CDN}/emblem_WO.png` },
]

// GET /api/teams - KBO 10개 구단 목록
router.get('/', (req, res) => {
  res.json(KBO_TEAMS)
})

// GET /api/teams/:id - 팀 상세
router.get('/:id', (req, res) => {
  const team = KBO_TEAMS.find((t) => t.id === req.params.id)
  if (!team) return res.status(404).json({ error: 'Team not found' })
  res.json(team)
})

export default router
