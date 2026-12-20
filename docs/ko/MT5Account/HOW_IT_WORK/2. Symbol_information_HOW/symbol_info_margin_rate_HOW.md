## symbol_info_margin_rate — 동작 방식

---

## 📌 개요

이 예제는 저수준 비동기 메서드 `symbol_info_margin_rate()`를 사용하여 거래 방향에 따른 **트레이딩 심볼의 증거금 요건**을 가져오는 방법을 보여줍니다.

방향에 의존하지 않는 심볼 파라미터(digits, spread, swap 등)와 달리, 증거금 요건은 **BUY와 SELL에 따라 다를 수 있습니다**.

이 메서드는 다음을 이해해야 할 때 사용합니다.

* 포지션을 개설하는 데 증거금이 얼마나 필요한지
* 매수와 매도의 조건이 동일한지
* 계좌 유형이나 상품이 증거금 계산에 어떤 영향을 주는지

---

## 메서드 시그니처

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

핵심 포인트:

* 이 메서드는 비동기이며 반드시 `await`로 호출해야 합니다.
* `symbol` — 트레이딩 심볼 이름(예: `"XAUUSD"`)
* `order_type`은 거래 방향(`BUY`, `SELL` 등)을 지정합니다.
* `deadline`과 `cancellation_event`는 실행 시간을 제어합니다.
* 이 메서드는 증거금 계수를 담은 객체를 반환합니다.

---

## 🧩 코드 예제 — BUY와 SELL의 증거금 비교

```python
# BUY 증거금 요율 가져오기
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# SELL 증거금 요율 가져오기
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD 증거금 요율:")
print(f"  BUY  - 초기: {buy_rates.initial_margin_rate}, 유지: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - 초기: {sell_rates.initial_margin_rate}, 유지: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  양방향 모두 동일한 증거금 요율 (hedge 계좌)")
else:
    print("  서로 다른 증거금 요율 (계좌 유형 확인)")
```

이 예제에서는 같은 심볼에 대해 서로 다른 거래 방향으로 메서드를 두 번 호출합니다.

---

## 🟢 자세한 설명

---

### 1️⃣ BUY에 대한 증거금 파라미터 요청

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

이 단계에서는:

* 하나의 비동기 호출이 수행됩니다.
* 심볼 이름과 BUY 주문 유형이 터미널에 전달됩니다.
* 매수에 대한 증거금 파라미터를 담은 객체가 반환됩니다.

반환된 객체에는 터미널이 BUY 포지션의 증거금을 계산할 때 사용하는 계수가 들어 있습니다.

---

### 2️⃣ SELL에 대한 증거금 파라미터 요청

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

이 메서드를 다시 호출합니다.

* 같은 심볼
* 같은 메서드
* 다른 거래 방향

결과는 증거금 파라미터를 담은 두 번째 객체로, 이번에는 SELL 포지션에 대한 것입니다.

각 호출은:

* 독립적입니다.
* 별도의 요청으로 실행됩니다.
* 지정된 방향에 대한 데이터만 반환합니다.

---

### 3️⃣ 가져온 데이터 다루기

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

두 객체(`buy_rates`와 `sell_rates`)는 동일한 필드를 포함합니다.

* `initial_margin_rate` — 초기 증거금 계수
* `maintenance_margin_rate` — 유지 증거금 계수

이들은 다음이 가능한 숫자 값입니다.

* 비교
* 로깅
* 자신만의 계산에 사용

---

### 4️⃣ 증거금 요건 비교

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

애플리케이션 로직이 시작됩니다.

이 예제에서는 BUY와 SELL의 **초기 증거금**을 비교합니다.

* 값이 같으면 — 증거금 조건이 대칭적입니다.
* 값이 다르면 — 요건이 거래 방향에 의존합니다.

이 비교는 API의 일부가 아니라 사용자 코드의 결정입니다.

---

### 5️⃣ 결과 해석

```python
print("  양방향 모두 동일한 증거금 요율 (hedge 계좌)")
```

값이 일치하면 일반적으로 다음과 같이 결론 내릴 수 있습니다.

* 계좌가 hedge 모드로 동작합니다.
* 증거금 요건이 BUY와 SELL에 대해 동일합니다.

---

```python
print("  서로 다른 증거금 요율 (계좌 유형 확인)")
```

값이 다르면:

* 증거금이 포지션 방향에 의존합니다.
* 이는 계좌 유형이나 상품과 관련이 있을 수 있습니다.

코드는 어떤 가정도 하지 않고, 차이가 있다는 사실만 기록합니다.

---

## 요약

이 예제에서 `symbol_info_margin_rate()`는 한 심볼에 대해 서로 다른 거래 방향의 증거금 요건을 가져와 비교하는 데 사용됩니다.

이 메서드는 지정된 심볼과 주문 유형에 대한 증거금 계수를 반환하며, 모든 분석과 해석 로직은 호출하는 코드 측에 남습니다.
