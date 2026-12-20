## tick_value_with_size — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `tick_value_with_size()`를 사용하여 **상품의 tick value와 tick size**를 가져오고, 이 데이터를 활용하여 주어진 최대 손실에 대한 **허용 가능한 Stop Loss 거리**를 계산하는 방법을 보여줍니다.

이 메서드는 상품의 시장 파라미터 소스로 사용되며, 모든 리스크 계산은 사용자 코드 측에서 수행됩니다.

---

## 메서드 시그니처

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 `await`로 호출합니다.
* 하나만 필요하더라도 symbol의 목록을 받습니다.
* tick value와 tick size 파라미터를 반환합니다.
* 어떤 리스크나 SL 계산도 수행하지 않습니다.

---

## 🧩 코드 예제 — Stop Loss 거리 계산

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """주어진 최대 손실에 대한 최대 SL 거리를 계산합니다"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"심볼 {symbol}을(를) 찾을 수 없습니다")

    info = data.symbol_tick_size_infos[0]

    # 허용 가능한 pips 계산
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\n{symbol}의 Stop Loss 계산:")
    print(f"  볼륨: {lots} lots")
    print(f"  최대 손실: ${max_loss:.2f}")
    print(f"  pip당 수익: ${profit_per_pip:.2f}")
    print(f"  최대 SL 거리: {max_pips:.1f} pips")

    return max_pips
```

이 예제는 시장 데이터를 바탕으로 한 완전한 사용자 수준의 Stop Loss 파라미터 계산을 보여줍니다.

---

## 🟢 자세한 설명

---

### 1️⃣ 상품의 tick 파라미터 가져오기

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

이 단계에서는:

* 하나의 비동기 요청이 수행됩니다.
* 서버가 상품 파라미터를 반환합니다.
* 데이터가 `symbol_tick_size_infos` 목록으로 도착합니다.

이 메서드는 이 값들이 어떻게 사용될지 알지 못합니다.

---

### 2️⃣ symbol 데이터 가용성 확인

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Symbol {symbol} not found")
```

이것은 사용자 수준의 보호 장치입니다.

* 서버가 데이터를 반환했는지 확인합니다.
* 데이터가 없으면 계산을 중단합니다.

---

### 3️⃣ symbol 데이터 추출

```python
info = data.symbol_tick_size_infos[0]
```

각 요소에는 다음이 포함됩니다.

* `TradeTickValue` — 한 tick의 값
* tick size와 계약 파라미터

사용자는 어떤 필드를 사용할지 선택합니다.

---

### 4️⃣ pip 값 계산

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

여기서 비즈니스 로직이 시작됩니다.

* tick value가 스케일링됩니다.
* lots 단위의 포지션 볼륨이 반영됩니다.
* pip 크기에 대한 가정이 사용됩니다.

API는 이 계산을 수행하지 않습니다.

---

### 5️⃣ 허용 가능한 Stop Loss 거리 계산

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

이 단계에서는:

* 허용 가능한 최대 손실이 pips로 변환됩니다.
* 0으로 나누기에 대한 보호가 추가됩니다.

이것은 전적으로 사용자 수준의 결정입니다.

---

### 6️⃣ 출력과 결과 반환

```python
return max_pips
```

이 함수는 이미 해석된 값을 반환하며, 트레이딩 결정에 바로 사용할 수 있습니다.

---

## 저수준 메서드의 역할

책임의 경계가 명확합니다.

**`tick_value_with_size()`**:

* tick value와 size 파라미터를 반환합니다.
* 포지션 볼륨을 알지 못합니다.
* 허용 가능한 리스크를 알지 못합니다.
* Stop Loss를 계산하지 않습니다.

**사용자 코드**:

* 볼륨과 리스크를 설정합니다.
* 모든 계산을 수행합니다.
* 트레이딩 결정을 내립니다.

---

## 요약

이 예제는 기본적인 리스크 패턴을 보여줍니다.

> **시장 파라미터 가져오기 → 리스크 계산 → 트레이딩 레벨 결정**

`tick_value_with_size()` 메서드는 원본 데이터를 제공하며, 모든 리스크 관리 로직은 사용자 측에서 구현됩니다.
