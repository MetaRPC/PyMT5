# 🗺️ PyMT5 프로젝트 맵

> 전체 프로젝트를 주석이 달린 하나의 트리로, 링크와 함께 제공합니다. **링크는 섹션 *개요*를 가리키며, 개별 메서드 페이지를 가리키지 않습니다** — 개요를 열어 그 메서드로 파고드세요.

---

## 🧱 세 개의 레이어

PyMT5는 세 개의 분리된 레이어로 구축됩니다. 여러분의 코드는 어느 수준에서든 진입할 수 있습니다.

| 레이어 | 소스 | 역할 | 개요 |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Service 위의 편의 기능: 리스크 기반 크기 조정, 가격/볼륨 정규화, point 오프셋 헬퍼, 일괄 청산/취소. | [MT5Sugar 개요](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | 타입이 지정된 facade: 바로 사용할 수 있는 Python 데이터를 반환하는 깔끔한 시그니처(원시 proto 없음). 대부분의 코드가 사용. | [MT5Service 개요](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | 저수준 gRPC: proto 요청/응답, 연결/세션, 자동 재연결, 스트리밍. 나머지 모든 것이 이 위에 구축됨. | [MT5Account 개요](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Your code  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 저장소 트리

- **`PyMT5/`** — 저장소 루트 (예제/데모 프로젝트; SDK 자체는 import 가능한 `pymt5` 패키지)
  - **`src/pymt5/`** — `import`하는 패키지
    - `mt5_service.py` — **레이어 2** 소스 → [MT5Service 개요](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — **레이어 3** 소스 → [MT5Sugar 개요](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — 저수준 gRPC 레이어
    - `mt5_account.py` — **레이어 1** 소스 → [MT5Account 개요](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, 연결 및 재시도 헬퍼
    - `*_pb2.py` / `*_pb2_grpc.py` — 생성된 gRPC / protobuf stubs (원시 계약)
  - **`examples/`** — 실행 가능한 데모(번호가 매겨진 메뉴), `main.py`에서 실행
    - `main.py` — 대화형 메뉴 / CLI 러너 → [시작하기](GETTING_STARTED.md)
    - **`0_common/`** — 공유 헬퍼(`demo_helpers.py`, `progress_bar.py`) + `settings.json`(MT5 자격 증명) · protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [MT5Account 개요](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [MT5Service 개요](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [MT5Sugar 개요](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Strategies 개요](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — 이 문서 사이트 (아래 맵 참고)
  - **`tests/`** — 단위 테스트
  - `mkdocs.yml` — 문서 사이트 구성 · `.github/workflows/` — CI

---

## 📚 문서 트리

- **`docs/`**
  - [홈](../index.md) — 랜딩 페이지
  - **`All_Guides/`** — 가이드 모음 (시작하기, 첫 프로젝트, 용어집, Sync vs Async, gRPC 스트리밍, ENUM, 반환 코드 등); 왼쪽 내비게이션이나 [문서 사이트](https://metarpc.github.io/PyMT5/)에서 탐색
  - **`MT5Account/`** — 저수준 gRPC 문서 → [개요](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(내부에 메서드별 페이지)*
  - **`MT5Service/`** — 타입이 지정된 facade 문서 → [개요](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(내부에 메서드별 페이지)*
  - **`MT5Sugar/`** — 편의 API 문서 → [개요](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(내부에 메서드별 페이지)*
  - **`Strategies/`** — 다섯 개의 오케스트레이터 → [개요](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(내부에 전략별 페이지)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — 에셋 및 테마

> `MT5Account/`, `MT5Service/`, `MT5Sugar/`, `Strategies/` 폴더에는 메서드별 / 전략별 페이지가 들어 있습니다. 이 맵은 설계상 각 폴더의 **개요**만 링크합니다 — 각 개요가 자체 상세 페이지로의 인덱스입니다.

---

## 🎯 어떤 레이어를 사용해야 할까?

- **대부분의 트레이딩 앱 → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** 리스크 크기 조정과 자동 정규화가 off-quote 및 잘못된 볼륨 거부로부터 보호합니다.
- **커스텀 실행 → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** 크기 조정/정규화를 직접 관리할 때 사용하는 타입이 지정된 호출.
- **프로토콜 수준 제어 → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** 원시 proto 구조와 stream.
