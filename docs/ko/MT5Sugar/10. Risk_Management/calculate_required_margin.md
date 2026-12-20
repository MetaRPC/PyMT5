# 필요 증거금 계산 (`calculate_required_margin`)

> **Sugar 메서드:** 지정한 파라미터로 포지션을 여는 데 필요한 증거금을 계산합니다.

**API 정보:**

* **메서드:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **반환값:** 계좌 통화 기준 필요 증거금(float)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 예 | - | 거래 심볼 (예: "EURUSD") |
| `volume` | `float` | 예 | - | 포지션 볼륨(lots) |
| `order_type` | `Optional[int]` | 아니오 | `None` | 주문 유형 enum (기본값 BUY) |

---

## 반환값

| 유형 | 설명 |
|------|-------------|
| `float` | 계좌 통화 기준 필요 증거금 (예: USD) |

---

## 🏛️ 핵심 사항

**기능:**

- 포지션을 여는 데 필요한 증거금을 계산합니다
- MT5의 내장 증거금 계산을 사용합니다
- 레버리지와 심볼 사양을 고려합니다
- 계좌 통화로 금액을 반환합니다

**주요 동작:**

- 유형을 지정하지 않으면 기본적으로 BUY 주문입니다
- 현재 시장 가격을 사용합니다 (BUY는 ASK, SELL은 BID)
- 계산: `margin = (volume × contract_size × price) / leverage`
- Service 계층을 우회하고 Account를 직접 호출합니다
- MT5에서 실제 증거금 요구량을 반환합니다

**공식:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ 내부 동작

```
MT5Sugar.calculate_required_margin()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates OrderCalcMarginRequest
    ↓ calls
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5 Terminal calculates margin
    ↓ returns result.margin
```

**호출 체인:**

1. Sugar가 현재 가격을 위해 Service.get_symbol_tick()을 호출합니다
2. Sugar가 order_type을 기반으로 가격을 결정합니다 (BUY는 ASK, SELL은 BID)
3. Sugar가 symbol, type, volume, price로 OrderCalcMarginRequest를 생성합니다
4. Sugar가 Service에서 Account 인스턴스를 가져옵니다
5. Sugar가 Account.order_calc_margin()을 직접 호출합니다
6. Account가 증거금 계산 gRPC 요청을 보냅니다
7. 터미널이 정확한 증거금 요구량을 계산합니다
8. 증거금 값을 float로 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## 사용 시점

**다음과 같은 경우에 `calculate_required_margin()`을 사용하세요:**

- 거래 전 증거금이 충분한지 확인할 때
- 감당 가능한 최대 포지션 크기를 계산할 때
- 리스크 관리 계산을 할 때
- 거래 전 검증을 할 때
- 증거금 유지율을 모니터링할 때

**사용하지 말아야 할 경우:**

- 정확한 증거금이 필요 없을 때 (추정값 사용)
- 대략적인 증거금을 이미 알 때
- 증거금 제약이 없을 때
- 성능이 중요할 때

---

## 🔗 예제

