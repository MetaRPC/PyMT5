## symbol_info_session_quote — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

`symbol_info_session_quote()` سے **quote sessions** — ہفتے کے کس دن کس وقت ٹرمینل کوٹس دیتا ہے۔

* یہ **quotes** ہیں، trade کھولنے کی اجازت نہیں
* دن بہ دن فرق ہو سکتا ہے
* ایک دن میں متعدد sessions

---

## میتھڈ کا دستخط

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

`session_index` — اس دن کے اندر session نمبر (0 سے)۔

---

## خلاصہ

Quote اوقات جاننے کے لیے؛ trade session کے لیے `symbol_info_session_trade()` الگ میتھڈ ہے۔