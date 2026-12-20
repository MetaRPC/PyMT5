## Cum funcționează symbol_info_tick

---

## 📌 Prezentare

Exemplul citește ultima cotație cu metoda asincronă de nivel jos `symbol_info_tick()` și validează datele de piață înainte de tranzacționare.

Cotația conține cele mai recente date disponibile, inclusiv prețurile Bid și Ask și ora. Codul verifică dacă valorile sunt potrivite pentru operațiunea pe care vrei să o faci.

---

## Semnătura metodei

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Detalii de apelare:**

* Apelează metoda asincronă cu `await`.
* `symbol` este numele instrumentului.
* Rezultatul este un obiect cu ultima cotație cunoscută.
* Codul apelant stabilește cum validează datele.

---

## 🧩 Exemplu de cod: validarea cotației înainte de tranzacționare

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Prețuri nevalide: Bid={tick.bid}, Ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread nevalid: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Cotația este prea veche: {age} secunde")
                return False

        print("Cotația a trecut verificările")
        return True

    except Exception as e:
        print(f"Validarea a eșuat: {e}")
        return False
```

Exemplul verifică datele înainte de a trimite un ordin.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Citirea ultimei cotații

```python
tick = await account.symbol_info_tick(symbol)
```

În această etapă:

* funcția efectuează un singur apel asincron;
* terminalul returnează ultima cotație cunoscută pentru instrument;
* obiectul `tick` conține prețurile și ora.

Metoda transmite datele furnizate de terminal.

---

### 2️⃣ Verificarea prețurilor Bid și Ask

```python
if tick.bid <= 0 or tick.ask <= 0:
```

Funcția verifică dacă prețurile din răspuns sunt utilizabile:

* Valorile `<= 0` sunt tratate ca prețuri nevalide în exemplu.
* În acest caz, funcția returnează `False`.

---

### 3️⃣ Verificarea spread-ului

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

Funcția compară prețurile:

* Ask trebuie să fie mai mare decât Bid.
* Diferența dintre ele trebuie să fie pozitivă.

---

### 4️⃣ Verificarea vechimii cotației

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

Funcția compară ora cotației cu ora curentă:

* `tick.time_utc` este un marcaj temporal Unix.
* Vechimea se calculează în secunde.

---

```python
if age > 10:
```

Exemplul folosește un prag propriu:

* O cotație mai veche de 10 secunde este respinsă.

Pragul de 10 secunde este ales de codul aplicației.

---

### 5️⃣ Validarea cu succes

```python
print("Cotația a trecut verificările")
return True
```

Dacă toate verificările reușesc, funcția returnează `True`.

---

### 6️⃣ Tratarea erorilor

```python
except Exception:
    return False
```

Dacă apare o eroare la citire sau la validare, funcția returnează `False`, iar codul apelant poate bloca tranzacția.

---

## Rolul metodei de nivel jos

Metoda și funcția din exemplu au roluri distincte:

**`symbol_info_tick()`**:

* returnează ultima cotație;
* furnizează prețurile citite de la terminal;
* furnizează marcajele temporale folosite în verificare.

**`validate_tick()`**:

* verifică prețurile;
* verifică spread-ul;
* verifică vechimea cotației;
* returnează dacă datele au trecut verificările.

---

## Pe scurt

Exemplul arată cum lucrezi cu datele de nivel jos:

> Citește cotația, aplică propriile reguli de validare și decide dacă poți continua.

`symbol_info_tick()` furnizează datele de piață, iar codul apelant le verifică înainte de utilizare.
