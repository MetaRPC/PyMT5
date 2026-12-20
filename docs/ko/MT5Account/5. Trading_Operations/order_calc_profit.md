# 잠재 수익/손실 계산

> **요청:** 계획한 거래 작업의 잠재 수익 또는 손실을 계산합니다.

**API 정보:**

* **Python API:** `MT5Account.order_calc_profit(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.TradeFunctions`
* **Proto 정의:** `OrderCalcProfit` (`mt5-term-api-trade-functions.proto`에 정의됨)
* **이 메서드의 enum:** 9개 상수를 가진 1개 enum (입력 1개)

### RPC

* **서비스:** `mt5_term_api.TradeFunctions`
* **메서드:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **저수준 클라이언트 (생성됨):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 핵심만

* **무엇인가.** 거래를 실행하지 않고 잠재 수익/손실을 계산합니다.
* **왜 필요한가.** 거래를 계획하고, 리스크/보상 비율을 계산하고, 포지션 크기를 산정합니다.
* **계좌 통화.** 수익/손실을 계좌 통화(USD, EUR 등)로 반환합니다.

---

## 🎯 목적

다음 용도로 사용합니다:

* 거래를 열기 전에 수익/손실 계산
* 리스크/보상 비율 결정
* 청산 전략 계획
* 심볼 간 수익성 비교
* 다양한 lot 크기의 pip 값 계산
* 포트폴리오 수익/손실 추정

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세한 설명을 보려면 다음을 참조하세요:
**[OrderCalcProfit - 작동 방식](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_profit(
        self,
        request: trade_pb2.OrderCalcProfitRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcProfitData:
        """
        계획한 거래 작업의 잠재 수익/손실을 계산합니다.

        Returns:
            OrderCalcProfitData: 계좌 통화 기준 잠재 수익/손실.
        """
```

**요청 메시지:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Order type
  string symbol = 2;                  // Symbol name
  double volume = 3;                  // Trade volume in lots
  double open_price = 4;              // Entry price
  double close_price = 5;             // Exit price
}
```

---

## 🔽 입력

| 파라미터             | 유형                           | 설명                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | 수익 계산 요청                                |
| `deadline`           | `Optional[datetime]`           | 작업의 기한 (선택)                            |
| `cancellation_event` | `Optional[asyncio.Event]`      | 요청을 취소하기 위한 이벤트 (선택)            |

**OrderCalcProfitRequest 필드:**

| 필드          | 유형                 | 설명                                 |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | 주문 유형 (enum)                     |
| `symbol`      | `string`             | 심볼 이름 (예: "EURUSD")             |
| `volume`      | `double`             | 거래 볼륨, lots 단위                 |
| `open_price`  | `double`             | 진입 가격                            |
| `close_price` | `double`             | 청산 가격                            |

---

## ⬆️ 출력

`OrderCalcProfitData` 객체를 반환합니다.

**OrderCalcProfitData 필드:**

| 필드     | 유형     | 설명                                          |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | 계좌 통화 기준 수익/손실 (음수 = 손실)        |

---

## 🧱 관련 enum (proto)

### `ENUM_ORDER_TYPE_TF`

`OrderCalcProfitRequest`에서 주문 유형을 지정하는 데 사용됩니다.

| 상수 이름                | 값    | 설명                                 |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | 시장가 buy 주문                      |
| `ORDER_TYPE_TF_SELL`        | 1     | 시장가 sell 주문                     |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Buy limit 대기 주문                  |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Sell limit 대기 주문                 |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Buy stop 대기 주문                   |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Sell stop 대기 주문                  |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Buy stop limit 대기 주문             |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Sell stop limit 대기 주문            |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | 반대 포지션으로 청산                 |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum 값 접근
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 참고 및 팁

* **자동 재연결:** 모든 `MT5Account` 메서드는 `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호 기능을 내장하고 있습니다.
* **반환 코드:** 성공 여부는 `returned_code == 0`을 확인하세요 (검증 메서드는 10009가 아니라 0을 사용합니다).
* **양수/음수:** 양수 수익 = 이익, 음수 수익 = 손실.
* **계좌 통화:** 결과는 항상 계좌 통화(USD, EUR 등)로 표시됩니다.
* **Spread 미포함:** 이것은 이론적 수익을 계산합니다 - 실제 수익은 spread와 수수료로 인해 다를 수 있습니다.
* **계획용:** 거래 진입 전에 리스크/보상을 계산하기에 좋습니다.
* **pip 값:** 자신의 lot 크기에서 1 pip의 가치가 얼마인지 계산하는 데 사용하세요.

---

## 🔗 사용 예제

### 1) BUY 거래의 수익 계산

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_buy_profit():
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
        # BUY 0.10 lots EURUSD의 수익 계산
        # 진입: 1.10000, 청산: 1.10100 (10 pips 수익)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[수익 계산]")
        print(f"  진입: 1.10000")
        print(f"  청산: 1.10100")
        print(f"  볼륨: 0.10 lots")
        print(f"  수익: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) SELL 거래의 손실 계산

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_sell_loss():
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
        # SELL 0.01 lots EURUSD의 손실 계산
        # 진입: 1.10000, 청산: 1.10050 (5 pips 손실)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # 가격이 불리하게 움직임
        )

        result = await account.order_calc_profit(request)

        print(f"[손실 계산]")
        print(f"  진입: 1.10000")
        print(f"  청산: 1.10050")
        print(f"  볼륨: 0.01 lots")
        print(f"  손실: ${result.profit:.2f}")  # 음수가 됨

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) 리스크/보상 비율 계산

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # 5 pips SL
        take_profit = 1.10100  # 10 pips TP

        # 잠재 손실 계산 (SL 도달)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # 잠재 수익 계산 (TP 도달)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        if risk == 0:
            print("[WARNING] 계산된 리스크가 0입니다; R:R 비율을 계산할 수 없습니다.")
            return

        rr_ratio = reward / risk

        print(f"[리스크/보상 분석]")
        print(f"  진입: {entry}")
        print(f"  SL: {stop_loss} (리스크: ${risk:.2f})")
        print(f"  TP: {take_profit} (보상: ${reward:.2f})")
        print(f"  R:R 비율: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) pip 값 계산

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_pip_value():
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
        # 0.10 lots EURUSD의 1 pip 가치 계산
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # 1 pip 변동
        )

        result = await account.order_calc_profit(request)

        print(f"[pip 값 계산]")
        print(f"  심볼: EURUSD")
        print(f"  볼륨: 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) 심볼 간 수익성 비교

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = [
        ("EURUSD", 1.10000, 1.10100),
        ("GBPUSD", 1.30000, 1.30100),
        ("USDJPY", 150.000, 150.100),
    ]

    try:
        print("[수익성 비교]")
        print("동일한 pip 변동 (10 pips), 동일한 lot 크기 (0.10)")
        print()

        for symbol, entry, exit in symbols:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol=symbol,
                volume=0.10,
                open_price=entry,
                close_price=exit
            )

            result = await account.order_calc_profit(request)

            print(f"{symbol}: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_symbols())
```

### 6) 리스크 기반 포지션 크기 산정

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_position_size():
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
        max_risk = 100.00  # 최대 $100 리스크
        entry = 1.10000
        stop_loss = 1.09950  # 5 pips SL

        # 적절한 크기를 찾기 위해 다양한 lot 크기 테스트
        recommended_size = None
        for volume in [0.01, 0.05, 0.10, 0.20]:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol="EURUSD",
                volume=volume,
                open_price=entry,
                close_price=stop_loss
            )

            result = await account.order_calc_profit(request)
            risk = abs(result.profit)

            print(f"볼륨: {volume} lots -> 리스크: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] 최소 볼륨조차 ${max_risk} 최대 리스크를 초과합니다")
        else:
            print(f"\n[RECOMMENDATION] 최대 ${max_risk} 리스크에 {recommended_size} lots를 사용하세요")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 함께 보기

* [OrderCalcMargin](./order_calc_margin.md) - 필요 증거금 계산
* [OrderCheck](./order_check.md) - 전송 전 주문 검증
* [OrderSend](./order_send.md) - 시장가 또는 대기 주문 전송
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - 현재 가격 가져오기
