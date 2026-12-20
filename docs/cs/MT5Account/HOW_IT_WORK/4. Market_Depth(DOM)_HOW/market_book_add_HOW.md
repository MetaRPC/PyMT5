## market_book_add / market_book_get / market_book_release — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje **kompletní životní cyklus práce s hloubkou trhu (DOM)**:

1. přihlášení k odběru DOM pro symbol
2. periodické získávání aktuálního stavu knihy objednávek
3. zobrazení úrovní objednávek
4. správné uzavření odběru

Zde je DOM použit jako **živý stav trhu**, který se v čase aktualizuje, zatímco nízkoúrovňové metody slouží jako zdroje dat a řídicí operace.

---

## Použité metody

Tento příklad používá tři nízkoúrovňové metody:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

Jejich role:

* `market_book_add` — otevírá DOM a registruje odběr
* `market_book_get` — vrací aktuální snímek knihy objednávek
* `market_book_release` — uzavírá DOM a uvolňuje prostředky

---

## 🧩 Příklad kódu — Přihlášení a sledování DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Přihlásit se a sledovat DOM po zadanou dobu"""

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
        # 1. Přihlásit se k odběru DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Nepodařilo se přihlásit k odběru DOM pro {symbol}")
            return

        print(f"[SUBSCRIBED] Sledování DOM pro {symbol} po dobu {duration} sekund\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Periodicky číst snímek DOM
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # vymazat obrazovku

            print(f"=== {symbol} Hloubka trhu ===")
            print(f"Celkem úrovní: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Typ':<10} {'Cena':<15} {'Objem':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Odhlásit se z odběru DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Sledování DOM pro {symbol} ukončeno")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Přihlášení k odběru DOM

```python
result = await account.market_book_add(symbol)
```

V tomto kroku:

* terminál otevře knihu objednávek pro symbol
* server začne udržovat stav DOM
* je vrácen příznak úspěchu operace

Bez tohoto kroku nebude `market_book_get` fungovat.

---

### 2️⃣ Smyčka sledování

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

Smyčka:

* běží po zadanou dobu
* pravidelně si vyžádá aktuální stav DOM
* neukládá historii — pouze aktuální snímek

---

### 3️⃣ Získání aktuálního stavu knihy objednávek

```python
dom_data = await account.market_book_get(symbol)
```

Metoda vrací:

* seznam úrovní objednávek
* každá úroveň obsahuje cenu, objem a typ

Toto je **snímek stavu trhu v aktuálním okamžiku**.

---

### 4️⃣ Zobrazení úrovní

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

Uživatelský kód:

* volí, kolik úrovní zobrazit
* interpretuje typ objednávky (BUY / SELL)
* formátuje výstup

API se na vizualizaci nepodílí.

---

### 5️⃣ Uzavření odběru

```python
await account.market_book_release(symbol)
```

Důležité:

* DOM musí být explicitně uzavřen
* tím se uvolní prostředky na serveru a terminálu
* bez toho zůstane odběr aktivní

---

## Role nízkoúrovňových metod

Jasná hranice odpovědnosti:

**`market_book_add`**:

* otevírá DOM
* registruje odběr

**`market_book_get`**:

* vrací aktuální snímek knihy objednávek
* nestreamuje data

**`market_book_release`**:

* uzavírá DOM
* uvolňuje prostředky

**Uživatelský kód**:

* určuje frekvenci dotazování
* formátuje data
* rozhoduje, jak dlouho trh sledovat

---

## Shrnutí

Tento příklad ilustruje standardní vzor DOM:

> **přihlásit se → pravidelně získávat stav → zpracovat → správně se odhlásit**

Nízkoúrovňové metody řídí přístup k DOM, zatímco veškerá logika sledování a využití dat zůstává na straně uživatele.
