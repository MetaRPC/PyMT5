## symbol_info_margin_rate — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

`symbol_info_margin_rate()` سے **سمبل کے margin coefficients** trade direction (BUY/SELL) کے لحاظ سے۔

digits یا spread سے مختلف — margin BUY اور SELL پر الگ ہو سکتا ہے۔

---

## میتھڈ کا دستخط

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

---

## 🧩 کوڈ کی مثال — BUY بمقابلہ SELL

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

دو `order_type` — دو کالیں؛ موازنہ user code میں۔

---

## خلاصہ

پوزیشن کھولنے سے پہلے margin سمجھنے کے لیے؛ direction-specific ڈیٹا۔