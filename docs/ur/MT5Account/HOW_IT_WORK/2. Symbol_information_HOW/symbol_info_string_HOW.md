## symbol_info_string — یہ کیسے کام کرتا ہے (SYMBOL_PATH)

---

## 📌 جائزہ

`symbol_info_string()` سے سمبل کی **string پراپرٹی** لیں اور ایپلیکیشن میں parse کریں۔

مثال: `SYMBOL_PATH` — Market Watch درخت میں سمبل کا راستہ۔

---

## میتھڈ کا دستخط

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

---

## 🧩 کوڈ کی مثال

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Symbol Path: {path}")
print(f"Hierarchy: {' > '.join(folders)}")
```

`result.value` سٹرنگ — split اور display آپ کے کوڈ میں۔

---

## SYMBOL_PATH کا مطلب

Market Watch tree میں **سمبل کہاں ہے**۔ آخری عنصر سمبل؛ پہلے گروپس۔

مثال: `Forex\\Majors\\EURUSD` → Majors کے اندر EURUSD، Forex کے تحت۔

**نوٹ:** بروکرز میں structure مختلف ہو سکتا ہے — وضاحتی metadata، سخت format نہیں۔

---

## خلاصہ

میتھڈ سٹرنگ لوٹاتا ہے؛ parse اور استعمال مکمل طور پر user side۔