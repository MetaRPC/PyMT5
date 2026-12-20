# 심볼의 tick 값 및 계약 크기 가져오기

> **요청:** 여러 심볼의 tick 값 및 계약 크기 정보.

**API 정보:**

* **저수준 API:** `MT5Account.tick_value_with_size(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.AccountHelper`
* **Proto 정의:** `TickValueWithSize` (`mt5-term-api-account-helper.proto`에 정의됨)
* **이 메서드의 enum:** 0개 (단순 데이터 구조)

### RPC

* **서비스:** `mt5_term_api.AccountHelper`
* **메서드:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **저수준 클라이언트 (생성됨):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** 한 번의 호출로 여러 심볼의 tick 값과 계약 크기를 가져옵니다.
* **왜 필요한가.** 포지션 가치, 증거금 요구 사항, 계좌 통화 기준 수익/손실을 계산합니다.
* **언제 사용하는가.** 리스크 계산을 위한 tick 값과 계약 크기를 파악하기 위해 거래 전에 사용하세요.

---

## 🎯 목적

중요한 거래 파라미터를 가져오는 데 사용합니다:

* tick 값 가져오기 (tick 1회 변동의 가치)
* tick size 가져오기 (최소 가격 변동)
* 계약 크기 가져오기 (lot 크기)
* tick당 수익/손실 계산
* 증거금 요구 사항 파악
* 여러 심볼을 효율적으로 일괄 조회

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세한 설명을 보려면 다음을 참조하세요:
**-> [tick_value_with_size - 작동 방식](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 메서드 시그니처

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**요청 메시지:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**응답 메시지:**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 입력

| 파라미터      | 유형                    | 설명                                                     |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (필수)      | 조회할 심볼 이름 목록                                    |
| `deadline`    | `datetime` (선택)       | gRPC 호출의 기한 (UTC datetime)                         |
| `cancellation_event` | `asyncio.Event` (선택) | 작업을 취소하기 위한 이벤트                       |

**사용법:**

```python
from datetime import datetime, timedelta, timezone

# 여러 심볼 조회
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ 출력 - `TickValueWithSizeData`

| 필드                     | 유형                      | Python 유형            | 설명                                     |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | 심볼별 tick 값/크기 정보 목록            |

**각 TickSizeSymbol에는 다음이 포함됩니다:**

| 필드                   | 유형     | Python 유형 | 설명                                                 |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | 결과 집합에서의 인덱스                               |
| `Name`                 | `string` | `str`       | 심볼 이름                                            |
| `TradeTickValue`       | `double` | `float`     | Tick 값 (수익과 손실 모두에 대해)                    |
| `TradeTickValueProfit` | `double` | `float`     | 수익 계산용 tick 값                                  |
| `TradeTickValueLoss`   | `double` | `float`     | 손실 계산용 tick 값                                  |
| `TradeTickSize`        | `double` | `float`     | 최소 가격 변동 (tick size)                           |
| `TradeContractSize`    | `double` | `float`     | 계약 크기 (lot 크기, 예: EURUSD의 경우 100000)       |

---

## 🧩 참고 및 팁

* **일괄 조회:** 효율성을 위해 한 번의 호출로 여러 심볼을 조회하세요.
* **tick 값:** tick 1회 변동의 계좌 통화 기준 가치입니다.
* **계약 크기:** 1 표준 lot의 크기입니다 (예: EURUSD의 경우 100000 단위).
* **수익/손실 계산:** tick 값과 tick size를 사용해 pip/tick당 P/L을 계산하세요.
* **자동 재연결:** 일시적인 gRPC 오류에 대한 보호 기능이 내장되어 있습니다.
* **연결 필요:** 먼저 `connect_by_host_port()` 또는 `connect_by_server_name()`을 호출하세요.
* **스레드 안전성:** 여러 asyncio 작업에서 동시에 호출해도 안전합니다.

---

## 🔗 사용 예제

### 1) 여러 심볼의 tick 값 가져오기

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  Tick 값: ${info.TradeTickValue:.2f}")
            print(f"  Tick Size: {info.TradeTickSize}")
            print(f"  계약 크기: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) pip당 수익 계산

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """주어진 심볼과 볼륨에 대한 pip당 수익 계산"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"심볼 {symbol}을(를) 찾을 수 없습니다")

    info = data.symbol_tick_size_infos[0]

    # pip당 수익 계산 (대부분의 쌍에서 pip당 10 ticks 가정)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  볼륨: {lots} lots")
    print(f"  pip당 수익: ${profit_per_pip:.2f}")

    return profit_per_pip

# 사용법:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) 증거금 요구 사항 계산

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """포지션의 증거금 요구 사항 계산"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"심볼 {symbol}을(를) 찾을 수 없습니다")

    info = data.symbol_tick_size_infos[0]

    # 증거금 = (계약 크기 * Lots * 가격) / 레버리지
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"{symbol}의 증거금 계산:")
    print(f"  볼륨: {lots} lots")
    print(f"  가격: {price}")
    print(f"  레버리지: 1:{leverage}")
    print(f"  계약 크기: {info.TradeContractSize:.0f}")
    print(f"  필요 증거금: ${margin:.2f}")

    return margin

# 사용법:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) 모든 주요 쌍의 tick 정보 가져오기

```python
async def get_major_pairs_info(account: MT5Account):
    """주요 통화 쌍의 tick 값 정보 가져오기"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\n주요 쌍 tick 정보:")
    print(f"{'심볼':<10} {'Tick 값':<12} {'Tick Size':<12} {'계약 크기':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# 사용법:
await get_major_pairs_info(account)
```

### 5) 포지션 가치 계산

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """총 포지션 가치 계산"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"심볼 {symbol}을(를) 찾을 수 없습니다")

    info = data.symbol_tick_size_infos[0]

    # 포지션 가치 = 계약 크기 * Lots * 가격
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "lots": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\n포지션 가치 계산:")
    print(f"  심볼: {symbol}")
    print(f"  볼륨: {lots} lots")
    print(f"  가격: {price}")
    print(f"  계약 크기: {info.TradeContractSize:.0f}")
    print(f"  포지션 가치: ${position_value:,.2f}")

    return result

# 사용법:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) 심볼 간 tick 값 비교

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """여러 심볼 간 tick 값 비교"""
    data = await account.tick_value_with_size(symbols=symbols)

    # tick 값 기준 정렬
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\ntick 값 기준 정렬된 심볼:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: tick당 ${info.TradeTickValue:.2f}")

    return sorted_infos

# 사용법:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) stop loss 거리 계산

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """주어진 최대 손실에 대한 최대 SL 거리 계산"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"심볼 {symbol}을(를) 찾을 수 없습니다")

    info = data.symbol_tick_size_infos[0]

    # 허용 pips 계산
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\n{symbol}의 Stop Loss 계산:")
    print(f"  볼륨: {lots} lots")
    print(f"  최대 손실: ${max_loss:.2f}")
    print(f"  pip당 수익: ${profit_per_pip:.2f}")
    print(f"  최대 SL 거리: {max_pips:.1f} pips")

    return max_pips

# 사용법:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) 심볼 존재 여부 검증

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """어떤 심볼이 유효하고 사용 가능한지 확인"""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\n심볼 검증:")
    print(f"  유효한 심볼: {valid}")
    if invalid:
        print(f"  유효하지 않은 심볼: {invalid}")

    return result

# 사용법:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## 공통 패턴

### 단일 심볼의 tick 값 가져오기

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """단일 심볼의 tick 값 가져오기"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### 포지션별 리스크 계산

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """SL이 있는 포지션의 리스크 금액 계산"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 함께 보기

* [opened_orders](./opened_orders.md) - 현재 열린 포지션 가져오기
* [positions_total](./positions_total.md) - 열린 포지션 개수 가져오기
