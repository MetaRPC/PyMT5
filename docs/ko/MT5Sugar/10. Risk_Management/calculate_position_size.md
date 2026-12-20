# 포지션 크기 계산 (`calculate_position_size`)

> **Sugar 메서드:** 계좌 리스크 비율과 stop loss를 기반으로 최적의 포지션 크기를 계산합니다.

**API 정보:**

* **메서드:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **반환값:** 포지션 크기(lots, float)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 예 | - | 거래 심볼 (예: "EURUSD") |
| `risk_percent` | `float` | 예 | - | 잔고 대비 리스크 비율 (예: 2%는 2.0) |
| `sl_pips` | `float` | 예 | - | Stop Loss 거리(pips) |

---

## 반환값

| 유형 | 설명 |
|------|-------------|
| `float` | 심볼 제약에 맞게 조정된 최적 포지션 크기(lots) |

---

## 🏛️ 핵심 사항

**기능:**

- 고정 리스크 비율을 기반으로 포지션 크기를 계산합니다
- 표준 forex 리스크 관리 공식을 사용합니다
- 심볼의 볼륨 제약에 자동으로 조정합니다
- 주문에 바로 사용할 수 있는 볼륨을 반환합니다

**주요 동작:**

- 공식: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Pip 값 계산: `point × 10 × contract_size`
- 심볼의 volume_step으로 반올림합니다
- volume_min과 volume_max로 제한합니다
- 현재 계좌 잔고를 기반으로 합니다

**리스크 관리 공식:**

1. 계좌 통화로 리스크 금액을 계산합니다
2. 1 lot의 pip 값을 계산합니다
3. volume = risk_amount / (sl_pips × pip_value)를 계산합니다
4. 심볼 제약으로 반올림하고 제한합니다

---

## ⚡ 내부 동작

```
MT5Sugar.calculate_position_size()
    ↓ calls
MT5Sugar.get_balance()
    ↓ calls
MT5Sugar.get_symbol_info(symbol)
    ↓ calculates:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ rounds to volume_step
    ↓ clamps to volume_min/volume_max
    ↓ returns adjusted volume
```

**호출 체인:**

1. Sugar가 현재 잔고를 가져오기 위해 get_balance()를 호출합니다
2. Sugar가 심볼 파라미터를 위해 get_symbol_info()를 호출합니다
3. Sugar가 balance와 risk_percent로 risk_amount를 계산합니다
4. Sugar가 point와 contract_size로 pip_value를 계산합니다
5. Sugar가 공식으로 원시 volume을 계산합니다
6. Sugar가 volume을 volume_step으로 반올림합니다
7. Sugar가 volume_min과 volume_max로 제한합니다
8. 최종 volume을 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- 사용: get_balance (386행), get_symbol_info (1615행)

---

## 사용 시점

**다음과 같은 경우에 `calculate_position_size()`를 사용하세요:**

- 고정 비율 리스크 관리를 구현할 때
- 자동 매매 시스템을 만들 때
- 안전한 포지션 크기를 계산할 때
- 리스크 기반 포지션 크기 산정을 할 때
- 자금 관리 규칙을 따를 때

**사용하지 말아야 할 경우:**

- 고정 lot 크기를 사용할 때
- 수동으로 포지션 크기를 정할 때
- stop loss를 사용하지 않을 때
- 더 복잡한 리스크 계산이 필요할 때
- 포지션 크기가 미리 정해져 있을 때

---

## 🔗 예제

### 예제 1: 기본 거래당 2% 리스크

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # 거래당 2% 리스크
    sl_pips = 50  # 50 pip stop loss

    # 포지션 크기 계산
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # 계좌 정보 가져오기
    balance = await sugar.get_balance()

    print(f"계좌 잔고: ${balance:.2f}")
    print(f"거래당 리스크: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"stop loss: {sl_pips} pips")
    print(f"포지션 크기: {volume} lots")

    # 계산된 크기로 주문 배치
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"주문 배치됨: {ticket}")

