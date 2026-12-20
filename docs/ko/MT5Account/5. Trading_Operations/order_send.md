# 시장가 또는 대기 주문 전송

> **요청:** 거래 서버에 시장가 또는 대기 주문을 전송합니다.

**API 정보:**

* **Python API:** `MT5Account.order_send(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.TradingHelper`
* **Proto 정의:** `OrderSend` (`mt5-term-api-trading-helper.proto`에 정의됨)
* **이 메서드의 enum:** 13개 상수를 가진 2개 enum (입력 2개)

### RPC

* **서비스:** `mt5_term_api.TradingHelper`
* **메서드:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **저수준 클라이언트 (생성됨):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 핵심만

* **무엇인가.** MT5 거래 서버에 시장가 또는 대기 주문을 전송합니다.
* **왜 필요한가.** 포지션을 열고 대기 주문을 배치하는 주된 메서드입니다.
* **성공 코드.** 반환 코드 10009는 성공을 의미합니다.

---

## 🎯 목적

다음 용도로 사용합니다:

* 시장가 포지션 열기 (BUY 또는 SELL)
* 대기 주문 배치 (LIMIT, STOP, STOP_LIMIT)
* Stop Loss 및 Take Profit 수준 설정
* 주문 만료 지정
* 주문 코멘트 및 magic number 추가

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세한 설명을 보려면 다음을 참조하세요:
**[OrderSend - 작동 방식](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        거래 서버에 시장가 또는 대기 주문을 비동기적으로 전송합니다.

        Returns:
            OrderSendData: deal/order 확인 데이터를 담은 응답.
        """
```

**요청 메시지:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Trading symbol
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Order type (BUY, SELL, BUY_LIMIT, etc.)
  double volume = 3;                             // Order volume in lots
  double price = 4;                              // Order price (for pending orders)
  uint64 slippage = 5;                           // Max slippage in points
  double stop_loss = 6;                          // Stop loss price (optional)
  double take_profit = 7;                        // Take profit price (optional)
  string comment = 8;                            // Order comment
  uint64 expert_id = 9;                          // Expert Advisor ID (magic number)
  double stop_limit_price = 10;                  // Stop limit price (for STOP_LIMIT orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Expiration type (GTC, DAY, etc.)
  google.protobuf.Timestamp expiration_time = 12;       // Expiration time
}
```

---

## 🔽 입력

| 파라미터             | 유형                           | 설명                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | 주문 요청 (위 필드 참조)                      |
| `deadline`           | `Optional[datetime]`           | 작업의 기한 (선택)                            |
| `cancellation_event` | `Optional[asyncio.Event]`      | 요청을 취소하기 위한 이벤트 (선택)            |

---

## ⬆️ 출력

`OrderSendData` 객체를 반환합니다.

**OrderSendData 필드:**

| 필드                          | 유형      | 설명                                 |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | 반환 코드 (10009 = 성공)             |
| `deal`                        | `uint32`  | Deal ticket (시장가 주문용)          |
| `order`                       | `uint32`  | 주문 ticket (대기 주문용)            |
| `volume`                      | `double`  | 체결된 볼륨                          |
| `price`                       | `double`  | 실행 가격                            |
| `bid`                         | `double`  | 현재 Bid 가격                        |
| `ask`                         | `double`  | 현재 Ask 가격                        |
| `comment`                     | `string`  | 브로커 코멘트                        |
| `request_id`                  | `uint32`  | 요청 ID                              |
| `ret_code_external`           | `uint64`  | 외부 반환 코드                       |
| `returned_string_code`        | `string`  | 문자열 반환 코드                     |
| `returned_code_description`   | `string`  | 반환 코드 설명                       |

---

## 🧱 관련 enum (proto)

### `TMT5_ENUM_ORDER_TYPE`

`OrderSendRequest`에서 주문 유형을 지정하는 데 사용됩니다.

| 상수 이름                         | 값    | 설명                                 |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | 시장가 buy 주문                      |
| `TMT5_ORDER_TYPE_SELL`            | 1     | 시장가 sell 주문                     |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | Buy limit 대기 주문                  |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | Sell limit 대기 주문                 |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | Buy stop 대기 주문                   |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | Sell stop 대기 주문                  |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | Buy stop limit 대기 주문             |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | Sell stop limit 대기 주문            |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | 반대 포지션으로 청산                 |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum 값 접근
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

`OrderSendRequest`에서 주문 유효 기간을 지정하는 데 사용됩니다.

| 상수 이름                       | 값    | 설명                                 |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Good till cancelled                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Good till specified date             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum 값 접근
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 참고 및 팁

* **자동 재연결:** 모든 `MT5Account` 메서드는 `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호 기능을 내장하고 있습니다.
* **반환 코드:** 성공 여부는 항상 `returned_code == 10009`를 확인하세요.
* **시장가 vs 대기:** 시장가 주문에는 operation 0(BUY) 또는 1(SELL)을, 대기 주문에는 다른 코드를 사용하세요.
* **Slippage:** 시장가 주문에는 가격 변동을 허용하기 위해 적절한 slippage를 설정하세요.
* **Volume:** 볼륨은 lots 단위로 지정합니다 (예: 0.01 = 1 micro lot).
* **SL/TP:** 주문 배치 시 설정하거나 나중에 수정할 수 있습니다.
* **Magic number:** 자신의 EA가 낸 주문을 식별하려면 `expert_id`를 사용하세요.
* **결과 (deal/order):** `order_send`는 `deal`(deal ID)과 `order`(대기 주문 ticket)를 반환합니다. 결과로 생긴 **포지션**을 수정하거나 청산하려면 `deal`을 포지션 ticket으로 사용하지 마세요: `opened_orders().position_infos`에서 ticket을 가져오세요.
* **검증:** 주문을 검증하려면 전송 전에 `order_check`를 사용하세요.

---

## 🔗 사용 예제

### 1) 시장가 BUY 주문 전송

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # 시장가 BUY 주문 요청 생성
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lots (1 micro lot)
            price=0,      # 시장가 주문은 0
            slippage=20,  # 최대 20 points slippage
            stop_loss=0,  # SL 없음
            take_profit=0,  # TP 없음
            comment="Market BUY",
            expert_id=12345
        )

        # 주문 전송
        result = await account.order_send(request)

        # 결과 확인
        if result.returned_code == 10009:
            print(f"[SUCCESS] 주문 실행됨!")
            print(f"  체결: #{result.deal}")
            print(f"  볼륨: {result.volume}")
            print(f"  가격: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] 코드: {result.returned_code}")
            print(f"  설명: {result.returned_code_description}")
            print(f"  코멘트: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) SL/TP와 함께 시장가 주문 전송

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # 먼저 현재 가격 가져오기
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # SL/TP 수준 계산 (50 pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips 아래
        tp_price = current_ask + (50 * pip_size)  # 50 pips 위

        # SL/TP와 함께 BUY 주문 생성
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="SL/TP 포함 BUY",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] SL/TP 포함 주문 실행됨!")
            print(f"  진입: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) 대기 BUY LIMIT 주문 배치

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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
        # 현재 가격 가져오기
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # 현재 가격보다 20 pips 아래에 BUY LIMIT 배치
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # BUY LIMIT 주문 생성
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # 대기 주문에는 사용되지 않음
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT 주문",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY LIMIT 주문 배치됨!")
            print(f"  주문: #{result.order}")
            print(f"  가격: {limit_price:.5f}")
            print(f"  현재: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) 만료가 있는 BUY STOP 주문 배치

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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
        # 현재 가격 가져오기
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # 현재 가격보다 20 pips 위에 BUY STOP 배치
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # 만료를 지금부터 1시간 후로 설정
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # BUY STOP 주문 생성
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h 만료",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY STOP 주문 배치됨!")
            print(f"  주문: #{result.order}")
            print(f"  가격: {stop_price:.5f}")
            print(f"  만료: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) 오류 처리와 함께 여러 주문

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR 주문"),
        ("GBPUSD", 0.01, "GBP 주문"),
        ("USDJPY", 0.01, "JPY 주문"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: 체결 #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] 성공: {successful}, 실패: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) 재시도 로직이 있는 주문

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # 초

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="재시도 포함 주문",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] {attempt}번째 시도에서 주문 실행됨!")
                print(f"  체결: #{result.deal}")
                print(f"  가격: {result.price}")
                break
            else:
                print(f"[FAILED] 코드: {result.returned_code}")
                print(f"  설명: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  {retry_delay}초 후 재시도...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  최대 재시도 횟수에 도달했습니다. 포기합니다.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 함께 보기

* [OrderCheck](./order_check.md) - 전송 전 주문 검증
* [OrderModify](./order_modify.md) - 기존 주문 수정
* [OrderClose](./order_close.md) - 포지션 청산
* [OrderCalcMargin](./order_calc_margin.md) - 필요 증거금 계산
* [OrderCalcProfit](./order_calc_profit.md) - 잠재 수익/손실 계산
