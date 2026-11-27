# Muse Dash 2 gameplay study

Status: working reference for Rhythm Dodge redesign. This document separates public-source facts, visible reference observations, and our own design proposals. It is not a claim that Rhythm Dodge should copy Muse Dash 2 one-for-one.

The dated first-pass review at the end records the user's latest control clarification and the in-chase pickup requirement. The earlier control notes document the previous interpretation.

## Sources reviewed

1. [Muse Dash 2 Steam page](https://store.steampowered.com/app/4839390/Muse_Dash_2/) — official public description of the two-lane rhythm action.
2. [Game*Spark BitSummit PUNCH hands-on and interview](https://www.gamespark.jp/article/2026/05/23/166813.html) — hands-on report; the demo is explicitly an in-development build.
3. [4Gamer BitSummit interview with the producer](https://www.4gamer.net/games/004/G100415/20260525026/) — producer's description of the input and chart-design principles; screenshots were provided from developer video material.
4. [BitSummit gameplay capture](https://www.youtube.com/watch?v=2d2wYZiyKeA) — short play clip. It is not enough on its own to infer a complete boss lifecycle.
5. [Official Muse Dash 2 site](https://md2.peropero.net/en/) — official project page.

## What the public sources support

- The Steam description says players hit enemies in rhythm and switch between two lanes to dodge obstacles or collect rewards.
- The BitSummit hands-on describes four physical buttons grouped by upper/lower lane, and says some objects cause damage on contact and need to be avoided by switching lanes.
- The producer says the basic input remains tap/hold. The sequel's stated chart changes include new chart gimmicks, a new scoring system, and branching paths. A curved long note still uses a simple hold; a teleport object can branch the chart.
- The BitSummit demo was still in development. Details visible in a demo should be treated as examples, not final product specifications.
- The public interview text does **not** specify a full boss-entry animation or a reusable boss-phase script. Do not invent those as verified facts.

## Visual observations to preserve in our reference notes

- Read the playfield as a side-on runner: player stays on the left, the active stage and threats occupy the right, and lane/beat information belongs on the same playfield plane.
- A boss should be part of the stage's enemy space and rhythm sequence. Do not place the queen as a HUD ornament above the playfield and drop her vertically into the scene. Her entrance should travel through the horizontal world plane, be telegraphed in the lanes, and connect directly to the incoming chart/hazards.
- Use the boss's body pose, lane occupancy, and approach motion as the cue. Keep important instructions and timing cues away from the note paths.
- The previous implementation's floating/top-entry queen was an unsupported invention and does not match the user's reference. Treat it as rejected.

The previous bullets are design observations and the user's correction, not claims made in the written sources. Before changing the boss again, inspect the reference clip's boss scene or use a user-approved reference capture if the publicly accessible clip does not show it clearly.

## Rhythm Dodge implications (proposals to review)

### Boss staging

1. Normal play continues into a short, readable warning phrase; ordinary spawning then yields to the boss chart.
2. The queen enters horizontally from the right at the same visual scale/depth as other hazards, settles at the far-right edge, and signals attacks with lane-aligned wind-up poses.
3. Each attack is a chart event with one clear target time and a visible approach path. Build pressure through denser but still readable alternating-lane patterns; do not add an unrelated top-down hazard plane.
4. The final attack may cover both lanes only if it introduces a clearly taught dodge action with a valid success route. Do not represent an impossible pair of ordinary hazards as the final challenge.
5. After the last attack, show a horizontal pass-by/near-miss and return to normal play. The reward follows successful completion; the queen is not a stationary target to mash.

Exact number of phases, attack types, timing windows, damage, and rewards remain implementation decisions to discuss with the gameplay and art sessions.

### Core input and scoring decision (reviewed with code and art sessions)

The current model gives timing grades for moving away from an approaching hazard, but a player already in the safe lane can survive without a rhythmic action and receive no score. That makes the rhythm/avoidance relationship feel inconsistent.

The three sessions compared:

- **A. Grade each threat pass:** switching to the safe lane is the active dodge; grade its timing at the threat's pass. A player already safe receives a distinct low-value/passive-clear result so survival is never confused with a scored dodge.
- **B. Make each chart beat an explicit lane decision:** patterns intentionally require a safe-lane change or a short return, with enough spacing to stay feasible. Every accepted beat has a player action, rather than rewarding idle safety.
- **C. Separate survival and rhythm score:** lane choice decides damage/survival, while a single rhythm input scores the beat. This is clearer in some respects but adds a control and may move too far from the simple two-lane premise.

**Temporary implementation direction: B, beat-led lane changes.** Keep D/K as upper/lower lane selection. Chart phrases intentionally alternate between lane changes, same-lane holds, and rests. The player may move early and survive; that is a valid safe pass, but it awards no rhythmic dodge points. A correctly timed, charted lane change earns the existing grade-based score and one combo increment. A safe pass neither raises nor breaks the combo. Actual collision resets combo and applies damage. Resolve one score opportunity per threat so returning to the danger lane and dodging again cannot reroll its grade. Long swarms grade the initial move against the lead contact time and award once only after the tail passes safely; returning into the swarm before its tail causes one collision.

This was chosen over resetting combo on every early dodge: that rule would punish the player's successful survival and could make rhythmic scoring feel mandatory. The remaining risk is that safe passes can preserve a high multiplier. Track rhythmic dodges separately from safe passes and test whether a player can maximize score by waiting safely for only easy chart changes. If so, adjust phrase layout and scoring weights before adding a combo penalty.

The existing judgment thresholds are calibration starting points, not verified final timings. The code session noted the current lead-contact offsets of roughly 83/222/444 ms; at 120 BPM the widest is nearly a beat. Compare a clearly signaled chart change against actual collision time before retaining these values, and ensure an early input cannot score on the next threat.

### Boss staging decision (Rhythm Dodge proposal, not a Muse Dash 2 fact)

Keep the queen on the horizontal playfield plane. She enters from the right at the same height as the attack lane, winds up there, and her body, telegraph, and actual contact path all point to the same lane. A short escort phrase can use worker bees and lane changes. End with one or two readable horizontal charges with a safe-lane response; avoid a simultaneous two-lane D+K requirement in the first version because it removes the established escape route and introduces a one-off control. If a final two-step dodge is needed, use a time-separated change/rest/change phrase. Do not display a queen floating as a HUD ornament or dropping vertically from above.

Only the screen-space observations from the BitSummit reference (boss/vehicle on the right playfield and lane-based targets reaching a left contact point) were reported by the art session. The exact queen phases above are our design, not verified Muse Dash 2 mechanics.

### Cutscene and pause controls

- Cutscenes autoplay. Show only `ESC로 건너뛰기` as the skip hint; remove Next, Previous, and autoplay controls.
- In a cutscene, Space pauses or resumes autoplay while preserving the remaining time. Esc skips the sequence. The existing gameplay pause function retains its behavior.
- Guard against key repeat or autoplay/skip races causing the next state to advance twice.

### Validation before tuning

- Compare the current phrase and a beat-led phrase with the same art, BPM, and scoring weights.
- Test wait-in-safe-lane, unconditional alternation, early dodge, timed dodge, a swarm-tail return, and collision.
- Before results appear, ask a first-time player to identify which threat they dodged and why they got points or only a safe pass.
- For the queen, hide explanatory text and check whether the first telegraph alone reveals the threatened lane and when to move.
- Check one short sequence of rhythmic dodge → safe pass → rhythmic dodge → collision. Expected combo: 1 → 1 → 2 → 0.
- Check that the swarm only awards once after its tail and that switching back into it cannot reroll score.

## Session controls / interaction notes

- Cutscenes progress automatically; show a brief hint that Esc skips the sequence. Do not display Next/Skip buttons.
- Space pauses or resumes the cutscene timer. Esc skips the cutscene. Retain the existing gameplay pause function.
- Keep automatic comic progression from firing twice after Esc, a mode change, or a result transition.

## Review checklist before implementation

- Boss stays on the horizontal playfield plane; entrance and attack paths align with visible lanes.
- Every boss attack has a readable anticipation, approach, contact, and recovery beat.
- No attack closes every escape route unless a new, taught action is deliberately required.
- Score is granted for understandable rhythmic action; passive safe-lane survival has an explicit rule.
- Controls fit the intended player skill and can be learned from the screen without reading dense instructions.
- Preserve pause, story exit, endless mode, and lives/reward limits unless the design sessions explicitly resolve a conflict.

## 2026-11-18 · 1차 진단 보완

현재 코드는 박자 신호와 접촉 기준 채점이 같은 위험물에 묶여 있지만, 신호는 접촉 약 60ms 전에 나오는 반면 채점창은 최대 약 444ms 전에 열린다. Chrome에서 신호를 감지한 직후 키 이벤트를 보내면 최고 등급이 나왔으나, 사람이 소리와 화면을 보고 박자에 맞춰 누르기 쉬운지는 확인하지 않았다. 같은 레인 통과 두 건을 재현했을 때 회피 점수는 0점인데 곰 앞에 `안전 통과` 카드 두 장이 동시에 보였다.

- 비교안은 입력 박자와 접촉을 구분해 채점하는 방식, 안전 통과에 낮은 기본점을 한 번 주는 방식, 접촉 효과는 즉시 보여주되 점수 숫자는 구절 끝에 요약하는 방식이다. 같은 채보에서 무입력·이른 이동·박자 이동을 비교한다.
- 벌떼 끝 점선은 Canvas의 세로선과 `setLineDash([5, 4])`로 만들어진다. 사용자 요청은 세로 표식의 제거다. 마지막 벌과 점유 띠로 끝이 읽히는지 확인하고 꼬리 판정은 유지한다.
- 사용자 정정에 따라 **Space는 컷신 자동 넘김의 일시정지·재개**다. 남은 체류 시간을 보존한다. 컷신은 자동으로 진행하고 이전·다음·자동 버튼을 두지 않는다. Esc는 컷신을 건너뛰며, 기존 게임 일시정지 버튼의 기능은 변경 대상이 아니다.

### 추격 중 획득물

사용자는 보스와 별개로 도망치는 동안 드물게 등장하는 획득물을 원한다. 아이템은 위협 자동 회피에 딸려오는 점수가 아니라 **평소 안전한 진행 경로를 벗어나 아이템 쪽으로 옮길 이유**를 준다. 현재 게임에는 레인 획득물이 없으며 보스 통과의 자동 1,000점·체력 1칸은 별도 보상이다.

| 등장 방식 | 장점 | 위험과 첫 검증안 |
| --- | --- | --- |
| 안전한 후보 구절마다 낮은 확률 | 무한 모드에서 반복 플레이에 변화가 생긴다. | 여러 개가 몰리거나 보스 전까지 하나도 안 나올 수 있다. 회복과 점수 총량이 운에 좌우되므로 최소 간격과 상한을 함께 시험해야 한다. |
| 보스 사이 고정 슬롯·상한 | 횟수와 기회를 예상할 수 있어 입력·점수의 영향을 비교하기 쉽다. | 같은 위치가 반복되면 외워서 먹게 된다. **첫 검증은 보스 전 최대 1개, 안전한 후보 슬롯 중에서만 위치와 종류를 변주**하는 안을 권한다. 해당 슬롯이 없으면 보충 생성하지 않는다. |

- 아이템을 처음 보여줄 때 반대 길에 선택 지점을 두고 이후 위치를 바꾸지 않는다. 접점에 아이템이 닿을 때 곰이 그 길에 있으면 한 번 획득해 즉시 적용한다. 예고를 보고 일찍 이동해도 된다. 박자에 맞춘 접근을 유도한다면 별도 아이템 박자를 예고하며, 일반 회피 등급이나 콤보에 중복 반영하지 않는다.
- 벌떼가 끝나기 전에 위험 레인으로 돌아오게 하는 자리, 이동 도중 직전 공격과 충돌하는 자리, 복귀 시간이 부족한 자리는 제외한다. 같은 시각과 이동 경로에 위험물이 없는 **선택 가능한 쉼**을 사용하고, 그대로 달려도 다음 구절을 안전하게 맞을 수 있게 한다. 보스 예고·공격 중에는 일반 획득물을 배치하지 않는다.
- **회복**은 체력이 낮을 때 경로를 바꿀 이유가 가장 분명하다. 체력 상한은 현행대로 두고, 만피 수집을 점수로 전환하지 않는다. **점수**는 체력이 충분해도 이동할 이유를 준다. 회피 점수와 구분해 집계하고 콤보 배율은 적용하지 않는다. 둘을 먼저 비교한다.
- **무적+속도**는 짧은 특수 구절에 적합하지만, 수집 순간 이미 보이는 공격의 도착 시각이나 BPM을 바꾸면 박자 신뢰가 깨진다. 적용 시작을 다음 구절 경계로 예고하고, 무적은 중첩·갱신하지 않으며 무적으로 넘긴 접촉에 회피 등급을 주지 않는 안을 시험한다. 먼저 일반 회복·점수의 역할을 확인한 뒤 투입한다.
- 화면에서는 획득물 모양과 활성 효과를 작게 표시하고 자세한 점수 내역은 결과에서 확인한다. 보스 보상은 별도 횟수와 점수 항목으로 관리한다. 같은 수집물에 보스 자동 보상을 겹치거나, 보스 보상으로 추격 중 배치를 대체하지 않는다.

고정 슬롯과 낮은 확률 중 어느 쪽이 유리한지, 실제 이동·복귀와 효과 강도가 적절한지는 아직 검증하지 않았다. 이번 1차 진단은 설계 기록이며 게임 코드와 에셋은 변경하지 않았다.

## 2026-11-18 · 2·3차 UX 교차 검토

- 코드 세션의 Chrome 재현에서 안내음과 키 강조는 접촉 약 61ms 전, 자동 입력은 약 51ms 전에 발생해 최고 등급을 받았다. 채점창은 조건이 맞을 때 최대 약 444ms 전에 시작한다. 자동 입력의 성공으로 초보자의 반응 시간을 판단할 수 없다. 플레이어가 준비할 수 있는 시각 예고를 먼저 주고, 실제 이동 박자에 짧은 입력 신호를 맞춘 뒤, 위험 통과에서 결과를 확정하는 안을 검증한다. 첫 예고 간격은 한 박자부터 시험한다.
- 1차에 기록한 무점수 안전 통과 안을 보완한다. 안전 통과는 낮은 고정 기본점과 콤보 유지, 타이밍 회피는 기본점과 등급 보너스 및 콤보 +1, 피격은 해당 위험의 보상 없이 콤보 초기화다. 배율은 등급 보너스에만 적용한다. 같은 위험의 왕복 입력으로 등급을 갱신하지 않고, 벌떼는 선두 기준으로 입력을 평가한 뒤 꼬리까지 안전했을 때 기본점과 보너스를 한 번 확정한다.
- 판정선에는 작은 체크나 등급 아이콘을 짧게 남기고, 상단에는 지급점과 등급을 표시하는 슬롯을 하나 둔다. 일반 안전 통과는 HUD의 점수만 갱신한다. 피격과 타이밍 회피가 연달아 발생해도 개별 지급 처리는 보존한다. 벌떼 끝의 짙은 세로선과 밝은 점선을 함께 걷고 마지막 벌과 점유 띠의 끝으로 위험 종료를 표시한다.
- 첫 획득물 검증은 보스 전 최대 1개의 회복으로 시작한다. 두 레인이 열린 휴지 구절에서 예고 시점의 반대 레인으로 고정한다. 직전 벌떼의 꼬리, 획득 접점, 다음 위협의 첫 유효 전환을 순서대로 검사한다. 그대로 달리는 경로와 획득 뒤 복귀 경로가 모두 성립하는 후보 중 하나를 고르고, 후보가 없으면 생성하지 않는다. 낮은 독립 확률보다 횟수 상한을 우선한다. 보스의 자동 점수와 회복은 별도다.
- 이해도 검증에서는 처음 하는 플레이어에게 어느 신호에 맞춰 움직였는지, 미리 피한 점수와 박자 회피 점수가 왜 달랐는지, 벌떼를 지나 보상이 뜨는 순간을 설명해 달라고 한다. 아이템 테스트에서는 체력이 낮을 때와 가득 찼을 때 같은 구절을 보여주고, 어느 레인에서 어떻게 먹는지, 건너뛰어도 안전한지, 먹은 뒤 다음 벌을 피할 수 있는지를 행동 전에 묻는다. 실제 플레이로 결과를 확인한 뒤 수치와 배치 간격을 확정한다.

## 2026-11-18 · 입력 박자와 추격 중 회복 구현

- 이전 구현의 61ms 직전 신호와 최대 444ms 접촉 기준 창을 분리했다. 이동 목적지를 입력 박자 한 박 전부터 예고하고, 입력 박자에서 키 표시와 같은 게임 시계의 강조음을 함께 발동한다. 키다운은 입력 박자와 비교하고 위험은 그 박자 140ms 뒤에 판정한다. 등급 창 ±35/70/100ms는 시작값이다. 구절의 기존 최소 위험 간격 360ms와 꼬리 이후 간격을 유지한다. 0/좁은 기울기의 경우에도 마디 경계를 지난 프레임의 남은 시간을 BPM 시계에 반영한다.
- 안전 통과 기본점 20점은 배율에서 제외하고, 박자 회피에는 보너스 80/180/280점과 콤보 +1을 준다. 일반 피격은 기존 피해와 콤보 초기화가 적용되며 해당 위험을 통과한 점수가 없다. 위험 레인에서 처음 빠져나간 입력만 채점할 수 있다. 벌떼는 꼬리가 통과할 때 한 번 지급한다. 화면 속 텍스트 카드는 상단 슬롯으로 옮겼고, 기본점은 고정 합계에 표시한다. 양방향 오차를 다루므로 GRAZE의 한글 문구는 ‘박자 스침’으로 바꿨다. 벌떼 끝의 두 세로 획을 제거했다.
- 추격 중 회복은 별도 아이템이다. 보스 구간당 최대 하나를 예약하고, 가능한 박자 슬롯 안에서 위치를 변주한다. 실제 예고 시점에 곰의 반대 레인으로 고정하고, 접점 통과 시 체력 한 칸을 회복한다. 앞선 위험 종료, 다음 입력창과의 복귀 여유, 각 위험과 56 논리 픽셀 이상 분리되는지를 확인한 뒤 배치한다. 위험물과 같은 속도로 이동해 접근 중 앞뒤 위험 사이의 거리도 일정하다. 오프닝 첫 회복 후보를 위해 첫 구절의 마지막 쉼을 3.5박으로 잡았다. 기존 보스의 자동 점수·회복은 별도 유지한다. 점수 아이템은 회복과 레인 선택을 먼저 비교한 뒤, 무적+속도는 이미 보이는 위험의 접촉 시각을 보존할 수 있는 구절을 마련한 뒤 추가 검토한다. 둘은 이번에 구현하지 않았다.
- 컷신 Space는 현재 컷의 경과 시간을 보존해 자동 재생을 멈추거나 재개한다. Esc는 컷신만 건너뛴다. 플레이의 일시정지 버튼은 기존 기능을 유지한다.

**실행 확인** · Chrome의 로컬 파일에서 자연 채보 첫 두 전환을 브라우저 키 이벤트로 입력했다. D/K 예고는 입력 박자 약 0.48초/0.50초 전, Web Audio 강조음 요청은 박자 약 +1ms/+4ms, 키다운은 약 +13ms/+59ms였다. PHANTOM 300점과 DODGE 200점이 지급됐다. 제어 재현에서 배율 적용·무입력 통과 기본점·피격 초기화, 연속 통과 카드 제거, 벌떼 한 번 채점과 중도 복귀, 회복 수집·상한·중첩 후보 거부를 확인했다. 320px 렌더에서 회복과 표식 없는 벌떼 끝을 확인했다. 컷신 Space가 약 917ms 경과 시점을 보존했고 재개와 스킵이 동작했다. 인라인 JavaScript 문법과 `git diff --check`도 통과했다.

**미검증** · 사람이 물리 키보드와 실제 오디오 출력에 맞춰 누를 때의 지연과 난이도, 초보자 이해도, 배율을 유지하며 쉬운 위험만 고르는 전략의 점수 우위, 장시간 고속 밸런스 및 실제 모바일 기기. 위 창·기본점·아이템 여유는 테스트 출발값이다.

## 2026-11-19 · 추격 아이템 세 종류 검증

위 11월 18일 구현 기록은 회복만 있던 단계다. 이후 공유된 `index.html`에 점수와 무적·가속이 연결됐으며, 아래 결과는 11월 19일에 현재 파일을 다시 실행해 얻었다.

- 추격 구간에서 첫 안전 슬롯을 찾았을 때 한 번만 65% 확률을 판정하며, 보스 구간당 최대 하나를 예약한다. 종류의 가중치는 회복·점수·무적 가속 순서로 4:3:2다. 획득은 아이템 레인의 접점을 지나야 하며, 보스 보상과 별도다.
- 회복은 체력 한 칸을 복원하고 상한은 3칸이다. 점수형은 콤보 배율과 순찰 보너스에 영향을 주지 않는 100점을 지급한다. 무적·가속은 3초간 곰의 레인 이동과 달리기 모션을 1.65배로 빠르게 한다. 노트 이동과 BPM은 종전 시계를 사용한다. 무적으로 넘긴 접촉은 피해와 회피 점수를 내지 않으며, 위험 레인에서 벌떼가 남아 있는 동안 무적이 끝나면 피해가 한 번 적용된다.

**실행 확인** · Chrome에서 로컬 파일을 열고, 시드 대신 테스트용 난수 값을 고정해 실제 채보가 배치한 세 종류를 D/K 브라우저 키 이벤트로 각각 수집했다. 지정 레인을 지나지 않으면 수집되지 않는 경우, 보스 구간당 한 개, 구간 종료 후 상한 재설정, 65% 경계, 4:3:2 가중치, 이전 벌떼·다음 입력창·보스 예고와 겹치는 후보 거부, 회복 상한을 재현했다. 가속 적용 전후의 동일 노트를 45프레임 비교해 목표 시각·실제 접촉 처리 프레임·BPM·이동 속도·위치가 같고 피해만 달라지는 것을 확인했다. 인라인 JavaScript 문법과 `git diff --check`를 통과했다.

**미검증** · 장시간 실플레이에서의 평균 출현 빈도와 가중치 체감, 실제 모바일 기기, 물리 키보드로 플레이한 전체 완주와 밸런스.

## 2026-11-19 · HP, 접촉 영역, 여왕벌 마지막 공격

### 확인한 사실과 설계 근거

- 현행 변경 전 Chrome 재현에서 일시정지 리스너는 플레이 도중 정상 동작했다. 메뉴에서는 활성처럼 보이는 버튼이 상태 검사에서 반환했고, 320×568에서는 171px 패널 안에 241px 내용이 들어가 패널의 재개 버튼이 첫 화면 아래로 밀렸다.
- 변경 전에는 키 입력 즉시 선택 레인이 바뀌고 화면 속 곰은 약 70ms 동안 이동했다. 접촉 판정은 벌의 예정 시각에 선택 레인을 읽었다. 체력은 6 반칸, 여왕벌은 폭 68px의 단일 레인 돌진이었다.
- MDN은 2D 충돌 영역을 단순한 도형으로 나타내는 방법과 AABB·원 충돌을 설명한다. Godot의 Area2D는 CollisionShape2D 등으로 영역을 정의해 진입·이탈·겹침을 감지한다. 이 문서는 이미지와 판정 영역을 분리하는 참고 근거다. 아래 수치와 D+K 조작은 코드·아트 3차 검토에서 정한 Rhythm Dodge 규칙이다. [MDN 2D 충돌 검출](https://developer.mozilla.org/en-US/docs/Games/Techniques/2D_collision_detection) · [Godot Area2D](https://docs.godotengine.org/en/stable/classes/class_area2d.html) · [Godot CollisionShape2D](https://docs.godotengine.org/en/stable/classes/class_collisionshape2d.html)

### 3차 합의와 적용

- 기존 일시정지 핸들러를 유지했다. 메뉴에서는 버튼을 비활성화하고 일시정지 중 상세 정보만 스크롤하도록 했다. 3초 재개 카운트다운 및 컷신 전용 Space·Esc 동작은 유지했다.
- 800×450 논리 좌표에서 곰 40×48, 일벌 36×22, 숫벌 44×30, 여왕벌 64×40의 몸통 영역을 사용한다. 곰의 몸이 가운데를 넘을 때 충돌 레인을 하나만 바꾼다. 일반 공격의 앞끝이 곰에 닿는 순간은 기존 예약 접촉 시각에 고정하며, 벌떼는 이전 프레임과 현재 프레임 사이에서 몸통과 공격이 접촉하는지 검사한다. 꼬리 통과는 벌떼 영역이 몸통을 벗어나는 시점이다. 기존 입력 박자와 점수 판정창은 유지했다. `?hitboxes=1`에서만 충돌 영역과 접촉선을 표시한다.
- HP는 0~100이며 활성 시간에 초당 0.4를 소모한다. 일반·보스 피해는 각각 33⅓·50, 보스 클리어는 기존 점수에 더해 33⅓을 한 번 회복한다. 상한은 100이다. HP가 더 일찍 0이 되면 실패하고, 마지막 회피 성공과 정확히 같은 시각에 0이 된다면 그 클리어의 회복을 우선한다. 이전 단계에서 도입한 일반 회복 픽업을 제거하고 점수와 무적·가속만 유지했다.
- 여왕벌 두 포즈의 표시 폭은 96px로 설정했다. 일벌은 60px, 숫벌은 68px다. 마지막 돌진만 두 레인에 예고하는 공격 한 건이다. 접촉 240ms 전부터 서로 다른 D/K의 새 키다운을 받고, 첫 키를 유지한 상태에서 두 번째가 80ms 이내에 오면 몸을 낮춘다. 미리 누른 키와 반복 입력은 인정하지 않는다. 일시정지·포커스 이탈 시 미완성 입력은 폐기한다.

**실행 확인** · Chrome 로컬 파일에서 메뉴 비활성, 320×568 재개 버튼, 카운트다운, 컷신 키 동작, 일시정지 중 HP 보존, HP 0과 보스 회복의 시각 경계를 확인했다. 일반 공격의 느린 프레임 교차, 몸통 이동 전후, 벌떼 꼬리 직전·직후 복귀와 무적 종료, 높은 속도에서 기존 박자 300점, 두 픽업 종류, 디버그 표시 켜기·끄기, 벌 세 종류의 렌더 폭을 확인했다. Chrome 키 이벤트로 D→K와 K→D 성공, 한 키와 미리 누른 키 실패, 일시정지·포커스 이탈로 미완성 입력 제거, 클리어 회복 상한과 단일 지급을 확인했다. 인라인 JavaScript 문법과 `git diff --check`를 실행했다.

**미검증** · 물리 키보드의 동시 입력 인식 및 초보자 안내 이해도, 실제 모바일 기기, 최종 히트박스 미세 조정, 장시간 HP 소모율과 반복 보스 밸런스. 위 치수·HP 소모율·키 입력 창은 첫 검증값이다.

## 2026-11-19 · 코드·아트 3차 교차 검토와 추격 개선

- **공개 자료.** 공식 Steam 설명으로 확인한 관련 조작은 리듬에 맞춰 적을 치고 두 레인을 오가며 위험을 피하거나 보상을 얻는 것이다. 앞서 기록한 BitSummit 영상 관찰에는 오른쪽에서 들어오는 위험과 플레이필드 오른쪽의 보스형 기체가 보인다. 공개 자료로 호위대를 직접 발사하는 정확한 보스 패턴은 확인하지 못했다. 여왕벌의 수평 등장, 호위대 발사, 최종 두 레인 돌진은 그 화면 배치를 참고한 Rhythm Dodge 설계다. [Steam 공식 소개](https://store.steampowered.com/app/4839390/Muse_Dash_2/) · [BitSummit 플레이 영상](https://www.youtube.com/watch?v=2d2wYZiyKeA&t=297s)
- **곰.** 1차에서 착지 뒤 달리기 위상이 끊기는 원인을 확인하고, 2차에서 레인 전환과 착지의 연결을 검토했다. 3차 합의로 빈손과 J1 모두 기존 네 장과 장당 85ms를 유지했다. 전환에는 짧은 블렌드와 기울기를 적용하고, 착지 뒤에는 실제 접지 발에 맞는 `run-01`에서 달리기를 재개한다. 기본 레인 이동 70ms와 즉시 입력은 유지했다. 기존 프레임으로 연결을 개선할 수 있고 새 이미지의 발·봉제선·J1 일관성을 다시 맞추는 비용이 있어 달리기 중간 장은 추가하지 않았다. 여왕벌 전용 빈손·J1 포즈는 확정본이 없으므로 기존 `dodge-tuck`을 사용한다. D+K 성공 즉시 웅크리고, 접촉을 지난 뒤 `dodge-land`를 거쳐 복귀한다.
- **호위와 판정.** 여왕벌은 기존 2초 경고 초반에 오른쪽에서 들어와 호위 두 단계 동안 오른쪽에 머문다. 차트 등록과 예고는 기존 진입점을 기준으로 계산하고, 호위 그림의 발사 시각은 여왕벌 앞에서 별도로 역산한다. 롱노트는 발사점에서 아직 나오지 않은 부분을 가린다. 기존 목표 박자, 입력·머리·꼬리 접촉, 호위 순서와 보스 성공·실패 규칙을 유지했다. 최종 공격만 두 레인에 한 번 적용되며, D+K는 접촉 약 0.4초 전 안내하고 입력 창에서 강조한다. 일반 ±35/70/100ms, 입력→접촉 140ms, 보스 입력 240ms·두 키 간격 80ms는 유지했다. 실제 입력 측정 없이 이를 바꾸면 새 모션·예고와 타이밍 효과를 함께 바꾸게 되므로 재조정은 보류한다.
- **아이템·점수.** 점수와 무적·가속만 사용한다. 일반 회복 아이템은 이전 사용자 결정대로 제외한다. 안전 슬롯이 있는 보스 간 구간에만 출현 확률을 65%에서 80%로 올렸으며, 최대 한 개·노출 0.62초·복귀 여유를 유지했다. 별 토큰과 방패를 다른 외곽으로 약 44px에 그렸고, 등장 레인 강조와 HUD 이름·획득 알림을 추가했다. HUD에는 총점과 리듬 보너스 배율을 따로 표시하고, 판정 슬롯에는 한 번의 판정과 실제 지급점만 표시한다. 결과 상세에서 판정별 기본 보너스를 명시했다.
- **밀도.** 속도 1×→4×에서 일반 패턴 후 휴지는 800→650ms, 일반 위험 종료 후 다음 접촉 하한은 500→360ms로 부드럽게 줄인다. 오프닝 구절과 패턴 가중치, 기존 BPM·이동 속도 상승과 호위의 360ms 하한을 유지했다. 높은 속도에서 BPM 증가와 간격 축소가 겹칠 때의 체감 난이도는 추가 조정 과제다.

**실행 확인** · Chrome에서 빈손·J1의 전환·접지 복귀와 기존 보스 회피 포즈, 320px HUD, 두 아이템의 구분·획득·건너뛰기 및 안전 슬롯·확률 경계를 확인했다. 경고→일벌→숫벌→최종 돌진까지 진행해 호위 9개를 확인했다. 16ms·83ms 프레임 간격의 동등 차트에서 호위 목표·입력·머리·꼬리 시각, 발사 전 숨김과 벌떼 클리핑을 확인했다. D+K 양방향 성공 및 80/81ms 경계, 일반 등급 경계와 140ms 접촉 득점을 확인했다. 같은 전환 패턴의 1×·2×·4×·6× 시뮬레이션에서 360ms 미만 간격은 없었다. 인라인 JavaScript 문법과 `git diff --check`도 확인했다.

**미검증** · 물리 키보드와 실제 오디오에 맞춘 입력, 실제 모바일 기기, 장시간 출현 체감과 BPM·밀도 합산 난이도, 미확정 여왕벌 전용 회피 PNG.

## 2026-11-26 · 일반 위험물 통과 효과

- **공식 설명** · 두 레인 사이로 이동해 위험물을 피하거나 보상을 얻는다. [Steam 소개](https://store.steampowered.com/app/4839390/Muse_Dash_2/)
- **이전 실기 관찰** · BitSummit 기록에는 오른쪽에서 들어오는 위험물이 왼쪽 플레이어와 같은 화면 평면의 레인에 닿는 구도가 남아 있다. 이번 변경에서 영상 프레임을 새로 판독하지 않았다. [BitSummit 실기 영상](https://www.youtube.com/watch?v=2d2wYZiyKeA)
- **Rhythm Dodge 적용** · 플레이어를 따라가는 대각 점선을 제거했다. 입력에는 기존 전환과 한 번의 착지를 사용한다. 일반 벌 또는 벌떼의 꼬리가 접촉점을 통과하면, 곰이 비운 레인에 짧은 펠트 돌풍을 한 번 표시한다. 이미 안전한 레인에서는 같은 효과를 약 3분의 2 크기로 그린다. 표시 시간은 140ms이며, 벌·곰·판정원보다 뒤에 놓인다.
