# PyMT5 시작하기

> **빠른 설정 및 개요** - PyMT5(MetaTrader 5용 Python)로 몇 분 만에 트레이딩 자동화를 시작하세요.

---

## 🎯 PyMT5란?

**PyMT5**는 고성능 **gRPC**를 통해 **MetaTrader 5** 터미널과 상호작용하기 위한 산업용 등급의 타입 안전(type-safe) Python 클라이언트 라이브러리입니다. 복잡한 C++ DLL wrapper를 제거하고 직접적이고 안정적인 프로그래밍 방식 트레이딩을 제공합니다.

자유롭게 조합할 수 있는 **세 개의 레이어**로 구성되어 있습니다:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — 원시 gRPC, protobuf 입출력, 완전한 제어.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — 타입이 지정된 객체, 단순한 인자.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — 한 줄 헬퍼.

이들이 어떻게 맞물리는지는 [프로젝트 맵](PROJECT_MAP.md)을 참고하세요.

### 🌟 주요 장점

-  **높은 처리량**: 밀리초 미만의 가격 tick과 트레이드 실행을 위한 네이티브 gRPC 스트리밍.
-  **3계층 아키텍처**: 저수준 gRPC(`MT5Account`), 타입이 지정된 wrapper 메서드(`MT5Service`), 고수준 편의 기능(`MT5Sugar`).
-  **복원력 있는 연결**: 자동 재연결, 지수 백오프, 투명한 채널 복구.
-  **완전한 커버리지**: 세 개의 레이어에 걸쳐 제공되는 완전한 MT5 터미널 API — 계좌, 시장 데이터, 트레이딩, 실시간 스트리밍.

---

## 📦 설치 및 다운로드

PyMT5를 사용하는 두 가지 방법 — **미리 만들어 둔 프로젝트**를 가져가거나, **protobuf stubs만** 가져가서 직접 클라이언트를 구축하세요.

### 1 · 우리 프로젝트 가져가기 (권장)

우리가 구축한 모든 것: 세 개의 레이어(`MT5Sugar` / `MT5Service` / `MT5Account`), 타입이 지정된 wrapper, 생성된 stubs — 모두 서로 연결되어 있습니다. 3계층 SDK는 **저장소에 함께** 제공되므로, 저장소를 클론한 뒤 `package/`에서 저수준 클라이언트를 설치하세요:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # MetaRpcMT5 설치 (MT5Account + protobuf stubs)
python examples/read_account.py     # 읽기 전용 첫 실행
```

이렇게 하면 설치된 `MetaRpcMT5` 패키지에서 `MT5Account`(저수준)를 얻고, **여기에 더해** `MT5Service`와 `MT5Sugar`(`src/pymt5/`의 중간/고수준 레이어), 그리고 실행 가능한 `examples/`를 얻습니다.

> 🎓 **처음이신가요? 전체 저장소부터 시작하세요(위의 `git clone`).** 가장 좋은 진입 방법입니다: **세 개의 레이어**를 나란히(`MT5Account` → `MT5Service` → `MT5Sugar`) 얻고, 각 레이어 위에 작성되어 실행하고 읽어 볼 수 있는 **미리 만들어진 예제**를 얻습니다. 먼저 이 방식으로 SDK를 익히세요 — 익숙해진 뒤에야 원시 proto로 직접 구축하는 것(아래 옵션 2)을 고려하세요.

> 두 가지 import 표기 모두 동작합니다: `from MetaRpcMT5 import MT5Account`와 `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · proto만 가져가서 직접 구축하기 (원시 gRPC)

**고급 사용자용 — SDK를 익힌 뒤에.** 우리 레이어를 건너뛰고 생성된 stubs에서 직접 gateway와 통신하세요. stubs는 **`package/MetaRpcMT5/`** 폴더(`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py`, 그리고 helpers)에 제공됩니다.

**`package/` 폴더만 다운로드하세요**(저장소 전체가 아니라) — 예를 들어:

