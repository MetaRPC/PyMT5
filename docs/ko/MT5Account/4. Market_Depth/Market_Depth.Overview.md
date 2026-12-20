# MT5Account - 시장 심도 - 개요

> Depth of Market (DOM) 데이터를 구독, 조회, 관리합니다: 호가창 모니터링, 유동성 분석, bid/ask 레벨 추적.

## 📁 여기에 들어 있는 것

### DOM 작업

* **[market_book_add](./market_book_add.md)** - 심볼의 DOM 업데이트를 구독합니다.
* **[market_book_get](./market_book_get.md)** - 현재 DOM 데이터를 조회합니다.
* **[market_book_release](./market_book_release.md)** - DOM 업데이트 구독을 해제합니다.

---

## 📚 단계별 튜토리얼

**참고:** 모든 DOM 작업은 async 메서드입니다. 자세한 예제는 각 메서드 페이지를 확인하세요.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - 구독 예제
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - DOM 분석 패턴
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - 리소스 정리 예제

---

## 🧭 쉬운 설명

* **market_book_add** -> Level 2 시장 데이터(호가창)를 **구독**합니다.
* **market_book_get** -> bid/ask 레벨이 포함된 현재 DOM 스냅샷을 **조회**합니다.
* **market_book_release** -> 완료되면 **구독을 해제**하고 리소스를 해제합니다.

> 경험칙: `market_book_add`로 **한 번 구독**하고, `market_book_get`으로 **반복해서 폴링**하고, `market_book_release`로 **정리**하세요.

---

## 빠른 선택

| 필요한 것...                                     | 사용                  | 반환                       | 주요 입력                            |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| DOM 업데이트 구독                                | `market_book_add`     | MarketBookAddData          | symbol                              |
| 현재 호가창 스냅샷 가져오기                       | `market_book_get`     | MarketBookGetData          | symbol                              |
| DOM 구독 해제                                    | `market_book_release` | MarketBookReleaseData      | symbol                              |
| bid/ask 유동성 분석                              | `market_book_get`     | MarketBookGetData          | symbol                              |
| 주문 흐름 모니터링                               | `market_book_get`     | MarketBookGetData          | symbol (루프 내)                    |
| 지지/저항 레벨 찾기                              | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ 상호 참조 및 주의 사항

* **브로커 지원:** 모든 브로커가 DOM 데이터를 제공하지는 않습니다 - 브로커에 확인하세요.
* **구독 필요:** `market_book_get` 전에 반드시 `market_book_add`를 호출해야 합니다.
* **심볼 선택 필요:** 구독하기 전에 심볼이 Market Watch에 있는지 확인하세요.
* **항상 해제:** 완료되면 리소스를 해제하기 위해 `market_book_release`를 호출하세요.
* **빈 데이터:** DOM 데이터가 없거나 구독되지 않은 경우 빈 목록을 반환합니다.
* **async 메서드:** 모든 DOM 작업은 async입니다 - `await`를 사용하세요.
* **자동 재연결:** 모든 메서드는 `execute_with_reconnect`를 통한 재연결 기능을 내장하고 있습니다.
* **심볼별 기준:** 각 심볼을 개별적으로 구독/구독 해제하세요.
* **Type enum:** `MrpcMqlBookInfo`에서 type 0과 2 = SELL 주문, type 1과 3 = BUY 주문입니다.
* **Volume 필드:** `volume`(int64) 대신 `volume_real`(double)을 사용하세요.
* **실시간 데이터:** DOM은 실시간으로 업데이트됩니다. 모니터링을 위해 `market_book_get`을 반복해서 호출하세요.

---

## 🟢 최소 스니펫

```python
import asyncio
from MetaRpcMT5 import MT5Account

# DOM 구독
async def subscribe_dom():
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
        # EURUSD DOM 구독
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] EURUSD DOM 구독됨")
        else:
            print(f"[FAILED] 구독할 수 없음")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# DOM 데이터 가져오기
async def get_dom():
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
        # 먼저 구독
        await account.market_book_add("EURUSD")

        # DOM 스냅샷 가져오기
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD에 {len(dom_data.mql_book_infos)}개 레벨이 있습니다")

        for entry in dom_data.mql_book_infos[:5]:  # 처음 5개 표시
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Vol: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# DOM 구독 해제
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
        # 구독
        await account.market_book_add("EURUSD")

        # 분석 수행...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)}개 레벨")

        # 완료되면 구독 해제
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] DOM 해제됨")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# 완전한 DOM 워크플로
async def dom_workflow():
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

    try:
        # 1. DOM 구독
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] {symbol}에 구독할 수 없음")
            return

        print(f"[1] {symbol} DOM 구독됨")

        # 2. 10초간 DOM 모니터링
        print(f"[2] DOM 모니터링 중...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # 유동성 계산
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] 레벨: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. 구독 해제
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM이 성공적으로 해제됨")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# bid/ask spread 분석
async def analyze_spread():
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

        # 구독하고 DOM 가져오기
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # buy 주문과 sell 주문 분리
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Best Bid: {best_bid.price:.5f}")
            print(f"  Best Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # 정리
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# 여러 심볼 모니터링
async def monitor_multiple_symbols():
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
        # 모든 심볼 구독
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol}")

        # 모든 심볼 모니터링
        print("\n[MONITORING] 모든 심볼의 DOM:")

        for _ in range(5):  # 5회 반복 모니터링
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} 레벨: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # 모든 심볼 구독 해제
        print("\n[RELEASING] 모든 구독...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# 자동 정리를 위한 컨텍스트 매니저
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """자동 DOM 구독 정리를 위한 컨텍스트 매니저"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"{symbol} DOM 구독 실패")
        yield
    finally:
        await account.market_book_release(symbol)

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
        # 종료 시 DOM이 자동으로 해제됨
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)}개 레벨")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# 주요 유동성 레벨 찾기
async def find_key_levels():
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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # 상위 5개 볼륨 레벨 찾기
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[주요 레벨] {symbol} - 상위 5개 볼륨 레벨:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # 정리
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 함께 보기

* **심볼:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - 구독하기 전에 심볼을 Market Watch에 추가
* **가격:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - 현재 tick 가격 가져오기
* **스트리밍:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - 실시간 tick 스트림
