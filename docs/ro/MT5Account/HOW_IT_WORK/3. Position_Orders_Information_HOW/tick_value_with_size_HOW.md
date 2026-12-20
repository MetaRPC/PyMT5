## Cum funcționează tick_value_with_size

---

## 📌 Prezentare

Exemplul citește valoarea și mărimea pasului de preț cu metoda asincronă de nivel jos `tick_value_with_size()` și estimează distanța până la Stop Loss pentru o pierdere maximă dată.

Metoda furnizează parametrii instrumentului, iar codul apelant efectuează calculele de risc.

---

## Semnătura metodei

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Detalii de apelare:**

* Apelează metoda asincronă cu `await`.
* Transmite o listă de instrumente, chiar dacă ai nevoie de unul singur.
* Rezultatul include valoarea și mărimea pasului de preț.
* Codul aplicației folosește datele pentru a calcula riscul și distanța până la SL.

---

## 🧩 Exemplu de cod: calcularea distanței până la Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Estimează distanța maximă până la SL pentru pierderea admisă."""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Instrumentul {symbol} nu a fost găsit")

    info = data.symbol_tick_size_infos[0]

    # Calculează distanța admisă în pips
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nCalculul distanței până la Stop Loss pentru {symbol}:")
    print(f"  Volum: {lots} loturi")
    print(f"  Pierdere maximă: ${max_loss:.2f}")
    print(f"  Valoarea unui pip: ${profit_per_pip:.2f}")
    print(f"  Distanță maximă până la SL: {max_pips:.1f} pips")

    return max_pips
```

Exemplul estimează distanța în pips pe baza parametrilor instrumentului.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Citirea parametrilor pasului de preț

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

În această etapă:

* funcția face o singură cerere asincronă;
* serverul returnează parametrii instrumentului;
* datele se află în lista `symbol_tick_size_infos`.

Codul apelant alege câmpurile de care are nevoie.

---

### 2️⃣ Verificarea disponibilității datelor

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Instrumentul {symbol} nu a fost găsit")
```

Funcția validează răspunsul:

* verifică dacă serverul a furnizat date;
* întrerupe calculul dacă lista este goală.

---

### 3️⃣ Extragerea datelor instrumentului

```python
info = data.symbol_tick_size_infos[0]
```

Fiecare element conține:

* `TradeTickValue` — valoarea monetară a unui pas de preț;
* mărimea pasului de preț și parametrii contractului.

Exemplul selectează valoarea monetară a pasului de preț.

---

### 4️⃣ Calcularea valorii unui pip

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

În această etapă se face conversia:

* valoarea unui pas de preț se înmulțește cu numărul de pași dintr-un pip;
* rezultatul se ajustează în funcție de volumul poziției, în loturi;
* exemplul presupune că un pip corespunde la zece pași de preț.

Raportul dintre pip și pasul de preț depinde de instrument.

---

### 5️⃣ Calcularea distanței până la Stop Loss

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

Funcția:

* împarte pierderea maximă admisă la valoarea unui pip;
* evită împărțirea la zero.

Distanța estimată depinde de volumul și limita de pierdere alese.

---

### 6️⃣ Afișarea și returnarea rezultatului

```python
return max_pips
```

Funcția afișează calculul și returnează distanța estimată în pips.

---

## Rolul metodei de nivel jos

Metoda și codul apelant au roluri distincte:

**`tick_value_with_size()`**:

* returnează valoarea pasului de preț;
* returnează mărimea pasului de preț;
* furnizează parametrii contractului;
* lasă calculul nivelurilor în seama aplicației.

**Codul apelant**:

* stabilește volumul și riscul;
* efectuează calculele;
* decide cum folosește estimarea.

---

## Pe scurt

Exemplul arată cum pornești de la parametrii instrumentului pentru a estima riscul:

> Citește parametrii pieței, estimează riscul și calculează distanța până la Stop Loss.

`tick_value_with_size()` furnizează datele instrumentului, iar codul apelant efectuează calculele de risc.
