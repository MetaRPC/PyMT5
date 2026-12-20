## market_book_release — Jak to funguje

---

## 📌 Přehled

Metoda `market_book_release()` je určena k **explicitnímu ukončení práce s hloubkou trhu (DOM)** pro symbol.

Neexistuje pro získávání dat ani analýzu trhu, ale pro **správné řízení životního cyklu DOM jako prostředku**.

Tuto metodu je nutné zavolat **vždy**, když je práce s knihou objednávek dokončena.

---

## Proč market_book_release existuje

DOM **není jednorázový požadavek**, ale aktivní prostředek:

* otevírá se voláním `market_book_add()`
* je udržován serverem a terminálem
* spotřebovává prostředky
* existuje v čase

`market_book_release()` je potřeba k tomu, aby **systému explicitně sdělil**, že:

> „Tato kniha objednávek už není potřeba, prostředky lze uvolnit“

Bez tohoto volání je DOM považován za aktivní.

---

## Signatura metody

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* metoda je asynchronní
* pracuje v rámci již navázaného připojení
* nevrací tržní data
* neuzavírá připojení k serveru

---

## 🧩 Příklad kódu — Zaručené odhlášení pomocí context manageru

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Nepodařilo se přihlásit k odběru DOM pro {symbol}")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")
```

Tento příklad demonstruje správný vzor použití metody `market_book_release()`.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Otevření DOM

```python
await account.market_book_add(symbol)
```

DOM je převeden do aktivního stavu:

* terminál začne udržovat knihu objednávek
* data se stanou dostupnými přes `market_book_get()`

---

### 2️⃣ Práce s knihou objednávek uvnitř kontextu

```python
yield
```

V tomto bloku:

* DOM je zaručeně otevřen
* můžete bezpečně požádat o jeho stav
* uživatelský kód může skončit jakýmkoli způsobem

---

### 3️⃣ Automatické odhlášení

```python
await account.market_book_release(symbol)
```

Tento kód se provede **vždy**:

* při normálním ukončení
* při `return`
* při výjimce

Toto je klíčová záruka správného uvolnění prostředků.

---

## Co market_book_release dělá a co NEdělá

**Dělá:**

* uzavírá DOM pro symbol
* uvolňuje prostředky terminálu a serveru
* ukončuje odběr knihy objednávek

**Nedělá:**

* neuzavírá připojení
* neukončuje obchodní relaci
* neovlivňuje ostatní symboly
* nevrací data

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`market_book_release()`**:

* řídí životní cyklus DOM
* ukončuje práci s prostředkem

**Uživatelský kód**:

* rozhoduje, kdy už DOM není potřeba
* zaručuje volání release
* definuje architekturu (try/finally, context manager atd.)

---

## Shrnutí

Metoda `market_book_release()` byla vytvořena pro jeden konkrétní účel:

> **explicitně a bezpečně ukončit práci s knihou objednávek**

Není volitelná a měla by být považována za **povinný krok** při jakékoli práci s DOM.

Správný vzor použití:

> **otevřít DOM → pracovat → vždy uvolnit prostředek**
