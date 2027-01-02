# dsh-drill-script-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

## 개요

`dsh-drill-script-check`는 안전 관리자와 비상 훈련 담당자를 위한 DeepSeek Harness(DSH) 오프라인 읽기 전용 점검 플러그인입니다. JSON 또는 YAML 형식의 비상 훈련 시나리오(헤더 + 단계별 행)를 읽어 기본 규칙 팩 `rules/drill-script-check.yaml`(`DR-001`–`DR-008`)으로 훈련 단계·시나리오 내용, 지휘자, 대응 등급 허용 목록, 필요 자원, 단계별 소요 시간 합계, 핵심 판단 기준, 단계 번호 고유성 및 헤더 항목을 검사하여 행·열 단위의 차이 목록을 출력합니다.

![dsh-drill-script-check 도구 카드](docs/assets/dsh-drill-script-check-tool-card-2026-12-13.png)

## 빠른 시작

### 1. 플러그인 설치

```bash
dsh plugin --profile <name> add dsh-drill-script-check
```

### 2. 오프라인 빠른 검증 실행

기본 제공 샘플 `samples/quickstart/input/DR-001-unsafe.json`으로 오프라인 검증을 실행합니다:

```bash
node samples/quickstart/run.mjs
```

예상 요약 출력: `drill_script_check: 1 issue(s) — error 0, warn 1, info 0`(`skipped: 2`).

![빠른 시작 실행 스크린샷](docs/assets/quickstart.png)

### 3. DSH 세션에서 호출

DeepSeek Harness 대화창에 다음을 입력합니다:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 핵심 기능

- **8개 구성 가능한 훈련 시나리오 규칙(`DR-001`–`DR-008`)**: 단계/시나리오 누락, 지휘자 지정, 기관 정의 대응 등급(`DR-003`), 실행 단계 자원(`DR-004`), 단계별 소요 시간 합계와 헤더 총시간 대조(`DR-005`), 핵심 판단 기준, 단계 번호 고유성, 헤더 선언을 점검합니다.
- **데이터 기반 규칙 팩**: 모든 규칙과 임계값이 `rules/drill-script-check.yaml`에 정의되어 TypeScript를 수정하지 않고 기관 양식에 맞출 수 있습니다.
- **투명한 `skipped` 보고**: `DR-003`(기본 `values` 비어 있음) 등 미구성 규칙은 조용히 통과시키지 않고 `skipped[]`에 기록합니다.
- **원본 열 이름 유지**: 중·영문 열 별칭을 대소문자·기호 무관하게 매칭하고 보고서에서 원본 열 이름을 그대로 가리킵니다.

## 작동 방식

![dsh-drill-script-check 워크플로 다이어그램](docs/assets/dsh-drill-script-check-flow-v5-light.svg)

1. `file` 경로 또는 인라인 `material`에서 JSON/YAML 비상 훈련 시나리오의 헤더와 단계 행을 읽기 전용으로 파싱합니다.
2. 원본 열 이름을 보존한 채 11개 표준 필드(헤더 3개 + 단계 8개)로 정규화합니다.
3. `DR-001`–`DR-008`을 순차 실행하며 `DR-005`에서 각 행의 `durationMin` 합계와 헤더 `totalDurationMin`을 비교해 `issues[]`와 `skipped[]`를 생성합니다.
4. `markdown` 보고서, `reportJson`, `summary` 집계를 반환합니다.

## 명령, 도구 및 UI

DeepSeek Harness에 읽기 전용(`R0`) 도구 1개를 등록합니다:

| 도구 이름 | 권한 등급 | 주요 역할 |
| --- | --- | --- |
| `drill_script_check` | `R0`(읽기 전용) | 로컬 JSON/YAML 비상 훈련 시나리오를 읽어 행 단위 차이 보고서와 집계 출력 |

전체 도구 파라미터, 필드 매핑 및 8개 규칙 옵션은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 설정

주요 플러그인 설정 항목은 다음과 같습니다:

| 설정 항목 | 유형 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/drill-script-check.yaml` | 플러그인 루트 기준 YAML 규칙 팩 경로 |
| `disabledRules` | `string[]` | `[]` | 비활성화할 규칙 ID 목록(`skipped`에 기록) |
| `onlyRules` | `string[]` | `[]` | 실행할 규칙 ID 허용 목록(비우면 전체 실행) |
| `skipNotes` | `string` | `""` | 각 `skipped` 사유에 추가할 기관 메모 |
| `timeoutMs` | `number` | `120000` | 협력적 타임아웃 예산(밀리초) |

규칙별 파라미터(`DR-003`의 `values`, `DR-005`의 `tolerance`, `DR-008`의 `fields`)는 [docs/configuration.md](docs/configuration.md)에서 확인하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **읽기 전용 및 오프라인**: 지정된 파일이나 인라인 텍스트만 읽으며 디스크 쓰기, 네트워크 통신, 외부 모델 호출을 수행하지 않습니다.
- **시나리오 내부 차이만 보고**: 비상 조치의 적절성, 자원의 충분성, 시간 배분이나 대응 등급의 타당성은 판정하지 않으며 최종 판단은 안전 검토자에게 있습니다.
- **기관별 대응 등급 구성 필요**: `DR-003`은 기본 `values`가 비어 있어 `skipped`로 보고되며, 기관 등급 목록을 채우면 활성화됩니다.
- **조건부 자원 요구**: `DR-004`는 `script` 열이 채워진 행에서만 `resource` 열을 요구합니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 호환)
- **Node.js**: `^24.22.3 || >=26.13.1` (순수 ESM)

## 확장 및 고급 사용법

- **기관 대응 등급 설정**: `rules/drill-script-check.yaml`을 복사해 `DR-003`의 `values`를 채우고 `rulesFile`로 지정하세요.
- **자동화용 JSON 출력**: `node samples/quickstart/run.mjs --json`으로 CI 파이프라인용 JSON 요약을 출력할 수 있습니다.
- **제거**: `dsh plugin --profile <name> remove dsh-drill-script-check`를 실행하세요.

## FAQ

**1. 대응 등급을 적었는데도 `DR-003`이 `skipped`로 나오는 이유는 무엇인가요?**
`DR-003`의 `values`가 기본적으로 비어 있어 기관의 등급 체계를 임의로 가정하지 않기 때문입니다. `values`를 설정하면 활성화됩니다.

**2. 한 훈련 단계를 여러 동작 행으로 나눌 때 번호가 중복되면 오류가 나나요?**
네. `DR-007`은 단계 집계와 시간 합계 왜곡을 막기 위해 `stepNo` 고유성을 요구합니다. 행마다 고유 번호를 부여하세요.

**3. `DR-005`에서 소요 시간 합계 불일치가 발생하는 흔한 원인은 무엇인가요?**
단계 누락, 개별 행의 `durationMin` 오입력, 또는 헤더 `totalDurationMin` 미갱신(기본 허용 오차 `0.01`)이 대표적입니다.

## 생태계 및 상호운용성

PerryLink DSH 플러그인 제품군에 속하며 독립적인 `drill_script_check` 도구만 등록합니다. `dsh-emergency-plan`, `dsh-hidden-risk-map`, `dsh-safety-brief-check` 등과 함께 사용할 수 있습니다. 전체 플러그인 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, `check:lockfile`을 순서대로 실행합니다.

본 프로젝트는 [Apache-2.0](LICENSE) 라이선스로 배포됩니다.
