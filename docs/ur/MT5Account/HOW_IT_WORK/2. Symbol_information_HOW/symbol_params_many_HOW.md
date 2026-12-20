## symbol_params_many — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

`symbol_params_many()` سے **متعدد سمبلز کے پیرامیٹرز** pagination کے ساتھ۔

بڑی symbol فہرستوں کے لیے API **صفحہ بندی** استعمال کرتا ہے — ہر کال ایک page۔

---

## میتھڈ کا دستخط

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

درخواست `SymbolParamsManyRequest` میں؛ `page_number` اور `items_per_page`۔

---

## 🧩 کوڈ کی مثال — تمام صفحات

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"Page {page_number}: Retrieved {len(data.symbol_infos)} symbols")

        if len(all_symbols) >= data.symbols_total:
            break

        page_number += 1

    return all_symbols
```

`symbols_total` تک جمع — پھر loop ختم۔

---

## خلاصہ

> **صفحہ درخواست → جمع → اگلا صفحہ**

ایک کال میں بہت سی پراپرٹیز؛ iteration logic آپ کے کوڈ میں۔