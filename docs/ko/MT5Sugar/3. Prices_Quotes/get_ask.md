# ASK 가격 가져오기 (`get_ask`)

> **Sugar 메서드:** 심볼의 현재 ASK 가격을 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_ask(symbol)`
* **반환:** ASK 가격 (`float`)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ 입력 / 출력

| 입력 | 유형 | 설명 |
|-------|------|-------------|
| `symbol` | `Optional[str]` | 거래 심볼 (예: "EURUSD"). None이면 default_symbol 사용 |

| 출력 | 유형 | 설명 |
|--------|------|-------------|
| `ask` | `float` | 현재 ASK 가격 |

---

## 🏛️ 핵심 사항

* **무엇인가:** ASK 가격 - 매수(롱 진입 / 숏 청산)할 수 있는 가격입니다.
* **왜 필요한가:** 롱 포지션 진입, 숏 포지션 청산, 체결 가격 확인.
* **기억하세요:** 항상 ASK > BID (Spread를 지불함)

---

## ⚡ 내부 동작

```
MT5Sugar.get_ask(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## 사용 시점

**롱 포지션 진입** - ASK 가격에 매수

**숏 포지션 청산** - 숏의 청산 가격

**진입 비용 계산** - ASK + Spread

**Spread 모니터링** - ASK - BID

**주문 검증** - 유리한 가격 확인

---

## 🔗 사용 예제

### 1) 현재 ASK에서 롱 포지션 진입

```python
ask = await sugar.get_ask("EURUSD")
print(f"ASK에서 롱 진입: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# 포지션이 ASK 가격에 열림
```

---

### 2) Spread를 포함한 총 진입 비용 계산

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"비용:   ASK + spread = {ask:.5f}")
```

---

### 3) 유리한 ASK 가격 대기

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"좋은 가격! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## 관련 메서드

**가격 메서드:**

* `get_bid()` - BID 가격 (매도 가격)
* `get_spread()` - 포인트 단위의 Spread
* `get_price_info()` - 완전한 가격 데이터
* `wait_for_price()` - 가격 갱신 대기

**가격 관계:**
```python
# ASK = 매수하는 가격
ask = await sugar.get_ask("EURUSD")

# BID = 매도하는 가격
bid = await sugar.get_bid("EURUSD")

# 항상 참:
assert ask > bid
```

---

## 흔한 실수

### 1) BID가 필요한데 ASK 사용

```python
# 잘못됨 - 롱 청산에 ASK 사용
ask = await sugar.get_ask("EURUSD")
# 롱 포지션은 ASK가 아니라 BID에서 청산됩니다!

# 올바름 - 롱은 BID에서 청산
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) Spread 비용을 잊음

```python
# 잘못됨 - Spread를 고려하지 않음
ask = await sugar.get_ask("EURUSD")
# 본전이 되려면 가격이 Spread만큼 움직여야 합니다!

# 올바름 - Spread를 반영
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"본전이 되려면 {spread_pips:.1f} pips가 필요함")
```

---

## 유용한 팁

1. **롱 진입에는 ASK** - ASK 가격에 매수합니다

2. **숏 청산에는 ASK** - 숏 청산은 ASK에서

3. **항상 BID보다 높음** - ASK = BID + Spread

4. **Spread가 비용** - 수익을 내려면 Spread를 극복해야 합니다

5. **get_price_info() 사용** - BID와 ASK를 함께 가져오기

---

## 📚 함께 보기

- [get_bid](get_bid.md) - BID 가격 가져오기
- [get_spread](get_spread.md) - bid-ask Spread 가져오기
- [get_price_info](get_price_info.md) - BID, ASK, Spread를 함께 가져오기
