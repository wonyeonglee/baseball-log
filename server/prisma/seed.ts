import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import 'dotenv/config'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

const KBO_TEAMS = [
  { name: 'KIA 타이거즈', shortName: 'KIA', color: '#EA0029', city: '광주', logoUrl: null },
  { name: '삼성 라이온즈', shortName: '삼성', color: '#074CA1', city: '대구', logoUrl: null },
  { name: 'LG 트윈스', shortName: 'LG', color: '#C30452', city: '서울', logoUrl: null },
  { name: '두산 베어스', shortName: '두산', color: '#131230', city: '서울', logoUrl: null },
  { name: 'KT 위즈', shortName: 'KT', color: '#231F20', city: '수원', logoUrl: null },
  { name: 'SSG 랜더스', shortName: 'SSG', color: '#CE0E2D', city: '인천', logoUrl: null },
  { name: '롯데 자이언츠', shortName: '롯데', color: '#041E42', city: '부산', logoUrl: null },
  { name: '한화 이글스', shortName: '한화', color: '#FF6600', city: '대전', logoUrl: null },
  { name: 'NC 다이노스', shortName: 'NC', color: '#071D3D', city: '창원', logoUrl: null },
  { name: '키움 히어로즈', shortName: '키움', color: '#570514', city: '서울', logoUrl: null },
]

async function main() {
  console.log('KBO 팀 시드 데이터 삽입 시작...')

  for (const team of KBO_TEAMS) {
    await prisma.team.upsert({
      where: { shortName: team.shortName },
      update: { name: team.name, color: team.color, city: team.city, logoUrl: team.logoUrl },
      create: team,
    })
  }

  console.log(`✅ ${KBO_TEAMS.length}개 팀 삽입 완료`)
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
