# Rhythm Dodge 봉제 벌 왕국 제작 에셋 v1

[대표 키아트](key-art-kingdom-chase.png) · [캐릭터와 소품 모아보기](previews/sprites-and-props.png) · [배경 모아보기](previews/backgrounds.png)

[성공편 v2 · 숲 컷 수정 및 동굴집 엔딩](previews/cartoon-success-v2.mp4) · [이전 성공편](previews/cartoon-success.mp4) · [실패편](previews/cartoon-failure.mp4)

MP4는 960×540, 24fps, 무음 연출 미리보기다. 성공편 v2는 이전 영상의 추격을 약 23초까지 이어받고, 발을 수정한 숲 컷과 동굴집 도착·내부 컷으로 마친다. 게임은 [카툰 재생 코드](../../../../src/cartoon.js)에서 캐릭터와 배경을 실시간으로 합성한다. [개별 PNG 순서](../cutscenes-v1/manifest.json)는 이전 콘티를 기록한다.

## 캐릭터와 소품

개별 파일은 RGBA PNG다. 표의 수치는 작업 배치용 논리 크기이며 960×540 프리뷰를 기준으로 한다. 개별 파일은 실루엣에 맞춘 크기로 저장했다. 파일 밖의 그림자, 카메라, 전환 효과는 합성 레이어에서 처리한다.

| 파일 | 논리 높이 | 배치 기준과 용도 |
|---|---:|---|
| `sprites/bear-idle.png`, `bear-walk-sneak.png`, `bear-run.png` | 208 | 발 중심. 대기, 탐색, 빈손 질주 |
| `sprites/bear-hungry-look.png`, `bear-caught-surprised.png`, `bear-embarrassed.png` | 208 | 발 중심. 선반 주시, 발각, 실패 후 풀이 죽은 곰 |
| `sprites/bear-run-with-jar.png` | 208 | 가장 낮은 발 기준. 닫힌 J1까지 포함. 포즈 사용 중 J1 별도 레이어를 숨김 |
| `sprites/bear-first-taste.png`, `bear-overeat.png` | 208, 185 | 발 또는 앉은 엉덩이 높이. 열린 J1과 U1 포함 |
| `sprites/bear-home-eating.png` | 184 | 앉은 바닥 높이. 곰의 발과 열린 J1 포함 |
| `sprites/worker-idle.png`, `worker-hover.png`, `worker-chase.png`, `worker-notice.png` | 90–110 | 몸통 중심. 동일 일벌의 휴식, 호버링, 추격, 감지 |
| `props/jar-closed.png`, `jar-open-full.png`, `jar-open-low.png` | 약 72 | 유리 바닥 중심. J1과 J2에 공용. 유리 몸통 폭을 맞추고 닫힌 버전의 천 뚜껑 높이는 위로 추가 |
| `props/spoon-u1.png` | 약 46 | 손잡이 끝. 창고 선반 및 맛보기 |
| `props/honeycomb-badge.png` | 약 28 | 정중앙. 실내 단일 벌집 문양 |
| `props/exit-double-hex.png` | 약 48 | 정중앙. 안팎에서 X를 식별하는 세로 2개 표식 |
| `foreground/amber-pillar.png`, `exit-jamb.png`, `split-tree.png` | 540 이상 | 필요 시 확대. 장면을 넘길 때 캐릭터 앞에서 화면을 가리는 전경 |

숫벌과 여왕벌은 기존 [숫벌 v3](../bee-drone-v3.png)와 [여왕벌 v3](../bee-queen-v3.png)를 사용한다.

## 고정 공간

배경과 키아트는 불투명 RGB PNG다. 배경은 1600×900 원판이다. `corridor-loop`는 좌우가 이어지는 3200×900 반복 스트립이다. 레이어 순서는 배경 → 배경 소품 → 접지 그림자 → 곰·일벌·들고 있는 소품 → 전경이다.

| 파일 | 고정 구조 |
|---|---|
| `backgrounds/corridor.png`, `corridor-loop.png` | 같은 실내 회랑. 반복 스트립에서 왕국 안의 추격을 이어감 |
| `backgrounds/storage.png` | 왼쪽 출입문과 기둥, 가운데 오른쪽 빈 선반, 오른쪽 실내 아치 N |
| `backgrounds/vestibule.png` | 실내 회랑 끝, 오른쪽 녹색 바깥으로 연결되는 X |
| `backgrounds/forest.png` | 왼쪽 X, 그 오른쪽 고사리, 오른쪽 갈라진 나무와 뿌리 |
| `backgrounds/home.png` | 왼쪽 집 문 D1, 가운데 타원 러그, 오른쪽 원형 창 |

## 장면과 소품

- 창고 선반의 왼쪽은 J2, 오른쪽은 J1이다. J2는 열린 채로 남고, 곰이 J1을 맛볼 때 쓰는 U1은 출발 전에 선반으로 돌아온다.
- 실내 추격에서는 곰이 닫힌 J1을 오른쪽으로 가져간다. 이때 오른쪽의 N은 안쪽 회랑으로 이어진다. 녹색 빛의 X는 이후에 나온다.
- 성공 시 곰만 나무 뿌리 아래쪽 길로 빠지고 일벌은 위쪽 길을 달린다. 곰은 집에서 J1을 열고 먹는다.
- 실패 시 J1은 닫힌 채 회수 일벌을 따라 왕국 안으로 돌아간다. 다른 일벌은 X까지 곰을 안내한다. 곰은 빈손으로 문턱 밖에 선다.
- 무한모드에는 실내 회랑 원판과 반복 스트립을 사용할 수 있다. 진행 방향과 오브젝트 상태의 전체 기준은 [v5 연속성표](../../../../docs/art-planning/hive-story-continuity-v5.md)에 있다.
