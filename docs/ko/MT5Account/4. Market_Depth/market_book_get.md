# 시장 심도 데이터 가져오기

> **요청:** 구독한 심볼의 현재 Depth of Market (호가창) 데이터를 조회합니다.

**API 정보:**

* **Python API:** `MT5Account.market_book_get(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.MarketInfo`
* **Proto 정의:** `MarketBookGet` (`mt5-term-api-market-info.proto`에 정의됨)
* **이 메서드의 enum:** 4개 상수를 가진 1개 enum (출력 1개)

### RPC

* **서비스:** `mt5_term_api.MarketInfo`
* **메서드:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **저수준 클라이언트 (생성됨):** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        심볼의 현재 Depth of Market (DOM) 데이터를 가져옵니다.

        Returns:
            MarketBookGetData: 심볼 DOM의 book 항목 목록.
        """
```

**요청 메시지:**

```protobuf
MarketBookGetRequest {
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

`MarketBookGetData` 객체를 반환합니다.

**MarketBookGetData 필드:**

| 필드                   | 유형                     | 설명                                 |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | 호가창 항목 목록                     |

**MrpcMqlBookInfo 필드:**

| 필드                   | 유형      | 설명                                 |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | 주문 유형 (enum)                    |
| `price`                | `double`  | 가격 레벨                            |
| `volume`               | `int64`   | 볼륨, lots 단위 (레거시)             |
| `volume_real`          | `double`  | 실제 볼륨, lots 단위                 |

---

## 🧱 관련 enum (proto)

### `BookType`

`MrpcMqlBookInfo`에서 호가창 항목 유형을 나타내는 데 사용됩니다.

| 상수 이름               | 값    | 설명                                 |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | Sell 주문                            |
| `BOOK_TYPE_BUY`         | 1     | Buy 주문                             |
| `BOOK_TYPE_SELL_MARKET` | 2     | 시장가 Sell 주문                     |
| `BOOK_TYPE_BUY_MARKET`  | 3     | 시장가 Buy 주문                      |

**사용법:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# enum 값 접근
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 핵심만

* **무엇인가.** 심볼의 현재 Level 2 시장 데이터(호가창)를 조회합니다.
* **왜 필요한가.** 시장 심도, bid/ask 유동성, 주문 흐름을 분석합니다.
* **구독 필요.** 먼저 `market_book_add`를 호출해야 합니다.

---

## 🎯 목적

다음 용도로 사용합니다:

* 현재 DOM 스냅샷 가져오기
* bid/ask 유동성 레벨 분석
* 호가창 심도 모니터링
* 지지/저항 구간 식별
* 가격 레벨별 볼륨 계산
* 대형 주문 감지 (iceberg 감지)
* 시장 미시구조 분석

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세한 설명을 보려면 다음을 참조하세요:
**[MarketBookGet - 작동 방식](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 참고 및 팁

* **자동 재연결:** 모든 `MT5Account` 메서드는 `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호 기능을 내장하고 있습니다.
* **구독 필요:** 이 메서드 전에 반드시 `market_book_add`를 호출해야 합니다.
* **빈 데이터:** DOM 데이터가 없으면 빈 목록을 반환합니다.
* **브로커 지원:** 모든 브로커가 DOM 데이터를 제공하지는 않습니다.
* **실시간 스냅샷:** 요청 시점의 현재 상태를 반환합니다.
* **Volume 필드:** `volume`(int64) 대신 `volume_real`(double)을 사용하세요.
* **가격 레벨:** 가격 기준으로 정렬됩니다 (best bid/ask가 먼저).

---

## 🔗 사용 예제

### 1) 현재 DOM 데이터 가져오기

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # 먼저 DOM 구독
        await account.market_book_add("EURUSD")

        # DOM 데이터 가져오기
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD 시장 심도:")
        print(f"전체 레벨: {len(dom_data.mql_book_infos)}\n")

        print(f"{'유형':<10} {'가격':<15} {'볼륨':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # 처음 10개 레벨 표시
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) bid/ask spread 분석

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

        if not dom_data.mql_book_infos:
            print(f"[WARNING] {symbol}에 사용 가능한 DOM 데이터 없음")
            return

        # buy 주문과 sell 주문 분리
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD 분석] {symbol}")
            print(f"  Best Bid: {best_bid.price:.5f} (볼륨: {best_bid.volume_real:.2f})")
            print(f"  Best Ask: {best_ask.price:.5f} (볼륨: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) 총 유동성 계산

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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

        # 측별 총 볼륨 계산
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  전체 DOM 레벨: {len(dom_data.mql_book_infos)}")
        print(f"  BUY 측 볼륨: {buy_volume:.2f} lots")
        print(f"  SELL 측 볼륨: {sell_volume:.2f} lots")
        print(f"  총 볼륨: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] 강한 BUY 측 유동성")
            elif sell_percent > 60:
                print("  [SIGNAL] 강한 SELL 측 유동성")
            else:
                print("  [SIGNAL] 균형 잡힌 유동성")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) 지지/저항 레벨 찾기

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[주요 레벨] {symbol} - 최고 볼륨 레벨:\n")
        print(f"{'순위':<6} {'유형':<10} {'가격':<15} {'볼륨':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] 대량 볼륨 클러스터는 지지/저항으로 작용할 수 있습니다")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) DOM 불균형 모니터링

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """지정한 기간 동안 DOM 불균형 모니터링"""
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
        print(f"[MONITORING] {duration}초간 {symbol} DOM 불균형\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # 불균형 계산
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # 화면 지우기
                print("\033[2J\033[H")

                print(f"=== {symbol} DOM 불균형 ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\n불균형: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] 강한 BUY 압력")
                elif imbalance < -20:
                    print("\n[SIGNAL] 강한 SELL 압력")
                else:
                    print("\n[SIGNAL] 균형 잡힌 시장")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] 모니터링 종료됨")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Volume at Price (VAP) 분석

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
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

        # 가격 구간별로 볼륨 그룹화 (예: 5 pip 범위)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # 가격을 가장 가까운 구간으로 반올림
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # 가격 기준 정렬
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[가격별 볼륨] {symbol} ({pip_range} pip 구간)\n")
        print(f"{'가격 범위':<20} {'볼륨':<15} {'막대':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # 상위 15개 구간 표시
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 함께 보기

* [MarketBookAdd](./market_book_add.md) - DOM 업데이트 구독
* [MarketBookRelease](./market_book_release.md) - DOM 구독 해제
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - 현재 tick 가격 가져오기
