import type { InvitationContent } from './types'

// 인사말 추천 문구(프리셋).
// 관리자 편집 화면에서 한 번에 불러오고, 이후 자유롭게 수정할 수 있다.
// 이름은 넣지 않는다 — 신랑·신부 이름은 별도 필드에서 렌더된다.

export interface GreetingPreset {
  name: string // 버튼에 표시될 짧은 스타일 이름
  greeting: InvitationContent['greeting']
}

export const GREETING_PRESETS: GreetingPreset[] = [
  {
    name: '담백하게',
    greeting: {
      paragraphs: [
        '서로 마주보며 다져온 사랑을\n이제 함께 한 곳을 바라보며\n걸어가고자 합니다.',
        '저희 두 사람이 새롭게 시작하는 날,\n귀한 걸음 하시어 축복해 주시면\n큰 기쁨으로 간직하겠습니다.',
      ],
      emphasis: '두 사람이 하나 되는 날,\n함께해 주세요.',
      closing: '감사합니다.',
    },
  },
  {
    name: '정중하게',
    greeting: {
      paragraphs: [
        '평생을 함께하고 싶은 사람을 만났습니다.\n서로에게 가장 좋은 친구가 되어\n아끼고 사랑하며 살겠습니다.',
        '저희 두 사람의 작은 시작을\n따뜻한 마음으로 지켜봐 주시고\n축복해 주시면 감사하겠습니다.',
      ],
      emphasis: '오셔서 축하해 주시면\n더없는 기쁨으로 간직하겠습니다.',
      closing: '감사합니다.',
    },
  },
  {
    name: '감성적으로',
    greeting: {
      paragraphs: [
        '꽃이 피고 지는 수많은 계절 속에서\n우리는 서로를 만났습니다.',
        '이제 같은 곳을 바라보며\n한 걸음씩 나아가려 합니다.\n그 시작의 자리에 함께해 주세요.',
      ],
      emphasis: '당신의 축복 속에서\n저희의 봄을 시작합니다.',
      closing: '감사합니다.',
    },
  },
  {
    name: '친근하게',
    greeting: {
      paragraphs: [
        '저희, 결혼합니다!',
        '오랜 시간 함께하며\n서로가 인생의 짝이라는 걸 알았어요.\n이제 평생을 함께하기로 약속했습니다.',
        '바쁘시겠지만 오셔서\n저희의 새 출발을 축하해 주세요.',
      ],
      emphasis: '와주시는 모든 분들께\n진심으로 감사드립니다.',
      closing: '고맙습니다.',
    },
  },
]
