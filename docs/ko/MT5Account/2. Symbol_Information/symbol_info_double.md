# 심볼 double 속성 가져오기

> **Request:** 심볼의 double 타입 속성 값을 가져옵니다.

**API 정보:**

* **저수준 API:** `MT5Account.symbol_info_double(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.MarketInfo`
* **Proto 정의:** `SymbolInfoDouble` (`mt5-term-api-market-info.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.MarketInfo`
* **메서드:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **저수준 클라이언트(생성됨):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** 심볼의 단일 double 타입 속성 값을 가져옵니다(BID, ASK, VOLUME 등).
* **왜 필요한가.** 모든 심볼 데이터를 가져오지 않고 특정 숫자 심볼 속성을 얻습니다.
* **언제 사용하는가.** 여러 속성은 `symbol_params_many()`를 사용하세요. 단일 속성 조회에는 이 메서드를 사용하세요.

---

## 🎯 목적

특정 double 심볼 속성을 조회할 때 사용합니다:

* 현재 BID/ASK 가격 가져오기
* 트레이딩 volume 확인
* 증거금 요건 가져오기
* swap 비율 가져오기
* tick 값 및 계약 크기 조회
* 세션 가격 및 한도 모니터링

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세히 설명한 내용은 다음을 참조하세요:
**-> [symbol_info_double - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## 메서드 시그니처

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**요청 메시지:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**응답 메시지:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 입력

| 파라미터    | 타입                            | 설명                                 |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (required)                | 심볼 이름                            |
| `property`  | `SymbolInfoDoubleProperty` (enum) | 가져올 속성(BID, ASK 등)            |
| `deadline`    | `datetime` (optional)   | gRPC 호출의 데드라인(UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | 작업을 취소하기 위한 이벤트                 |

---

## ⬆️ 출력 - `SymbolInfoDoubleData`

| 필드    | 타입     | Python 타입 | 설명                                 |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | 요청한 속성의 값                     |

**반환 값:** 메서드는 `SymbolInfoDoubleData` 객체를 반환합니다. `.value` 속성으로 숫자 값에 접근하세요.

## 🧱 관련 enum(proto에서)

> **참고:** Python 코드에서는 market_info 모듈의 전체 enum 경로를 사용하세요.

### `SymbolInfoDoubleProperty`

`mt5-term-api-market-info.proto`에 정의됨.

### 가격 속성

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | 현재 Bid 가격 |
| `SYMBOL_BIDHIGH` | 1 | 당일 최고 Bid |
| `SYMBOL_BIDLOW` | 2 | 당일 최저 Bid |
| `SYMBOL_ASK` | 3 | 현재 Ask 가격 |
| `SYMBOL_ASKHIGH` | 4 | 당일 최고 Ask |
| `SYMBOL_ASKLOW` | 5 | 당일 최저 Ask |
| `SYMBOL_LAST` | 6 | 마지막 체결 가격 |
| `SYMBOL_LASTHIGH` | 7 | 당일 최고 Last |
| `SYMBOL_LASTLOW` | 8 | 당일 최저 Last |

### Volume 속성

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | 당일 실제 volume |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | 당일 최대 실제 volume |
| `SYMBOL_VOLUMELOW_REAL` | 11 | 당일 최소 실제 volume |
| `SYMBOL_VOLUME_MIN` | 22 | 거래의 최소 volume |
| `SYMBOL_VOLUME_MAX` | 23 | 거래의 최대 volume |
| `SYMBOL_VOLUME_STEP` | 24 | 최소 volume 변경 단위 |
| `SYMBOL_VOLUME_LIMIT` | 25 | 허용되는 최대 합산 volume |

### 트레이딩 속성

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | 심볼 point 값 |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | 포지션에 대한 계산된 tick 가격 |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | 수익에 대한 계산된 tick 가격 |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | 손실에 대한 계산된 tick 가격 |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | 최소 가격 변동 |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | 거래 계약 크기 |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | 미수 이자 |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | 액면가 |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | 유동성 비율 |

### Swap 비율

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | 롱 swap 값 |
| `SYMBOL_SWAP_SHORT` | 27 | 숏 swap 값 |
| `SYMBOL_SWAP_SUNDAY` | 28 | 일요일 swap 값 |
| `SYMBOL_SWAP_MONDAY` | 29 | 월요일 swap 값 |
| `SYMBOL_SWAP_TUESDAY` | 30 | 화요일 swap 값 |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | 수요일 swap 값 |
| `SYMBOL_SWAP_THURSDAY` | 32 | 목요일 swap 값 |
| `SYMBOL_SWAP_FRIDAY` | 33 | 금요일 swap 값 |
| `SYMBOL_SWAP_SATURDAY` | 34 | 토요일 swap 값 |

### 증거금 요건

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | 초기 증거금 |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | 유지 증거금 |
| `SYMBOL_MARGIN_HEDGED` | 48 | 헤지 증거금 |

### 세션 속성

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | 현재 세션의 합산 volume |
| `SYMBOL_SESSION_TURNOVER` | 38 | 현재 세션의 합산 거래대금 |
| `SYMBOL_SESSION_INTEREST` | 39 | 합산 미결제약정 |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | 현재 매수 주문 volume |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | 현재 매도 주문 volume |
| `SYMBOL_SESSION_OPEN` | 42 | 현재 세션의 시가 |
| `SYMBOL_SESSION_CLOSE` | 43 | 현재 세션의 종가 |
| `SYMBOL_SESSION_AW` | 44 | 가중 평균 가격 |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | 현재 세션의 정산 가격 |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | 현재 세션의 최저 가격 |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | 현재 세션의 최고 가격 |

### 가격 분석 및 옵션

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | 옵션 행사가 |
| `SYMBOL_PRICE_CHANGE` | 49 | 가격 변동률(%) |
| `SYMBOL_PRICE_VOLATILITY` | 50 | 가격 변동성(%) |
| `SYMBOL_PRICE_THEORETICAL` | 51 | 이론 옵션 가격 |
| `SYMBOL_PRICE_DELTA` | 52 | 옵션/워런트 delta |
| `SYMBOL_PRICE_THETA` | 53 | 옵션/워런트 theta |
| `SYMBOL_PRICE_GAMMA` | 54 | 옵션/워런트 gamma |
| `SYMBOL_PRICE_VEGA` | 55 | 옵션/워런트 vega |
| `SYMBOL_PRICE_RHO` | 56 | 옵션/워런트 rho |
| `SYMBOL_PRICE_OMEGA` | 57 | 옵션/워런트 omega |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | 옵션/워런트 민감도 |
| `SYMBOL_COUNT` | 59 | 속성의 총 개수 |

**Python에서의 사용:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 가격 상수 접근
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# 메서드 호출에서 사용
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 참고 및 팁

* **자동 재연결:** `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호가 내장되어 있습니다.
* **기본 타임아웃:** `deadline`이 `None`이면 메서드는 무기한(또는 서버 타임아웃까지) 대기합니다.
* **속성 가용성:** 모든 속성이 모든 심볼에 사용 가능한 것은 아닙니다. 심볼별 속성은 브로커 문서를 확인하세요.
* **Tick 값:** 정확한 손익 계산에는 `SYMBOL_TRADE_TICK_VALUE` 속성을 사용하세요.
* **Volume 한도:** 주문 전에 항상 `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX`, `SYMBOL_VOLUME_STEP`을 확인하세요.

---

## 🔗 사용 예제

### 1) BID 및 ASK 가격 가져오기

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BID 가격 가져오기(짧은 형식 - 권장)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# ASK 가격 가져오기
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# spread 계산
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) 트레이딩을 위한 volume 한도 가져오기

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """심볼의 volume 제약 가져오기"""

    # 최소 volume 가져오기
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # 최대 volume 가져오기
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # volume step 가져오기
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"{symbol}의 volume 한도:")
    print(f"  최소: {min_vol_data.value:.2f} lots")
    print(f"  최대: {max_vol_data.value:.2f} lots")
    print(f"  Step: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# 사용:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) swap 비율 가져오기

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """롱 및 숏 swap 비율 가져오기"""

    # 롱 swap 가져오기
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # 숏 swap 가져오기
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"{symbol}의 swap:")
    print(f"  롱: {long_swap_data.value:.2f}")
    print(f"  숏: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# 사용:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) tick size 및 계약 크기 가져오기

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """정밀한 계산을 위한 tick size 및 계약 크기 가져오기"""

    # tick size 가져오기(최소 가격 변동)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # 계약 크기 가져오기
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # point 값 가져오기
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"{symbol}의 트레이딩 사양:")
    print(f"  Tick size: {tick_size_data.value}")
    print(f"  계약 크기: {contract_size_data.value}")
    print(f"  Point 값: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# 사용:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) 가격이 세션 한도 내에 있는지 확인

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """가격이 현재 세션 한도 내에 있는지 확인합니다"""

    # 세션 가격 한도 가져오기
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] 가격 {price}가 한도 [{min_price}, {max_price}] 내에 있음")
        return True
    else:
        print(f"[ERROR] 가격 {price}가 한도 [{min_price}, {max_price}] 밖에 있음")
        return False

# 사용:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## 일반 패턴

### 주문 전 volume 검증

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """volume이 심볼 요건을 충족하는지 검증합니다"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # 범위 확인
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] volume {volume}가 범위 [{min_vol}, {max_vol}] 밖에 있음")
        return False

    # step 확인
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] volume {volume}가 step {step}과 일치하지 않음")
        return False

    return True
```

### 현재 시장 가격 가져오기

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """매수 또는 매도에 대한 현재 시장 가격 가져오기"""

    if side.upper() == "BUY":
        # 매수 주문의 경우 ASK 가격 사용
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # 매도 주문의 경우 BID 가격 사용
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 함께 보기

* [symbol_info_integer](./symbol_info_integer.md) - 정수 속성 가져오기
* [symbol_info_string](./symbol_info_string.md) - 문자열 속성 가져오기
* [symbol_params_many](./symbol_params_many.md) - 모든 심볼 파라미터를 한 번에 가져오기
