# 심볼 증거금률 가져오기

> **Request:** 심볼 및 주문 유형에 대한 증거금률을 가져옵니다.

**API 정보:**

* **저수준 API:** `MT5Account.symbol_info_margin_rate(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.MarketInfo`
* **Proto 정의:** `SymbolInfoMarginRate` (`mt5-term-api-market-info.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.MarketInfo`
* **메서드:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **저수준 클라이언트(생성됨):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** 특정 심볼 및 주문 유형에 대한 초기 및 유지 증거금률을 가져옵니다.
* **왜 필요한가.** 주문 전에 증거금 요건을 계산하고 레버리지 조건을 이해합니다.
* **언제 사용하는가.** 거래 전에 증거금 필요량을 추정할 때, 특히 서로 다른 주문 유형(BUY/SELL)에 사용하세요.

---

## 🎯 목적

증거금 요건을 조회할 때 사용합니다:

* 포지션 개설 전 필요 증거금 계산
* BUY와 SELL 주문 간 증거금 차이 이해
* 레버리지가 증거금에 미치는 영향 추정
* 거래 전 사용 가능한 증거금 검증
* 심볼 간 증거금 요건 비교
* 증거금 가용성에 따른 포지션 크기 계획

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세히 설명한 내용은 다음을 참조하세요:
**-> [symbol_info_margin_rate - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## 메서드 시그니처

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**요청 메시지:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**응답 메시지:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 입력

| 파라미터     | 타입                     | 설명                                  |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (required)         | 심볼 이름                             |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | 주문 유형(BUY, SELL 등)              |
| `deadline`    | `datetime` (optional)   | gRPC 호출의 데드라인(UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | 작업을 취소하기 위한 이벤트 |

---

## ⬆️ 출력

| 필드                      | 타입     | Python 타입 | 설명                            |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | 초기 증거금률                   |
| `maintenance_margin_rate` | `double` | `float`     | 유지 증거금률                   |

**반환 값:** 메서드는 증거금률 필드를 가진 `SymbolInfoMarginRateData` 객체를 반환합니다.

---

## 🧱 관련 enum(proto에서)

> **참고:** Python 코드에서는 market_info 모듈의 전체 enum 경로를 사용하세요.

### `ENUM_ORDER_TYPE`

`mt5-term-api-market-info.proto`에 정의됨.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | 매수 시장가 주문 |
| `ORDER_TYPE_SELL` | 1 | 매도 시장가 주문 |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit 대기 주문 |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit 대기 주문 |
| `ORDER_TYPE_BUY_STOP` | 4 | Buy Stop 대기 주문 |
| `ORDER_TYPE_SELL_STOP` | 5 | Sell Stop 대기 주문 |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit 대기 주문 |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit 대기 주문 |
| `ORDER_TYPE_CLOSE_BY` | 8 | 반대 주문으로 청산 |

**Python에서의 사용:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUY 주문의 증거금률 가져오기
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"초기 증거금률: {rates.initial_margin_rate}")
print(f"유지 증거금률: {rates.maintenance_margin_rate}")
```

---

## 🧩 참고 및 팁

* **자동 재연결:** `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호가 내장되어 있습니다.
* **기본 타임아웃:** `deadline`이 `None`이면 메서드는 무기한(또는 서버 타임아웃까지) 대기합니다.
* **증거금률 의미:**
  - **초기 증거금률:** 포지션을 개설할 때 사용되는 비율(계약 가치에 곱함)
  - **유지 증거금률:** 오픈 포지션을 유지하는 데 사용되는 비율
* **비율 차이:** BUY와 SELL 주문은 동일한 심볼에 대해 서로 다른 증거금률을 가질 수 있습니다.
* **헤지 계좌:** 헤지 계좌에서는 증거금률이 일반적으로 BUY와 SELL에 대해 동일합니다.
* **네팅 계좌:** 네팅 계좌에서는 증거금 계산이 포지션 방향에 따라 다를 수 있습니다.
* **계산:** 필요 증거금 = (계약 크기 × Volume × 가격) × 증거금률
* **UUID 처리:** 터미널 인스턴스 UUID는 제공되지 않으면 서버가 자동 생성합니다. 
  명시적으로 제어하려면(예: 스트리밍 시나리오) 생성자에 `id_=uuid4()`를 전달하세요.
  
---

## 🔗 사용 예제

### 1) BUY 주문의 증거금률 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUY 주문의 증거금률 가져오기
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"BUY 주문 증거금률:")
print(f"  초기: {rates.initial_margin_rate}")
print(f"  유지: {rates.maintenance_margin_rate}")
```

### 2) BUY vs SELL 증거금률 비교

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BUY 증거금률 가져오기
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# SELL 증거금률 가져오기
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD 증거금률:")
print(f"  BUY  - 초기: {buy_rates.initial_margin_rate}, 유지: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - 초기: {sell_rates.initial_margin_rate}, 유지: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  양방향 증거금률 동일(헤지 계좌)")
else:
    print("  증거금률 다름(계좌 유형 확인)")
```

### 3) 거래 전 필요 증거금 계산

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """포지션 개설에 필요한 증거금을 계산합니다"""

    # 증거금률 가져오기
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # 계약 크기 가져오기
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # 현재 가격 가져오기(BUY는 ASK, SELL은 BID)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # 증거금 계산
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# 사용
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"EURUSD BUY 1.0 lot에 필요한 증거금: ${margin:.2f}")
```

### 4) 충분한 증거금이 있는지 확인

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """계좌에 포지션을 개설할 충분한 증거금이 있는지 확인합니다"""

    # 필요 증거금 계산(이전 예제에서)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # 여유 증거금 가져오기
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # 충분한지 확인
    if free_margin >= required_margin:
        print(f"[OK] 증거금 충분:")
        print(f"  필요: ${required_margin:.2f}")
        print(f"  사용 가능: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] 증거금 부족:")
        print(f"  필요: ${required_margin:.2f}")
        print(f"  사용 가능: ${free_margin:.2f}")
        print(f"  부족분: ${required_margin - free_margin:.2f}")
        return False

# 사용
if await can_open_position(account, "EURUSD", 2.0):
    print("이 추정치에 따르면 계좌에 2.0 lot 포지션을 개설할 충분한 여유 증거금이 있음")
```

### 5) 타임아웃과 함께 증거금률 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# 데드라인 설정
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"증거금률 가져옴: {rates.initial_margin_rate}")
except Exception as e:
    print(f"타임아웃 또는 오류: {e}")
```

### 6) 심볼 간 증거금 요건 비교

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """여러 심볼의 증거금 요건을 비교합니다"""

    print(f"{'심볼':<10} {'초기율':<15} {'유지율':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} ERROR: {e}")

# 사용
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 함께 보기

* [symbol_info_double](./symbol_info_double.md) - 심볼 double 속성 가져오기(계약 크기, 가격)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - 특정 주문 파라미터에 대한 증거금 계산
* [account_info_double](../1. Account_Information/account_info_double.md) - 계좌 증거금 정보 가져오기
