## order_history — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak pomocí nízkoúrovňové asynchronní metody `order_history()` získat **historická obchodní data pro daný časový rozsah** a provést **vlastní analýzu obchodů** na straně klienta.

V tomto scénáři se metoda používá jako zdroj surových dat pro výpočet:

* počtu ziskových obchodů
* počtu ztrátových obchodů
* win rate
* celkového zisku a ztráty

Veškerá analytická logika je implementována v uživatelském kódu.

---

## Signatura metody

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* Metoda je asynchronní a volá se pomocí `await`
* `from_dt` / `to_dt` definují časový rozsah pro získání historie
* `items_per_page=0` vypíná stránkování a vrací všechna data najednou
* Metoda vrací historické záznamy bez jakékoli analýzy

---

## 🧩 Příklad kódu — Analýza ziskových vs. ztrátových obchodů

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analýza ziskových vs. ztrátových obchodů"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("Obchodní statistiky:")
    print(f"  Celkem obchodů: {total_trades}")
    print(f"  Zisky: {wins} ({win_rate:.1f}%)")
    print(f"  Ztráty: {losses}")
    print(f"  Zisk ze ziskových: ${total_win_profit:.2f}")
    print(f"  Zisk ze ztrátových: ${total_loss_profit:.2f}")
    print(f"  Čistý zisk: ${result['net_profit']:+.2f}")

    return result
```

Tento příklad demonstruje kompletní pracovní postup analýzy na uživatelské úrovni postavený nad surovými historickými daty.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Volání metody order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

V tomto kroku:

* se provede jeden asynchronní požadavek
* server vrátí všechny historické záznamy v daném časovém rozsahu
* neuplatní se žádné filtrování, agregace ani klasifikace

Výsledek představuje **surová historická obchodní data**.

---

### 2️⃣ Inicializace čítačů a akumulátorů

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

Tyto proměnné jsou součástí uživatelské logiky:

* API nesleduje statistiky zisků/ztrát
* všechny čítače se inicializují ručně

---

### 3️⃣ Iterace přes historické záznamy

```python
for item in data.history_data:
```

`history_data` je seznam historických záznamů.

Každý záznam může představovat různé entity (pokyny, obchody atd.), takže uživatelský kód musí rozhodnout, co zpracovat.

---

### 4️⃣ Filtrování pouze provedených obchodů

```python
if item.history_deal:
```

V tomto příkladu:

* se analyzují pouze provedené obchody
* záznamy bez obchodu (deal) se přeskakují

Toto pravidlo filtrování je zcela definováno uživatelem.

---

### 5️⃣ Klasifikace obchodů podle zisku

```python
profit = item.history_deal.profit
```

Hodnota zisku se poté klasifikuje:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API nedefinuje, co představuje zisk nebo ztrátu.

---

### 6️⃣ Výpočet finálních statistik

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Všechny statistické výpočty se provádějí v uživatelském kódu, včetně ošetření hraničních případů.

---

### 7️⃣ Sestavení výsledného objektu

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

Finální analytický výsledek je čistě konstrukt na straně klienta.

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`order_history()`**:

* získává historické obchodní záznamy
* filtruje podle časového rozsahu
* podporuje řazení a stránkování
* data neanalyzuje ani neagreguje

**Uživatelský kód**:

* vybírá, které záznamy zpracovat
* definuje logiku zisků/ztrát
* počítá statistiky
* vytváří analytický výstup

---

## Shrnutí

Tento příklad ilustruje standardní vzor práce s historickými daty:

> **získat surovou historii → filtrovat záznamy → analyzovat výsledky → sestavit statistiky**

Metoda `order_history()` poskytuje přístup k historickým datům, zatímco veškerá analytická a rozhodovací logika zůstává na straně uživatele.
