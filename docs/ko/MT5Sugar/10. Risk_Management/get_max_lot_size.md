# 최대 Lot 크기 조회 (`get_max_lot_size`)

> **Sugar 메서드:** 거래 심볼에 허용되는 최대 포지션 크기를 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_max_lot_size(symbol)`
* **반환값:** 최대 볼륨(lots, float)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 예 | - | 거래 심볼 (예: "EURUSD") |

---

## 반환값

| 유형 | 설명 |
|------|-------------|
| `float` | 최대 볼륨(lots) (예: 대부분의 forex 쌍은 100.0) |

---

## 🏛️ 핵심 사항

**기능:**

- 브로커의 최대 허용 lot 크기를 가져옵니다
- 심볼별 제약입니다
- 볼륨 검증에 필수적입니다
- 심볼 거래 파라미터의 일부입니다

**주요 동작:**

- 브로커가 정의한 최대값을 반환합니다
- forex 메이저는 일반적으로 100.0 lots입니다
- 심볼 유형에 따라 다를 수 있습니다
- 이 한도를 초과하면 주문이 거부됩니다
- SymbolInfo.volume_max와 동일합니다

---

## ⚡ 내부 동작

```
MT5Sugar.get_max_lot_size()
    ↓ calls
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ calls
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5 Terminal
    ↓ returns maximum volume
```

**호출 체인:**

1. Sugar가 SYMBOL_VOLUME_MAX 속성으로 Service.get_symbol_double()을 호출합니다
2. Service가 Account.symbol_info_double()로 전달합니다
3. Account가 속성 enum과 함께 gRPC 요청을 보냅니다
4. 터미널이 심볼의 최대 볼륨을 가져옵니다
5. float 값(최대 lots)을 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## 사용 시점

**다음과 같은 경우에 `get_max_lot_size()`를 사용하세요:**

- 큰 포지션 크기를 검증할 때
- 포지션 크기 검증기를 만들 때
- 거래 한도를 확인할 때
- 계산된 볼륨을 제한할 때
- 리스크 관리 시스템을 만들 때

**사용하지 말아야 할 경우:**

- 이미 SymbolInfo가 있을 때 (info.volume_max 사용)
- 작은 포지션을 거래할 때 (한도에 도달할 가능성이 낮음)
- 최대값이 하드코딩되어 알려져 있을 때
- 볼륨을 검증하지 않을 때

---

## 🔗 예제

### 예제 1: 최대 Lot 크기 확인

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("최대 lot 크기:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# 출력:
# 최대 lot 크기:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### 예제 2: 거래 전 볼륨 검증

```python
async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 150.0  # 너무 큼

    # 최대값 가져오기
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"오류: {desired_volume} lots가 최대값 {max_volume}을(를) 초과함")
        print(f"최대값으로 축소: {max_volume}")
        desired_volume = max_volume

    # 이제 거래해도 안전함
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"주문 배치됨: {ticket} ({desired_volume} lots)")

# 출력:
# 오류: 150.0 lots가 최대값 100.0을(를) 초과함
# 최대값으로 축소: 100.0
# 주문 배치됨: 123456789 (100.0 lots)
```

### 예제 3: 계산된 볼륨 제한

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 리스크를 기반으로 포지션 크기 계산
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # 높은 리스크
        sl_pips=10  # 타이트한 SL
    )

    print(f"계산된 볼륨: {calculated_volume} lots")

    # 한도 가져오기
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # 범위로 제한
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"볼륨이 제한됨: {final_volume} lots")

    # 안전한 볼륨으로 거래
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"주문 배치됨: {ticket}")

# 출력:
# 계산된 볼륨: 200.0 lots
# 볼륨이 제한됨: 100.0 lots
# 주문 배치됨: 123456789
```

---

## 흔한 실수

**실수 1: 모든 심볼의 최대값이 같다고 가정함**
```python
# 오류: 최대값은 심볼마다 다름
max_forex = 100.0  # forex용 하드코딩

# crypto는 다른 최대값을 가질 수 있음
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # 실패할 수 있음
```

**해결책:** 항상 동적으로 가져오세요
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**실수 2: 최소값도 확인하지 않음**
```python
# 최대값만 확인
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# 하지만 최소값이 0.01일 수 있음
await sugar.buy_market("EURUSD", volume=volume)  # 실패
```

**해결책:** 최소값과 최대값을 모두 확인하세요
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**실수 3: 작은 반올림 오차로 초과함**
```python
# 부동소수점으로 계산이 약간 초과할 수 있음
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# 엄격한 비교가 실패
if calculated > max_vol:
    # 불필요하게 내림
```

**해결책:** 먼저 볼륨 단위로 반올림하세요
```python
info = await sugar.get_symbol_info("EURUSD")

# 단위로 반올림
volume = round(calculated / info.volume_step) * info.volume_step

# 그 다음 제한
volume = min(volume, info.volume_max)
```

---

## 프로 팁

**팁 1: 볼륨 검증 헬퍼**
```python
async def validate_volume(sugar, symbol, volume):
    """볼륨을 검증하고 제약에 맞게 조정합니다."""
    info = await sugar.get_symbol_info(symbol)

    # 단위로 반올림
    volume = round(volume / info.volume_step) * info.volume_step

    # 범위로 제한
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# 사용 예
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"{desired}에서 {safe_volume}로 조정됨")
```

**팁 2: 모든 볼륨 제약 가져오기**
```python
async def get_volume_constraints(sugar, symbol):
    """볼륨 관련 모든 제약을 가져옵니다."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# 사용 예
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"볼륨 범위: {constraints['range']}")
print(f"단위: {constraints['step']}")
print(f"가능한 값: {constraints['step_count']}")

# 출력:
# 볼륨 범위: 0.01 - 100.0
# 단위: 0.01
# 가능한 값: 9991
```

**팁 3: 안전한 볼륨 계산기**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """모든 제약을 보장하며 볼륨을 계산합니다."""
    info = await sugar.get_symbol_info(symbol)

    # 단위로 반올림
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # 범위로 제한
    if volume < info.volume_min:
        print(f"볼륨 {desired_volume}이(가) 최소값 {info.volume_min} 미만, 최소값 사용")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"볼륨 {desired_volume}이(가) 최대값 {info.volume_max} 초과, 최대값 사용")
        volume = info.volume_max

    # 최종 검증
    if volume != desired_volume:
        print(f"조정된 볼륨: {desired_volume} → {volume}")

    return volume

# 사용 예
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# 출력: 볼륨 150.0이(가) 최대값 100.0 초과, 최대값 사용
# 출력: 조정된 볼륨: 150.0 → 100.0
```

---

## 📚 참고

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - 완전한 심볼 정보 조회 (volume_max 포함)
- [calculate_position_size](calculate_position_size.md) - 리스크와 함께 포지션 크기 계산
- [can_open_position](can_open_position.md) - 포지션을 열 수 있는지 검증
