import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// 카카오 로컬 REST API로 식장(장소) 검색.
// JS SDK와 달리 서버에서 호출하므로 도메인 등록이 필요 없다.
// 환경변수 KAKAO_REST_KEY(서버 전용)가 있어야 동작.

interface KakaoDoc {
  place_name: string
  road_address_name: string
  address_name: string
  x: string // 경도(lng)
  y: string // 위도(lat)
}

export async function GET(req: Request) {
  const key = process.env.KAKAO_REST_KEY
  if (!key) {
    return NextResponse.json({ error: 'no_key' }, { status: 500 })
  }

  const q = new URL(req.url).searchParams.get('q')?.trim()
  if (!q) {
    return NextResponse.json({ results: [] })
  }

  const url =
    'https://dapi.kakao.com/v2/local/search/keyword.json?size=8&query=' +
    encodeURIComponent(q)

  let res: Response
  try {
    res = await fetch(url, {
      headers: { Authorization: `KakaoAK ${key}` },
      cache: 'no-store',
    })
  } catch {
    return NextResponse.json({ error: 'fetch_failed' }, { status: 502 })
  }

  if (!res.ok) {
    // 401/403 등 → 키 또는 권한 문제
    return NextResponse.json({ error: 'kakao_error', status: res.status }, { status: 502 })
  }

  const data = (await res.json()) as { documents?: KakaoDoc[] }
  const results = (data.documents ?? []).map(d => ({
    venueName: d.place_name,
    address: d.road_address_name || d.address_name,
    lat: parseFloat(d.y) || 0,
    lng: parseFloat(d.x) || 0,
    mapQuery: d.place_name,
  }))

  return NextResponse.json({ results })
}
