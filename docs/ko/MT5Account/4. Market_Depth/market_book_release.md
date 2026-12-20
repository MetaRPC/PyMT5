# 시장 심도 구독 해제

> **요청:** 심볼의 Depth of Market (호가창) 업데이트 구독을 해제합니다.

**API 정보:**

* **Python API:** `MT5Account.market_book_release(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.MarketInfo`
* **Proto 정의:** `MarketBookRelease` (`mt5-term-api-market-info.proto`에 정의됨)
* **이 메서드의 enum:** 0개 (단순 boolean 결과)

### RPC

* **서비스:** `mt5_term_api.MarketInfo`
* **메서드:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **저수준 클라이언트 (생성됨):** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        심볼의 Depth of Market (DOM)을 닫고 업데이트 구독을 해제합니다.

        Returns:
            MarketBookReleaseData: 구독 해제 결과.
        """
```

**요청 메시지:**

```protobuf
MarketBookReleaseRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 입력

| 파라미터             | 유형                           | 설명                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | 심볼 이름 (예: "EURUSD")                      |
| `deadline`           | `Optional[datetime]`           | 작업의 기한 (선택)                            |
| `cancellation_event` | `Optional[asyncio.Event]`      | 요청을 취소하기 위한 이벤트 (선택)            |

---

## ⬆️ 출력

`MarketBookReleaseData` 객체를 반환합니다.

**MarketBookReleaseData 필드:**

| 필드                   | 유형   | 설명                                 |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | 구독 해제에 성공하면 True            |

---

## 💬 핵심만

* **무엇인가.** 심볼의 Level 2 시장 데이터(호가창) 구독을 해제합니다.
* **왜 필요한가.** 더 이상 필요 없을 때 리소스를 정리하고 DOM 업데이트 수신을 중지합니다.
* **모범 사례.** DOM 모니터링이 끝나면 리소스를 해제하기 위해 항상 호출하세요.

---

## 🎯 목적

다음 용도로 사용합니다:

* DOM 업데이트 구독 해제
* 시스템 리소스 해제
* DOM 분석 후 정리
* 시장 심도 모니터링 중지
* 구독 수명 주기 관리
* 대역폭 사용 감소

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세한 설명을 보려면 다음을 참조하세요:
**[MarketBookRelease - 작동 방식](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 참고 및 팁

* **자동 재연결:** 모든 `MT5Account` 메서드는 `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호 기능을 내장하고 있습니다.
* **리소스 정리:** DOM 모니터링이 끝나면 항상 이것을 호출하세요.
* **구독되지 않았어도 오류 없음:** 현재 구독되어 있지 않아도 안전하게 호출할 수 있습니다.
* **심볼별 기준:** 각 심볼을 개별적으로 해제해야 합니다.
* **add와 짝:** 모든 `market_book_add`에는 대응하는 `market_book_release`가 있어야 합니다.
* **세션 정리:** 구독은 명시적으로 해제하거나 세션이 끝날 때까지 유지됩니다.
* **성공 확인:** 항상 `closed_successfully == True`를 확인하세요.

---

## 🔗 사용 예제

### 1) 기본 구독 해제

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def unsubscribe_dom():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # DOM 구독
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] {symbol} DOM")

        # 분석 수행...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)}개 DOM 레벨")

        # 완료되면 구독 해제
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] {symbol} DOM 해제됨")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) 컨텍스트 매니저 패턴

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """자동 DOM 구독 정리를 위한 컨텍스트 매니저"""
    try:
        # 구독
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"{symbol} DOM 구독 실패")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        # 종료 시 항상 해제
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async with dom_subscription(account, "EURUSD"):
            # 여기서 DOM이 활성 상태
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)}개 DOM 레벨")
        # 여기서 DOM이 자동으로 해제됨

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) 여러 심볼 해제

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # 여러 심볼 구독
        print("[SUBSCRIBING] 여러 심볼에 구독 중...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} 구독됨")

        # 분석 수행...
        await asyncio.sleep(5)

        # 모든 심볼 해제
        print("\n[RELEASING] 모든 구독...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} 해제됨")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) 오류 처리 및 정리

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"
    subscribed = False

    try:
        # 구독
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] {symbol} 구독 실패")
            return

        subscribed = True
        print(f"[SUBSCRIBED] {symbol} DOM")

        # 분석 수행
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)}개 레벨")

    except ApiExceptionMT5 as e:
        print(f"[API 오류] {e}")

    except Exception as e:
        print(f"[ERROR] 예기치 않은 오류: {e}")

    finally:
        # 구독되어 있으면 항상 정리
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] {symbol} DOM이 성공적으로 해제됨")
                else:
                    print(f"[WARNING] {symbol} DOM 해제 실패")
            except Exception as e:
                print(f"[정리 오류] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) 구독 매니저 클래스

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """추적과 함께 DOM 구독"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (전체: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] {symbol}을(를) 구독할 수 없음")
            return False

    async def unsubscribe(self, symbol: str):
        """DOM 구독 해제"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol}이(가) 활성 구독에 없음")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (남은 수: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] {symbol} 구독을 해제할 수 없음")
            return False

    async def release_all(self):
        """모든 활성 구독 해제"""
        print(f"[RELEASING] 전체 {len(self.active_subscriptions)}개 구독...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] 모든 구독 해제됨")

    def list_active(self):
        """모든 활성 구독 나열"""
        return list(self.active_subscriptions)

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    manager = DOMSubscriptionManager(account)

    try:
        # 여러 심볼 구독
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] 구독: {manager.list_active()}")

        # 분석 수행...
        await asyncio.sleep(5)

        # 특정 심볼 해제
        await manager.unsubscribe("GBPUSD")

        # 남은 모두 해제
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) 임시 DOM 스냅샷 헬퍼

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    자동 정리와 함께 빠른 DOM 스냅샷을 가져오는 헬퍼 함수.
    구독 -> 데이터 가져오기 -> 해제
    """
    try:
        # 구독
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] {symbol} 구독 실패")
            return None

        # DOM 데이터 가져오기
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # 항상 해제
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] 정리 오류: {e}")

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[SNAPSHOT] {symbol} DOM 가져오는 중...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  레벨: {len(dom_data.mql_book_infos)}")
                print(f"  BUY 볼륨: {buy_volume:.2f} lots")
                print(f"  SELL 볼륨: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # 스냅샷 간 짧은 일시정지

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 함께 보기

* [MarketBookAdd](./market_book_add.md) - DOM 업데이트 구독
* [MarketBookGet](./market_book_get.md) - DOM 데이터 가져오기
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Market Watch 심볼 관리