### 예제 1: 거래 전 증거금 확인

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # 필요 증거금 계산
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # 사용 가능한 증거금 가져오기
    free_margin = await sugar.get_free_margin()

    print(f"필요 증거금: ${margin_needed:.2f}")
    print(f"사용 가능한 증거금: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("증거금 충분 - 포지션 여는 중")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"주문 열림: {ticket}")
    else:
        print("증거금 부족")
        shortage = margin_needed - free_margin
        print(f"부족분: ${shortage:.2f}")

# 출력:
# 필요 증거금: $1084.32
# 사용 가능한 증거금: $5000.00
# 증거금 충분 - 포지션 여는 중
# 주문 열림: 123456789
```

### 예제 2: 감당 가능한 최대 볼륨 계산

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 사용 가능한 증거금 가져오기
    free_margin = await sugar.get_free_margin()

    print(f"사용 가능한 증거금: ${free_margin:.2f}")

    # 최대 볼륨을 위한 이진 탐색
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # 심볼 단위로 반올림
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"감당 가능한 최대 볼륨: {best_volume} lots")
    print(f"필요 증거금: ${margin_for_best:.2f}")

# 출력:
# 사용 가능한 증거금: $5000.00
# 감당 가능한 최대 볼륨: 4.61 lots
# 필요 증거금: $4998.23
```

### 예제 3: 서로 다른 심볼의 증거금 비교

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"{volume} lot의 필요 증거금:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # 사용 가능한 증거금 가져오기
    free_margin = await sugar.get_free_margin()
    print(f"\n사용 가능한 증거금: ${free_margin:.2f}")

    # 가장 저렴한 심볼 찾기
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\n가장 저렴한 거래: {cheapest} (${margins[cheapest]:.2f})")

# 출력:
# 1.0 lot의 필요 증거금:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# 사용 가능한 증거금: $5000.00
#
# 가장 저렴한 거래: EURUSD ($1084.32)
```

---

## 흔한 실수

**실수 1: 기존 포지션을 고려하지 않음**
```python
# 오류: 여유 증거금은 이미 열린 포지션을 반영함
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# 이것은 올바릅니다 - free_margin은 이미 열린 포지션만큼 줄어 있습니다
if margin_needed <= free_margin:
    # 열어도 안전함
```

**실수 2: 오래된 증거금 계산 사용**
```python
# 오류: 가격이 변하면 증거금도 변함
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# 증거금 계산이 이제 오래됨
if margin <= free_margin:  # 오래된 증거금 값
    await sugar.buy_market("EURUSD", volume=1.0)
```

**해결책:** 거래 직전에 계산하세요
```python
# 거래 직전에 새 증거금 계산
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # 즉시 실행
    await sugar.buy_market("EURUSD", volume=1.0)
```

**실수 3: order_type 파라미터를 무시함**
```python
# 대부분의 경우 BUY/SELL 증거금은 같습니다
# 하지만 일부 심볼은 방향별 증거금 차이가 있을 수 있습니다

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# 기본값 BUY
```

**해결책:** 필요하면 주문 유형을 지정하세요
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# BUY의 경우
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# SELL의 경우
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## 프로 팁

**팁 1: 증거금 확인 헬퍼**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """포지션에 증거금이 충분한지 확인합니다."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"증거금 부족: ${margin_needed:.2f} 필요, "
            f"${free_margin:.2f} 보유, ${shortage:.2f} 부족"
        )

    return True

# 사용 예
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"열 수 없음: {e}")
```

**팁 2: 거래 후 증거금 유지율 계산**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """거래 후 증거금 유지율이 어떻게 변할지 보여줍니다."""
    # 현재 상태
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # 추가로 필요한 증거금 계산
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # 거래 후 시뮬레이션 상태
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("현재 상태:")
    print(f"  증거금: ${margin:.2f}")
    print(f"  여유 증거금: ${free_margin:.2f}")
    print(f"  증거금 유지율: {margin_level:.2f}%")

    print(f"\n{symbol} {volume} lots를 연 후:")
    print(f"  증거금: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  여유 증거금: ${new_free_margin:.2f}")
    print(f"  증거금 유지율: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\n경고: 증거금 유지율이 100% 아래로 떨어집니다!")

# 사용 예
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**팁 3: 목표 증거금 유지율을 위한 최적 볼륨 찾기**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """목표 증거금 유지율을 유지하는 볼륨을 계산합니다."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # 허용되는 최대 추가 증거금 계산
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"이미 목표 증거금 유지율 아래임")
        return 0.0

    # 볼륨을 위한 이진 탐색
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # 심볼 단위로 반올림
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# 사용 예
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"200% 증거금 유지율을 유지하는 안전한 볼륨: {volume} lots")
```

---

## 📚 참고

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - 사용 가능한 증거금 조회
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - 증거금 유지율 조회
- [can_open_position](can_open_position.md) - 포지션을 열 수 있는지 검증
- [calculate_position_size](calculate_position_size.md) - 리스크 기반 포지션 크기 계산
