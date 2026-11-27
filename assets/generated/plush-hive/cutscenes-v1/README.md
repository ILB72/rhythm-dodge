# 벌 왕국 컷신 일러스트 v1

[로딩 순서와 설명을 담은 매니페스트](manifest.json)

개별 컷은 1600×900 PNG다. 800×450 뷰포트에서 16:9 전체가 보이게 표시한다. 파일에는 대사, 말풍선, 진행 번호가 없으므로 필요할 때 게임 UI에서 표시한다.

| 분기 | 개별 컷 | 재생 순서 |
|---|---:|---|
| `opening/` | 7 | 잘못 들어선 E1 → 같은 기둥에서 길 잃음 → 창고 발견 → 첫맛 → 먹다가 발각 → J1을 닫고 U1 반환 → 왕국 안쪽 N으로 달림 |
| `success/` | 4 | X를 넘어 탈출 → 나무뿌리 쪽에서 벌 따돌림 → 집에 도착 → 러그에서 꿀을 맛봄 |
| `failure/` | 3 | 실내에서 일벌에게 제지됨 → J1을 돌려주고 X로 안내받음 → 빈손으로 안전하게 문턱 밖으로 나감 |

## 코드 연결

`manifest.json`의 `groups.opening`, `groups.success`, `groups.failure` 배열을 순서대로 사용한다. 각 항목의 `file`은 이 매니페스트가 있는 폴더 기준이다. 프로젝트 루트에서 읽는 페이지에서는 `artRoot + file`로 해석한다. `alt`는 그림 설명이고 `title`은 선택적 오버레이 제목이다. `suggestedHoldMs`는 연출 참고값이며 다음 버튼 사용 시 기다릴 필요가 없다. `index.html`을 `file://`로 직접 실행해야 한다면 배열을 스크립트에 포함하는 방식도 가능하다.

- 마지막 오프닝 컷에서는 곰과 닫힌 J1이 오른쪽을 향한다. 이후 N 안쪽에서 게임이 시작한다.
- 성공은 X의 안쪽 도달 뒤 실행한다. 첫 컷의 실내 문턱을 받아 바깥쪽의 같은 문틀과 고사리로 넘어간다.
- 실패 직전에는 실제 레인과 회랑을 짧게 유지한 뒤 제지 컷을 연다. 제지 일러스트는 대표 회랑 구도다. 회수 일벌이 닫힌 J1을 받아 안쪽으로 돌아가고, 곰은 빈손으로 밖에 선다.

## 검토 이미지

- 러프 구도 [오프닝](review/opening-rough.png) · [성공](review/success-rough.png) · [실패](review/failure-rough.png)
- 최종 컷 모아보기 [오프닝](review/opening-final.png) · [성공](review/success-final-v5.png) · [실패](review/failure-final.png)
- 800×450 표시 샘플 [실내 추격](review/opening-at-800.png) · [숲에서 따돌리기](review/success-at-800-v5.png) · [꿀병 회수](review/failure-at-800.png)
- [숲 컷 v4·v5 비교](review/forest-foot-v4-v5.png). v5는 앞쪽 뿌리의 원래 윤곽을 복원하고, 곰의 하체를 몸통 안쪽으로 접어 가린다.
- [현재 숲 컷 v7](success/02-lose-bees-at-root-v7.png) · [v6·v7 자세 비교](review/forest-crouch-v6-v7.png). v7은 원래 뿌리 뒤에서 가까운 허벅지와 먼 허벅지가 겹치는 자세를 보여준다.

`review/`는 비교·검토 자료다. 재생 이미지는 각 분기 폴더에 있다.
