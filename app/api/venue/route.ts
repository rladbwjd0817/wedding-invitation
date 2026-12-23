import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// 카카오 로컬 REST API.
// - ?q=검색어        → 장소(식장) 검색. 이름/홀 분리, 주소, 좌표 반환.
// - ?lat=..&lng=..   → 해당 좌표에서 가장 가까운 지하철역 반환(대중교통 하차 안내용).
// JS SDK와 달리 서버에서 호출하므로 도메인 등록이 필요 없다.
// 환경변수 KAKAO_REST_KEY(서버 전용)가 있어야 동작.

interface KakaoDoc {
  place_name: string
  road_address_name: string
  address_name: string
  x: string // 경도(lng)
  y: string // 위도(lat)
  distance?: string // m
}

// 장소명에서 홀 이름 분리. 예: "W시티컨벤션 하우스가든홀" → { venueName:"W시티컨벤션", hall:"하우스가든홀" }
// 홀을 확신할 수 없으면 분리하지 않는다(venueName 그대로, hall 빈값).
function splitHall(placeName: string): { venueName: string; hall: string } {
  const m = placeName.match(/^(.+?)\s+(\S*(?:홀|볼룸|채플))$/)
  if (m) return { venueName: m[1].trim(), hall: m[2].trim() }
  return { venueName: placeName, hall: '' }
}

async function kakao(url: string, key: string): Promise<Response> {
  return fetch(url, { headers: { Authorization: `KakaoAK ${key}` }, cache: 'no-store' })
}

export async function GET(req: Request) {
  const key = process.env.KAKAO_REST_KEY
  if (!key) {
    return NextResponse.json({ error: 'no_key' }, { status: 500 })
  }

  const params = new URL(req.url).searchParams
  const lat = params.get('lat')
  const lng = params.get('lng')

  // 좌표 모드: 가장 가까운 지하철역 찾기
  if (lat && lng) {
    const url =
      'https://dapi.kakao.com/v2/local/search/category.json' +
      `?category_group_code=SW8&x=${encodeURIComponent(lng)}&y=${encodeURIComponent(lat)}` +
      '&radius=2000&sort=distance&size=1'
    let res: Response
    try {
      res = await kakao(url, key)
    } catch {
      return NextResponse.json({ subway: null })
    }
    if (!res.ok) return NextResponse.json({ subway: null })
    const data = (await res.json()) as { documents?: KakaoDoc[] }
    const d = data.documents?.[0]
    if (!d) return NextResponse.json({ subway: null })
    const meters = parseInt(d.distance || '0', 10)
    const walkMin = Math.max(1, Math.round(meters / 67)) // 도보 약 67m/분
    return NextResponse.json({
      subway: { name: d.place_name, meters, walkMin },
    })
  }

  // 검색 모드
  const q = params.get('q')?.trim()
  if (!q) {
    return NextResponse.json({ results: [] })
  }

  const url =
    'https://dapi.kakao.com/v2/local/search/keyword.json?size=8&query=' +
    encodeURIComponent(q)

  let res: Response
  try {
    res = await kakao(url, key)
  } catch {
    return NextResponse.json({ error: 'fetch_failed' }, { status: 502 })
  }

  if (!res.ok) {
    return NextResponse.json({ error: 'kakao_error', status: res.status }, { status: 502 })
  }

  const data = (await res.json()) as { documents?: KakaoDoc[] }
  const results = (data.documents ?? []).map(d => {
    const { venueName, hall } = splitHall(d.place_name)
    return {
      venueName,
      hall,
      address: d.road_address_name || d.address_name,
      lat: parseFloat(d.y) || 0,
      lng: parseFloat(d.x) || 0,
      mapQuery: d.place_name, // 지도 검색은 전체 이름으로
    }
  })

  return NextResponse.json({ results })
}
