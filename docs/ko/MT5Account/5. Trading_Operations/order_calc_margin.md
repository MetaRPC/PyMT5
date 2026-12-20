# 필요 증거금 계산

> **요청:** 계획한 거래 작업에 필요한 증거금을 계산합니다.

**API 정보:**

* **Python API:** `MT5Account.order_calc_margin(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.TradeFunctions`
* **Proto 정의:** `OrderCalcMargin` (`mt5-term-api-trade-functions.proto`에 정의됨)
* **이 메서드의 enum:** 9개 상수를 가진 1개 enum (입력 1개)

### RPC

* **서비스:** `mt5_term_api.TradeFunctions`
* **메서드:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **저수준 클라이언트 (생성됨):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 핵심만

* **무엇인가.** 거래를 실행하지 않고 필요 증거금을 계산합니다.
* **왜 필요한가.** 포지션 크기 산정과 리스크 관리를 계획합니다.
* **계좌 통화.** 증거금을 계좌 통화(USD, EUR 등)로 반환합니다.

---

## 🎯 목적

다음 용도로 사용합니다:

* 거래 전에 증거금 요구 사항 계산
* 사용 가능한 증거금으로 최대 포지션 크기 결정
* 여러 포지션 계획
* 리스크 관리 계산
* 포트폴리오 증거금 분석
* 심볼 간 증거금 요구 사항 비교

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세한 설명을 보려면 다음을 참조하세요:
**[OrderCalcMargin - 작동 방식](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_margin(
        self,
        request: trade_pb2.OrderCalcMarginRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcMarginData:
        """
        계획한 거래 작업에 필요한 증거금을 계산합니다.

        Returns:
            OrderCalcMarginData: 계좌 통화 기준 필요 증거금.
        """
```

**요청 메시지:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // Trade volume in lots
  double open_price = 4;        // Order open price
}
```

---

## 🔽 입력

| 파라미터             | 유형                           | 설명                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | 증거금 계산 요청                              |
| `deadline`           | `Optional[datetime]`           | 작업의 기한 (선택)                            |
| `cancellation_event` | `Optional[asyncio.Event]`      | 요청을 취소하기 위한 이벤트 (선택)            |

**OrderCalcMarginRequest 필드:**

| 필드         | 유형                    | 설명                                 |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | 심볼 이름 (예: "EURUSD")             |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | 주문 유형 (enum)                     |
| `volume`     | `double`                | 거래 볼륨, lots 단위                 |
| `open_price` | `double`                | 주문 시작 가격                       |

---

## ⬆️ 출력

증거금 계산 결과가 담긴 `OrderCalcMarginData` 객체를 반환합니다.

**OrderCalcMarginData 필드:**

| 필드     | 유형     | 설명                                 |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | 계좌 통화 기준 필요 증거금           |

---

## 🧱 관련 enum (proto)

### `ENUM_ORDER_TYPE_TF`

`OrderCalcMarginRequest`에서 증거금 계산용 주문 유형을 지정하는 데 사용됩니다.

| 상수 이름                     | 값    | 설명                                 |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | 시장가 buy 주문                      |
| `ORDER_TYPE_TF_SELL`          | 1     | 시장가 sell 주문                     |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Buy limit 대기 주문                  |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Sell limit 대기 주문                 |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Buy stop 대기 주문                   |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Sell stop 대기 주문                  |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Buy stop limit 대기 주문             |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Sell stop limit 대기 주문            |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | 반대 포지션으로 청산                 |

**사용법:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# enum 값 접근
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 참고 및 팁

* **자동 재연결:** 모든 `MT5Account` 메서드는 `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호 기능을 내장하고 있습니다.
* **실행 안 함:** 이 메서드는 증거금만 계산하며 주문을 실행하지 **않습니다**.
* **동일한 요청:** `order_send`와 동일한 요청 구조를 사용합니다.
* **레버리지 영향:** 결과는 심볼 레버리지와 계좌 설정에 따라 달라집니다.
* **실시간 계산:** 계산에 현재 시장 가격을 사용합니다.
* **order_check와의 차이:** 이것은 증거금만 반환하고, `order_check`는 전체 주문을 검증합니다.

---

## 🔗 사용 예제

### 1) 단일 거래의 증거금 계산

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_margin():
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
        # 0.10 lots EURUSD의 증거금 계산
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] 증거금 계산:")
        print(f"  심볼: EURUSD")
        print(f"  볼륨: 0.10 lots")
        print(f"  필요 증거금: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) 심볼 간 증거금 비교

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.10

    try:
        print(f"{volume} lots의 증거금 요구 사항:\n")
        print(f"{'심볼':<10} {'증거금':<15}")
        print("-" * 30)

        for symbol in symbols:
            # 증거금은 실제 가격과 심볼 명세에 따라 달라집니다:
            # 고정 가격이 아니라 현재 호가를 사용하세요.
            tick = await account.symbol_info_tick(symbol)

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)
            print(f"{symbol:<10} ${result.margin:>12,.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_margin())
```

### 3) 최대 포지션 크기 계산

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """여유 증거금의 X%를 사용한 최대 포지션 크기 계산"""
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
        # 사용 가능한 증거금 가져오기
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"{symbol}의 최대 포지션 계산 중:")
        print(f"  여유 증거금: ${summary.account_margin_free:,.2f}")
        print(f"  {margin_percent}% 사용 = ${available_margin:,.2f}\n")

        # 증거금은 심볼의 실제 가격에 따라 달라집니다; 현재 호가를 사용하세요.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # 최대 볼륨을 위한 이진 탐색
        min_vol = 0.01
        max_vol = 100.0
        best_volume = 0.01

        while max_vol - min_vol > 0.01:
            test_volume = (min_vol + max_vol) / 2

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=test_volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            if result.margin <= available_margin:
                best_volume = test_volume
                min_vol = test_volume
            else:
                max_vol = test_volume

        print(f"[RESULT] 최대 포지션 크기: {best_volume:.2f} lots")

        # 최종 계산 확인
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  필요 증거금: ${final_result.margin:,.2f}")
        print(f"  증거금 사용률: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) 포트폴리오 증거금 계산

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def portfolio_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # 계획한 포트폴리오
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # 현재 계좌 상태 가져오기
        summary = await account.account_summary()

        print(f"포트폴리오 증거금 분석\n")
        print(f"현재 상태:")
        print(f"  잔고: ${summary.account_balance:,.2f}")
        print(f"  여유 증거금: ${summary.account_margin_free:,.2f}\n")

        print(f"계획한 거래:")
        print(f"{'심볼':<10} {'볼륨':<10} {'증거금':<15}")
        print("-" * 40)

        total_margin = 0.0

        for symbol, volume in trades:
            tick = await account.symbol_info_tick(symbol)
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)

            print(f"{symbol:<10} {volume:<10.2f} ${result.margin:>12,.2f}")
            total_margin += result.margin

        print("-" * 40)
        print(f"{'TOTAL':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # 포트폴리오가 수용 가능한지 확인
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] 포트폴리오가 수용 가능합니다!")
            print(f"  증거금 사용률: {usage_percent:.1f}%")
            print(f"  남은 여유 증거금: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] 증거금 부족!")
            print(f"  필요: ${total_margin:,.2f}")
            print(f"  사용 가능: ${summary.account_margin_free:,.2f}")
            print(f"  부족분: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) 증거금 사용률 기반 포지션 크기 산정

> **참고:** 필요 증거금은 거래의 최대 손실이 **아닙니다**. 이 예제는 **증거금 사용률**을 잔고 대비 백분율로 제한합니다. 실제 리스크(Stop Loss까지의 잠재 손실)로 크기를 산정하려면 SL 가격과 함께 `order_calc_profit`을 사용하세요.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """증거금 사용률을 잔고의 X%로 제한하여 포지션 크기 산정"""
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
        # 계좌 잔고 가져오기
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # 증거금은 심볼의 실제 가격에 따라 달라집니다; 현재 호가를 사용하세요.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"{symbol}의 증거금 사용률 기반 포지션 크기 산정:")
        print(f"  계좌 잔고: ${summary.account_balance:,.2f}")
        print(f"  최대 증거금 사용률: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # 다양한 볼륨 테스트
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'볼륨':<10} {'증거금':<15} {'잔고 대비 %':<15}")
        print("-" * 45)

        for volume in volumes:
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            margin_percent = (result.margin / summary.account_balance) * 100

            status = "[OK]" if margin_percent <= max_margin_percent else "[OVER]"

            print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

    finally:
        await account.channel.close()

asyncio.run(margin_based_sizing("EURUSD", max_margin_percent=20.0))
```

### 6) 증거금 계산기 헬퍼 클래스

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # 계산 결과 캐시

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """캐싱과 함께 증거금 가져오기"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # 증거금은 심볼의 실제 가격에 따라 달라집니다; 현재 호가를 사용하세요.
        tick = await self.account.symbol_info_tick(symbol)

        request = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=order_type,
            volume=volume,
            open_price=tick.ask
        )

        result = await self.account.order_calc_margin(request)

        self.cache[cache_key] = result.margin
        return result.margin

    async def get_leverage_ratio(self, symbol: str, volume: float = 1.0,
                                 contract_size: float = 100000):
        """심볼의 유효 레버리지 계산.

        contract_size는 심볼의 계약 크기입니다 (100000은 표준 FX 쌍에만 해당).
        다른 상품의 경우 심볼의 실제 계약 크기를 전달하세요.
        """
        # 현재 가격 (symbol_info_tick은 tick을 직접 반환함)
        tick = await self.account.symbol_info_tick(symbol)

        # 주어진 볼륨에 대한 증거금 계산
        margin = await self.get_margin(symbol, volume)

        # 계약 가치 = 가격 * contract_size * volume
        contract_value = tick.ask * contract_size * volume

        leverage = contract_value / margin if margin > 0 else 0

        return leverage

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

    calc = MarginCalculator(account)

    try:
        # 증거금 계산
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"0.10 lots EURUSD의 증거금: ${margin:,.2f}")

        # 레버리지 계산
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"유효 레버리지: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 함께 보기

* [OrderCheck](./order_check.md) - 전체 주문 검증 (증거금 포함)
* [OrderCalcProfit](./order_calc_profit.md) - 잠재 수익/손실 계산
* [OrderSend](./order_send.md) - 주문 실행
* [AccountSummary](../1.%20Account_Information/account_summary.md) - 계좌 증거금 정보 가져오기
