# 실시간 심볼 tick 스트리밍

> **요청:** 지정한 심볼의 실시간 tick 데이터를 구독합니다.

**API 정보:**

* **Python API:** `MT5Account.on_symbol_tick(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.SubscriptionService`
* **Proto 정의:** `OnSymbolTick` (`mt5-term-api-subscriptions.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.SubscriptionService`
* **메서드:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **저수준 클라이언트 (생성됨):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 핵심만

* **무엇인가.** 지정한 심볼의 실시간 가격 tick 스트림입니다.
* **왜 필요한가.** 실시간 가격을 모니터링하고, tick 기반 전략을 구현하고, 시장 움직임을 추적합니다.
* **고빈도.** 활발한 거래 중에는 초당 많은 업데이트를 생성할 수 있습니다.

---

## 🎯 목적

다음 용도로 사용합니다:

* 심볼의 실시간 가격 변화 모니터링
* tick 기반 거래 전략 구현
* 실시간 bid/ask spread 추적
* 실시간 가격 대시보드 구축
* 가격 움직임 즉시 감지
* 분석을 위한 tick 데이터 수집


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        지정한 심볼의 실시간 tick 데이터를 구독합니다.

        Yields:
            OnSymbolTickData: tick 데이터 응답의 async 스트림.
        """
```

**요청 메시지:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 입력

| 파라미터             | 유형                           | 설명                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | 구독할 심볼 이름 (예: ["EURUSD", "GBPUSD"])   |
| `cancellation_event` | `Optional[asyncio.Event]`      | 스트리밍을 취소하기 위한 이벤트 (선택)        |

---

## ⬆️ 출력 - Async 제너레이터

`OnSymbolTickData` 객체를 yield하는 async 제너레이터를 반환합니다.

**OnSymbolTickData 필드:**

| 필드                          | 유형                      | 설명                                 |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | Tick 데이터 (아래 참조)              |
| `terminal_instance_guid_id`   | `str`                     | 터미널 인스턴스 식별자               |

**MrpcSubscriptionMqlTick 필드:**

| 필드          | 유형                          | 설명                                     |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | 심볼 이름                                |
| `time`        | `google.protobuf.Timestamp`   | 마지막 가격 업데이트 시각                |
| `time_msc`    | `int64`                       | 마지막 가격 업데이트 시각 (밀리초)       |
| `bid`         | `float64`| 현재 Bid 가격                            |
| `ask`         | `float64`| 현재 Ask 가격                            |
| `last`        | `float64`| 마지막 체결 가격 (Last)                  |
| `volume`      | `uint64` | 현재 Last 가격의 볼륨                    |
| `volume_real` | `float64`| 현재 Last 가격의 볼륨 (실제)             |
| `flags`       | `uint32` | Tick flags (buy/sell 표시)               |


---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세한 설명을 보려면 다음을 참조하세요:
**[OnSymbolTick - 작동 방식](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 참고 및 팁

* **자동 재연결:** 모든 `MT5Account` 스트리밍 메서드는 `execute_stream_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호 기능을 내장하고 있습니다.
* **Async 제너레이터:** 이 메서드는 async 제너레이터를 반환합니다 - 데이터를 소비하려면 `async for`를 사용하세요.
* **여러 심볼:** 단일 스트림에서 여러 심볼을 구독할 수 있습니다.
* **취소:** `asyncio.Event`를 전달하고 `event.set()`을 호출하여 스트림을 정상적으로 중지하세요.
* **고빈도:** tick 스트림은 매우 고빈도일 수 있습니다 - 처리가 효율적인지 확인하세요.
* **리소스 관리:** 리소스를 해제하려면 완료 시 항상 스트림을 취소하세요.
* **오류 처리:** 오류는 예외로 발생합니다 - 오류 처리를 위해 try/except로 감싸세요.
* **UUID 처리:** 터미널 인스턴스 UUID는 제공하지 않으면 서버에서 자동으로 생성됩니다.
  명시적으로 제어하려면 (예: 스트리밍 시나리오에서) 생성자에 `id_=uuid4()`를 전달하세요.

---

## 🔗 사용 예제

### 1) EURUSD의 실시간 tick 모니터링

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # EURUSD tick 구독
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("tick 스트림 중지 중...")

    finally:
        await account.channel.close()

# 실행
asyncio.run(monitor_ticks())
```

### 2) 취소와 함께 여러 심볼 모니터링

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

    # 취소 이벤트 생성
    cancel_event = asyncio.Event()

    # 30초 후 중지
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\n스트림 중지 중...")

    try:
        # 자동 취소 task 시작
        cancel_task = asyncio.create_task(auto_cancel())

        # 여러 심볼 구독
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # 4자리 쌍의 경우

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) bid-ask spread 통계 추적

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # 통계 저장소
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # 60초 후 중지
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # 통계 출력
        print("\n=== Spread 통계 ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  수신된 tick: {len(spread_list)}")
            print(f"  평균 spread: {avg_spread * 10000:.1f} pips")
            print(f"  최소 spread: {min_spread * 10000:.1f} pips")
            print(f"  최대 spread: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) 가격 알림 시스템

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # 가격 알림 설정
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # 상한 임계값 확인
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f}이(가) "
                          f"{alerts[symbol]['above']:.5f} 초과")
                    triggered.add(alert_key)

            # 하한 임계값 확인
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f}이(가) "
                          f"{alerts[symbol]['below']:.5f} 미만")
                    triggered.add(alert_key)

            # 모든 알림이 트리거되면 중지
            if len(triggered) == len(alerts) * 2:
                print("\n모든 알림이 트리거됨. 중지 중...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) 실시간 tick을 CSV로 로깅

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    # 5분 후 중지
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # CSV 파일 열기
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # CSV에 쓰기
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"{tick_count}개 tick 로깅됨...")
                    csvfile.flush()  # 디스크로 flush

        await stop_task
        print(f"\n로깅된 총 tick: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) task를 사용한 동시 tick 모니터링

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """EURUSD tick 처리"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # 출력 조절

async def process_gbpusd_ticks(account):
    """GBPUSD tick 처리"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # 출력 조절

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
        # 여러 스트림을 동시에 실행
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\n스트림 중지 중...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 함께 보기

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - 현재 tick 스냅샷 가져오기 (일회성)
* [OnTrade](./on_trade.md) - 거래 이벤트 스트리밍
* [OnPositionProfit](./on_position_profit.md) - 포지션 수익 업데이트 스트리밍
