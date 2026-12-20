## market_book_release — Paano ito gumagana

---

## 📌 Pangkalahatang-ideya

Ang method na `market_book_release()` ay para **malinaw na tapusin ang pagtrabaho sa Depth of Market (DOM)** para sa isang simbolo.

Hindi ito para sa pagkuha ng data o market analysis, kundi para sa **tamang pamamahala ng DOM bilang resource**.

Dapat **laging** tawagin kapag tapos na ang gawain sa order book.

---

## Bakit may `market_book_release`

Hindi one-shot request ang DOM, kundi aktibong resource:

* binubuksan gamit ang `market_book_add()`
* pinapanatili ng server at terminal
* kumokonsumo ng resource
* nananatili hanggang i-release

Sinasaabi ng `market_book_release()` sa system:

> "Hindi na kailangan ang order book na ito — puwede nang palayain ang resource"

Kung hindi tatawagin, ituturing pa ring aktibo ang DOM.

---

## Method Signature

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

* async, sa umiiral na koneksyon
* walang market data ang ibinabalik
* hindi isinasara ang koneksyon sa server

---

## 🧩 Halimbawa — guaranteed unsubscribe gamit ang context manager

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Hindi na-subscribe ang DOM {symbol}")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")
```

---

## 🟢 Detalyadong paliwanag

### 1️⃣ Buksan ang DOM

Aktibo ang kalagayan; available ang data sa `market_book_get()`.

### 2️⃣ Trabaho sa loob ng context

`yield` — garantisadong bukas ang DOM habang gumagawa ng request.

### 3️⃣ Awtomatikong unsubscribe

Laging tatakbo ang `market_book_release` — normal exit, `return`, o exception.

---

## Ano ang ginagawa at HINDI ginagawa

**Ginagawa:** isinara ang DOM, inilalabas ang resource, tinatapos ang subscription.

**Hindi:** hindi isinasara ang connection, hindi tinatapos ang trading session, hindi naaapektuhan ang ibang simbolo, walang data na ibinabalik.

---

## Tungkulin ng low-level method

**`market_book_release()`**: lifecycle ng DOM, pagtatapos ng resource work.

**User**: kung kailan hindi na kailangan ang DOM, garantisadong release, arkitektura (try/finally, context manager).

---

## Buod

> **malinaw at ligtas na tapusin ang pagtrabaho sa order book**

Hindi opsyonal ang method — **required step** sa anumang DOM workflow:

> **buksan ang DOM → magtrabaho → laging i-release ang resource**