```bash
# A) 가장 빠름 — 하위 폴더만 가져오기 (git 기록 없음)
npx degit MetaRPC/PyMT5/package package

# B) 순수 git — package/만 sparse-checkout
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

그런 다음 그 옆에 gRPC + protobuf 런타임을 설치하세요:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

원시 **`.proto`** 소스(다른 언어나 버전용으로 stubs를 재생성하려면)는 **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*에 있습니다.

> ⚠️ **stubs는 독립적이지 않습니다 — 개별 파일이 아니라 `package/MetaRpcMT5/` 폴더 전체를 가져가세요.** 각 `*_pb2.py`는 형제 파일들과 `helpers/` 하위 폴더를 교차 import 합니다. 이 경로는 **3계층 SDK 없이 원시 gRPC**를 제공합니다 — [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)를 참고하세요.

---

## 🔑 API 키 및 인증

MetaRPC 프로덕션 엔드포인트(`mt5.mrpc.pro:443`)에 연결하려면 API 키가 필요합니다:

1. **가입**: [https://mrpc.pro/signup](https://mrpc.pro/signup)에서 무료로 계정을 만드세요.
2. **API 키 생성**: [https://mrpc.pro/my](https://mrpc.pro/my)의 MetaRPC Portal 대시보드에서 **API Keys**로 이동해 개인 API 토큰을 생성하고 복사하세요.
3. **연결 구성**: 연결 설정에서 API 키/토큰을 서버 주소(`mt5.mrpc.pro:443`)와 함께 전달하세요 — 또는 코드에 하드코딩하는 대신 `MRPC_API_KEY` 환경 변수를 설정하세요.

> 💡 **`TRIAL` / 키 없음.** 아직 계정이 없으신가요? 처음 둘러볼 때는 리터럴 값 `TRIAL`을 키로 전달해 연결하세요. 가입 시 무료로 받는 본인 키는 일반적인 사용을 위한 것입니다.

또한 MT5 **demo** 계좌(로그인 / 비밀번호 / 서버, 예: `MetaQuotes-Demo`)가 필요합니다 — 계좌를 만들려면 [초보자를 위한 MT5](MT5_For_Beginners.md)를 참고하세요($1에 원클릭, 또는 MT5 터미널을 통해 무료).

### 🆔 세션 ID는 자동입니다

`GetId`를 호출하거나 `id` 헤더를 제공할 필요가 전혀 없습니다. `Connect` / `ConnectEx` 시 서버가 터미널 세션 GUID(`terminalInstanceGuid`)를 생성하고, SDK가 이를 — `APIKey`와 함께 — 이후의 모든 요청과 stream에 자동으로 첨부합니다.

---

## 🔌 연결 및 계좌 읽기

연결하고 읽는 데는 저수준 클라이언트만 있으면 됩니다:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"잔고: {summary.account_balance}, Equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 첫 거래 (demo)

demo 계좌에서 한 줄로 트레이딩하려면 계좌를 **Sugar**로 감싸세요:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # 소량의 demo 포지션
print("열림 #", ticket)
await sugar.close_position(ticket)
```

트레이딩 헬퍼는 브로커가 거부하면 예외를 발생시킵니다 — `try/except`로 감싸세요. [반환 코드 및 오류 모델](RETURN_CODES_REFERENCE.md)을 참고하세요.

---

## 🪜 한 단계 아래 레이어로 내려가기

Sugar는 Service를 감싸고 Service는 Account를 감쌉니다 — 상위 레이어가 노출하지 않는 것이 필요할 때마다 하위 레이어로 내려가세요:

```python
service = sugar.service          # MT5Service — 타입이 지정된 객체
account = service.get_account()  # MT5Account — 원시 protobuf

quote = await service.get_symbol_tick("EURUSD")   # 타입이 지정된 tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # 원시 protobuf *Data
```

---

## 🗺️ 문서 로드맵

PyMT5를 최대한 활용하려면 다음 권장 읽기 순서를 따르세요:

1.  **[첫 프로젝트](Your_First_Project.md)** - 10분 만에 동작하는 프로젝트를 만들고 실행합니다.
2.  **[프로젝트 맵](PROJECT_MAP.md)** - 3개의 아키텍처 레이어와 상호작용 흐름을 이해합니다.
3.  **[용어집](GLOSSARY.md)** - MetaTrader 5와 알고리즘 트레이딩의 필수 용어.
4.  **[초보자를 위한 MT5](MT5_For_Beginners.md)** - 단계별 터미널 설정 및 demo 계좌 가이드.
5.  **[gRPC 스트리밍](GRPC_STREAM_MANAGEMENT.md)** - tick, 트레이드, DOM, 포지션 업데이트를 구독합니다.
6.  **[반환 코드](RETURN_CODES_REFERENCE.md)** - 브로커 및 gateway 반환 코드의 완전한 레퍼런스.
7.  **[SDK 생태계](SDK_Ecosystem.md)** - PyMT5가 **Trade Copier**([PyCopier](https://github.com/MetaRPC/PyCopier))와 함께 여러 계좌에 걸쳐 거래를 복제하는 방법.