# 출력:
# 계좌 잔고: $10000.00
# 거래당 리스크: 2.0% = $200.00
# stop loss: 50 pips
# 포지션 크기: 0.4 lots
# 주문 배치됨: 123456789
```

### 예제 2: 서로 다른 리스크 수준

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # 서로 다른 리스크 수준 시도
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"{sl_pips} pip SL로 {symbol}의 포지션 크기:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% 리스크: {volume} lots")

# 출력:
# 30 pip SL로 EURUSD의 포지션 크기:
#   0.5% 리스크: 0.17 lots
#   1.0% 리스크: 0.33 lots
#   2.0% 리스크: 0.67 lots
#   5.0% 리스크: 1.67 lots
```

### 예제 3: 타이트한 vs 넓은 Stop Loss

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # 서로 다른 stop loss 크기
    stop_losses = [20, 50, 100, 200]

    print(f"{risk_percent}% 리스크의 포지션 크기:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} pip SL: {volume} lots")

# 출력:
# 2.0% 리스크의 포지션 크기:
#   20 pip SL: 1.0 lots
#   50 pip SL: 0.4 lots
#   100 pip SL: 0.2 lots
#   200 pip SL: 0.1 lots
```

---

## 흔한 실수

**실수 1: pips 대신 points 사용**
```python
# 오류: sl_pips는 points가 아닌 pips를 기대함
sl_points = 200  # 200 points = EURUSD의 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# 20 pips 대신 200 pips로 계산되어 volume이 10배 너무 작아짐
```

**해결책:** points를 pips로 변환하세요
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**실수 2: 최소 볼륨을 확인하지 않음**
```python
# 매우 타이트한 SL이나 낮은 리스크는 volume < 최소값을 줄 수 있음
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# 계산 결과가 0.001이어도 volume_min(0.01)을 반환
```

**해결책:** 받은 값을 확인하세요
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"경고: 최소 볼륨 {volume} 사용 중")
    print("리스크%를 높이거나 stop loss를 넓히는 것을 고려하세요")
```

**실수 3: 거래 중 잔고 변경**
```python
# 시작 잔고를 기반으로 계산된 volume
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# 여러 거래 후 잔고가 변경됨
# 하지만 오래된 volume 계산을 사용함
await sugar.buy_market("EURUSD", volume=volume)  # 2%보다 많거나 적게 리스크를 질 수 있음
```

**해결책:** 각 거래 전에 다시 계산하세요
```python
# 항상 각 거래 전에 새로 계산
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# 즉시 사용
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## 프로 팁

**팁 1: 검증 기능이 있는 안전한 포지션 크기 산정기**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """검증과 함께 포지션 크기를 계산합니다."""
    # 계산
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # 제약 가져오기
    info = await sugar.get_symbol_info(symbol)

    # 최소값인지 확인
    if volume == info.volume_min:
        print(f"경고: 최소 볼륨 {volume}")
        print(f"실제 리스크가 {risk_pct}%보다 높을 수 있음")

    # 최대값인지 확인
    if volume == info.volume_max:
        print(f"경고: 최대 볼륨 {volume}")
        print(f"리스크가 {risk_pct}%를 초과함 - 리스크를 줄이거나 SL을 넓히세요")

    return volume

# 사용 예
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**팁 2: 실제 달러 리스크 계산**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """달러 리스크를 계산하여 표시합니다."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # 심볼 정보 가져오기
    info = await sugar.get_symbol_info(symbol)

    # pip 값 계산
    pip_value = info.point * 10 * info.contract_size

    # 달러 리스크 계산
    dollar_risk = sl_pips * pip_value * volume

    print(f"잔고: ${balance:.2f}")
    print(f"리스크: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"볼륨: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"실제 리스크: ${dollar_risk:.2f}")

# 사용 예
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**팁 3: 다중 포지션 리스크 배분**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """총 리스크를 여러 포지션에 배분합니다."""
    # 리스크를 균등하게 분할
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# 사용 예
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# 각 포지션은 2%의 리스크를 짐 (6% / 3개 포지션)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 참고

- [calculate_required_margin](calculate_required_margin.md) - 포지션의 증거금 계산
- [can_open_position](can_open_position.md) - 포지션을 열 수 있는지 확인
- [get_balance](../2.%20Account_Properties/get_balance.md) - 계좌 잔고 조회
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - 심볼 파라미터 조회
