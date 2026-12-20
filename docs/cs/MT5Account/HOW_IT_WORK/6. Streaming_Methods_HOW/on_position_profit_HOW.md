## on_position_profit — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak použít nízkoúrovňovou streamovací metodu `on_position_profit()` pro **reakci na změny zisku otevřených pozic v reálném čase** a provádění automatických obchodních akcí, jakmile je splněna zadaná podmínka.

V tomto případě je implementován logický take-profit:

> jakmile zisk pozice dosáhne zadané hodnoty — pozice se automaticky uzavře.

Důležité: nejde o **serverový TP**, ale o uživatelskou logiku postavenou nad streamem aktualizací.

---

## Signatura metody

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

Klíčové body:

* metoda je asynchronní a streamovací (`async for`)
* pracuje v čase, nikoli jako jednorázové volání
* vrací **aktualizace**, nikoli kompletní snímek stavu
* nečiní obchodní rozhodnutí

---

## 🧩 Příklad kódu — Automatický take-profit při dosažení cílového zisku

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Auto TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Pozice #{pos.ticket} uzavřena")
            else:
                print(f"[FAILED] Kód: {result.returned_code}")
                print(f"Popis: {result.returned_code_description}")
```

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Přihlášení ke streamu aktualizací zisku

```python
async for update in account.on_position_profit(...):
```

V této fázi:

* se vytvoří odběr aktualizací zisku
* server pravidelně posílá data
* smyčka běží, dokud není explicitně zastavena

Toto je **stream**, nikoli běžný požadavek.

---

### 2️⃣ Interval aktualizací

```python
interval_ms=500
```

Parametr nastavuje:

* frekvenci dotazování serveru
* rovnováhu mezi aktuálností a zátěží

Metoda nepracuje „na tržní událost“, ale v zadaném intervalu.

---

### 3️⃣ Filtrování prázdných aktualizací

```python
ignore_empty=True
```

Když je zapnuto:

* rámce bez změn jsou přeskočeny
* uživatelský kód dostává jen smysluplné události

To zjednodušuje zpracování a snižuje šum.

---

### 4️⃣ Práce pouze se změněnými pozicemi

```python
for pos in update.updated_positions:
```

Důležité:

* v každé aktualizaci nepřicházejí všechny pozice
* pouze ty, jejichž zisk se změnil
* jde o typický událostmi řízený vzor

---

### 5️⃣ Kontrola uživatelské podmínky

```python
if pos.profit >= target_profit:
```

Zde se provádí **uživatelská byznys logika**:

* API neví, co je cílový zisk
* API neporovnává hodnoty
* API pouze hlásí fakta

---

### 6️⃣ Zahájení obchodní akce

```python
result = await account.order_close(close_req)
```

Jakmile je podmínka splněna:

* se odešle příkaz k uzavření pozice
* stav účtu se může změnit
* provede se skutečná obchodní operace

---

### 7️⃣ Kontrola výsledku uzavření

```python
if result.returned_code == 10009:
```

I automatické uzavření:

* není ve výchozím nastavení považováno za úspěšné
* vyžaduje ověření výsledku (kód 10009 = úspěšné provedení)
* může být serverem zamítnuto

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`on_position_profit()`**:

* dodává stream aktualizací zisku
* nečiní rozhodnutí
* neuzavírá pozice

**`order_close()`**:

* provádí obchodní akci
* pokouší se uzavřít pozici
* vrací výsledek

**Uživatelský kód**:

* nastavuje cílový zisk
* činí rozhodnutí o uzavření
* propojuje událost a akci

---

## Architektonický vzor

Tento příklad ilustruje základní vzor:

> **stream → podmínka → akce**

Nebo v pojmech obchodní strategie:

> **pozorování → spoušť → provedení**

---

## Shrnutí

Metoda `on_position_profit()` je navržena pro **reaktivní řízení stavu pozic**.

Umožňuje budovat vlastní strategie řízení:

* take-profit
* trailingovou logiku
* výstupy na základě rizika

přičemž zůstává striktně nízkoúrovňovým zdrojem dat, nikoli rozhodovacím mechanismem.
