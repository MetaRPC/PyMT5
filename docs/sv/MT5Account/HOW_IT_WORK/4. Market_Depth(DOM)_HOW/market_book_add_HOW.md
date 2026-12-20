## market_book_add / market_book_get / market_book_release — Så fungerar det

---

## 📌 Översikt

Detta exempel visar **hela livscykeln för att arbeta med marknadsdjup (DOM)**:

1. prenumerera på DOM för en symbol
2. periodiskt hämta orderbokens aktuella tillstånd
3. visa ordernivåer
4. korrekt stänga prenumerationen

Här används DOM som **ett live-marknadstillstånd** som uppdateras över tid, medan lågnivåmetoderna fungerar som datakällor och kontrolloperationer.

---

## Metoder som används

Detta exempel använder tre lågnivåmetoder:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

Deras roller:

* `market_book_add` — öppnar DOM och registrerar prenumerationen
* `market_book_get` — returnerar en ögonblicksbild av den aktuella orderboken
* `market_book_release` — stänger DOM och frigör resurser

---

## 🧩 Kodexempel — Prenumerera på och övervaka DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Prenumerera på och övervaka DOM under angiven tid"""

    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 1. Prenumerera på DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Kunde inte prenumerera på {symbol} DOM")
            return

        print(f"[SUBSCRIBED] Övervakar {symbol} DOM i {duration} sekunder\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Läs periodiskt en ögonblicksbild av DOM
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # rensa skärmen

            print(f"=== {symbol} marknadsdjup ===")
            print(f"Totalt antal nivåer: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Typ':<10} {'Pris':<15} {'Volym':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Avsluta prenumerationen på DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Slutade övervaka {symbol} DOM")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Prenumerera på DOM

```python
result = await account.market_book_add(symbol)
```

I detta steg:

* terminalen öppnar orderboken för symbolen
* servern börjar upprätthålla DOM-tillståndet
* en flagga för om operationen lyckades returneras

Utan detta steg fungerar inte `market_book_get`.

---

### 2️⃣ Övervakningsloopen

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

Loopen:

* körs under den angivna tiden
* begär regelbundet det aktuella DOM-tillståndet
* lagrar ingen historik — endast den aktuella ögonblicksbilden

---

### 3️⃣ Hämta orderbokens aktuella tillstånd

```python
dom_data = await account.market_book_get(symbol)
```

Metoden returnerar:

* en lista med ordernivåer
* varje nivå innehåller pris, volym och typ

Detta är **en ögonblicksbild av marknadens tillstånd vid den aktuella tidpunkten**.

---

### 4️⃣ Visa nivåer

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

Användarkoden:

* väljer hur många nivåer som ska visas
* tolkar order-typen (BUY / SELL)
* formaterar utskriften

API:et deltar inte i visualiseringen.

---

### 5️⃣ Stänga prenumerationen

```python
await account.market_book_release(symbol)
```

Viktigt:

* DOM måste stängas explicit
* detta frigör resurser på servern och i terminalen
* utan detta förblir prenumerationen aktiv

---

## Lågnivåmetodernas roll

Tydlig ansvarsgräns:

**`market_book_add`**:

* öppnar DOM
* registrerar prenumerationen

**`market_book_get`**:

* returnerar en ögonblicksbild av den aktuella orderboken
* strömmar inte data

**`market_book_release`**:

* stänger DOM
* frigör resurser

**Användarkod**:

* bestämmer pollningsfrekvensen
* formaterar data
* bestämmer hur länge marknaden ska övervakas

---

## Sammanfattning

Detta exempel illustrerar standardmönstret för DOM:

> **prenumerera → hämta tillstånd regelbundet → behandla → avsluta prenumerationen korrekt**

Lågnivåmetoderna styr åtkomsten till DOM, medan all logik för övervakning och användning av data ligger kvar på användarsidan.
