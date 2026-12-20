## symbol_info_margin_rate — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak získat **požadavky na marži pro obchodní symbol** v závislosti na směru obchodu pomocí nízkoúrovňové asynchronní metody `symbol_info_margin_rate()`.

Na rozdíl od parametrů symbolu, které nezávisí na směru (digits, spread, swap atd.), se požadavky na marži mohou **lišit pro BUY a SELL**.

Metoda se používá, když potřebujete pochopit:

* Kolik marže je potřeba k otevření pozice
* Zda jsou podmínky stejné pro nákup a prodej
* Jak typ účtu nebo nástroj ovlivňuje výpočet marže

---

## Signatura metody

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* Metoda je asynchronní a musí být volána s `await`
* `symbol` — název obchodního symbolu (např. `"XAUUSD"`)
* `order_type` určuje směr obchodu (`BUY`, `SELL` atd.)
* `deadline` a `cancellation_event` řídí dobu provádění
* Metoda vrací objekt s koeficienty marže

---

## 🧩 Příklad kódu — Porovnání marže pro BUY a SELL

```python
# Získat sazby marže pro BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Získat sazby marže pro SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Sazby marže XAUUSD:")
print(f"  BUY  - Initial: {buy_rates.initial_margin_rate}, Maintenance: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Initial: {sell_rates.initial_margin_rate}, Maintenance: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Stejné sazby marže pro oba směry (hedge účet)")
else:
    print("  Rozdílné sazby marže (zkontrolujte typ účtu)")
```

V tomto příkladu se metoda volá dvakrát pro stejný symbol, ale s různými směry obchodu.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Požadavek na parametry marže pro BUY

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

V tomto kroku:

* Se provede jedno asynchronní volání
* Název symbolu a typ pokynu BUY jsou předány terminálu
* Je vrácen objekt s parametry marže pro nákup

Vrácený objekt obsahuje koeficienty, které terminál používá při výpočtu marže pro pozici BUY.

---

### 2️⃣ Požadavek na parametry marže pro SELL

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

Metoda je volána znovu:

* Stejný symbol
* Stejná metoda
* Jiný směr obchodu

Výsledkem je druhý objekt s parametry marže — nyní pro pozici SELL.

Každé volání:

* Je nezávislé
* Se provede samostatným požadavkem
* Vrací data pouze pro zadaný směr

---

### 3️⃣ Práce se získanými daty

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

Oba objekty (`buy_rates` a `sell_rates`) obsahují stejná pole:

* `initial_margin_rate` — koeficient počáteční marže
* `maintenance_margin_rate` — koeficient udržovací marže

Jsou to číselné hodnoty, které lze:

* Porovnat
* Zaznamenat do logu
* Použít ve vlastních výpočtech

---

### 4️⃣ Porovnání požadavků na marži

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

Zde začíná aplikační logika.

V příkladu se porovnává **počáteční marže** pro BUY a SELL:

* Pokud jsou hodnoty shodné — podmínky marže jsou symetrické
* Pokud se liší — požadavky závisí na směru obchodu

Toto porovnání není součástí API — je to rozhodnutí uživatelského kódu.

---

### 5️⃣ Interpretace výsledků

```python
print("Stejné sazby marže pro oba směry (hedge účet)")
```

Pokud se hodnoty shodují, můžete obvykle usoudit, že:

* Účet funguje v režimu hedge
* Požadavky na marži jsou stejné pro BUY a SELL

---

```python
print("Rozdílné sazby marže (zkontrolujte typ účtu)")
```

Pokud se hodnoty liší:

* Marže závisí na směru pozice
* To může souviset s typem účtu nebo nástrojem

Kód nedělá žádné předpoklady, pouze zaznamenává fakt rozdílu.

---

## Shrnutí

V tomto příkladu se `symbol_info_margin_rate()` používá k získání a porovnání požadavků na marži pro jeden symbol v různých směrech obchodu.

Metoda vrací koeficienty marže pro zadaný symbol a typ pokynu a veškerá logika analýzy a interpretace zůstává na straně volajícího kódu.
