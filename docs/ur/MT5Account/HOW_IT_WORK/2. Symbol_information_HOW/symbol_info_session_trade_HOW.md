## symbol_info_session_trade — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

`symbol_info_session_trade()` سے پتہ چلتا ہے **اب اس سمبل پر trade کھولنے/بند کرنے کی اجازت ہے یا نہیں**۔

quote sessions سے مختلف سوال:

> *اس لمحے اس سمبل پر trade کر سکتے ہیں؟*

آرڈر بھیجنے سے پہلے عام safety check۔

---

## میتھڈ کا دستخط

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

واپسی: session شروع/ختم کے اوقات۔

---

## خلاصہ

موجودہ وقت trade session میں ہے یا نہیں — user code میں اوقات parse کر کے فیصلہ۔