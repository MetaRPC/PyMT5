# PyMT5의 Async (그리고 직접 sync로 만드는 방법)

> **PyMT5는 async 전용입니다.** `MT5Account`, `MT5Service`, `MT5Sugar`의 모든 메서드는 `await`하는 코루틴이며 — 동기 변형은 없습니다. 이 페이지는 *그 이유*를 설명하고, 프로젝트에 동기 인터페이스가 필요할 경우 async API를 직접 감싸는 방법을 보여줍니다.

---

## 왜 async인가?

SDK는 **gRPC**를 통해 터미널과 통신하며, 작업 부하는 거의 전적으로 네트워크 대기입니다. `asyncio`는 이 형태에 잘 맞습니다:

- **스트리밍은 연속적입니다.** tick, 트레이드 이벤트, 포지션 수익 업데이트가 끝없는 stream으로 도착합니다. async generator(`async for`)를 사용하면 단일 스레드가 그 stream을 처리하면서 이벤트 사이에 응답성을 유지합니다 — 업데이트마다 블로킹 호출을 하면 프로그램이 멈춥니다.
- **여러 호출이 겹칩니다.** 여러 심볼에 걸친 호가, 주문, 계좌 읽기를 차례대로 하는 대신 `asyncio.gather`로 동시에 발행할 수 있어 왕복 시간이 겹칩니다.
- **연결당 스레드가 없습니다.** 하나의 이벤트 루프가 스레드 풀 없이 수천 개의 진행 중인 호출을 멀티플렉싱하며, 이는 봇이나 서비스에 바람직한 방식입니다.
- **전송 계층과 일치합니다.** SDK는 `grpc.aio`(async gRPC) 위에 구축되어 있어, 처음부터 끝까지 하나의 일관된 실행 모델을 갖습니다.

그래서 SDK는 두 개의 병렬 API를 제공하는 대신 하나의 모델 — async — 에 전념합니다.

```python
summary = await service.get_account_summary()   # ✅ await 하세요
summary = service.get_account_summary()          # ❌ 이것은 코루틴 객체이며, 데이터가 아님
```

### 일반 스크립트에서 async 실행하기

프레임워크가 필요 없습니다 — 진입 코루틴을 `asyncio.run(...)`으로 감싸세요:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"잔고: {summary.balance}, Equity: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

Jupyter에서는 루프가 이미 실행 중이므로 셀에서 직접 `await`합니다.

---

## 동기 wrapper 직접 만들기

때로는 동기 코드에서 호출해야 *할 수밖에 없습니다* — 레거시 코드베이스, 동기 웹 프레임워크, 간단한 REPL 스크립트, 또는 블로킹 API를 노출해야 하는 라이브러리. PyMT5를 직접 감쌀 수 있으며, SDK가 이를 막지 않습니다.

### ⚠️ 호출마다 `asyncio.run()`을 쓰면 안 되는 이유

`asyncio.run()`은 매번 **새 이벤트 루프**를 만들고 이후에 닫습니다. SDK의 gRPC 채널은 생성된 루프에 바인딩되므로, 한 `asyncio.run()`에서 연결한 뒤 나중의 `asyncio.run()`에서 그 `account`를 재사용할 **수 없습니다** — 두 번째 호출은 다른 루프에서 실행되어 채널이 깨집니다.

따라서 `asyncio.run()`은 연결, 작업, 연결 해제를 한 번에 모두 처리하는 **단일 자기 완결형** 코루틴에만 적합합니다:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

def get_balance_once() -> float:
    async def _run():
        account = await create_and_connect_mt5(load_settings())
        try:
            return (await MT5Service(account).get_account_summary()).balance
        finally:
            await account.disconnect()
    return asyncio.run(_run())   # 연결 + 읽기 + 연결 해제, 한 번에

balance = get_balance_once()
```

### ✅ 재사용 가능한 패턴: 백그라운드 스레드의 영구 루프

한 번 연결한 뒤 **여러** 동기 호출을 하려면, 데몬 스레드에서 하나의 이벤트 루프를 실행하고 `run_coroutine_threadsafe`로 코루틴을 제출하세요. 연결을 포함한 모든 것이 그 하나의 루프에서 실행되므로 채널이 유효하게 유지됩니다:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """하나의 백그라운드 루프를 통해 동기 코드에서 async PyMT5 API를 구동합니다."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """코루틴을 백그라운드 루프에 제출하고 결과를 기다리며 블로킹합니다."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- 사용법: 동기처럼 보이지만, SDK는 내부적으로 async 유지 ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # 백그라운드 루프에서 연결
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # 블로킹 호출
print(f"잔고: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # 또 다른 블로킹 호출
print(f"개설됨 #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

각 `mt5.run(...)`은 코루틴이 끝날 때까지 블로킹하고 그 값을 반환합니다(또는 예외를 다시 발생시킵니다). 따라서 나머지 코드는 평범한 동기 코드일 수 있습니다.

### 언제 가치가 있고, 언제 없는가

- **가치 있음:** 일회성 스크립트, 동기 앱 내부의 글루 코드, 또는 `asyncio`를 사용하지 않는 동료에게 작은 블로킹 헬퍼를 제공하는 경우.
- **스트리밍에는 사용하지 마세요.** stream은 `async for` generator입니다. 이를 동기 facade로 강제하면 이벤트마다 호출자를 블로킹하게 되어 의미가 없어집니다. stream은 async 코드에서 소비하세요.
- **성능이 중요한 동시성에는 사용하지 마세요.** async의 이점은 호출을 겹치는 것인데, 동기 wrapper는 이를 다시 직렬화합니다. 처리량이 필요하면 async로 작성하세요.

---

## 요약

- SDK는 **async 전용**입니다 — 모든 것을 `await`하세요; 호출할 동기 메서드는 없습니다.
- 스크립트에서는 **`asyncio.run(main())`**으로 실행하고; async 앱이나 Jupyter 내부에서는 직접 `await`하세요.
- 블로킹 인터페이스가 필요하신가요? 직접 만드세요: 단일 자기 완결형 호출에는 `asyncio.run()`을, 한 번 연결해 여러 동기 호출을 하려면 **영구 백그라운드 루프 wrapper**(`run_coroutine_threadsafe`)를 사용하세요.
- **스트리밍과 고동시성 작업은 async로 유지하세요** — 그것이 이 모델의 목적입니다.

## 함께 보기

- [시작하기](GETTING_STARTED.md) — 설치 및 첫 연결.
- [gRPC 스트리밍](GRPC_STREAM_MANAGEMENT.md) — 구독, 취소, 재연결.
- [첫 프로젝트](Your_First_Project.md) — 완전한 실행 가능 스크립트.
