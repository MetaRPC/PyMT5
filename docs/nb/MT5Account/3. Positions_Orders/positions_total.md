# Hente totalt antall åpne posisjoner

> **Forespørsel:** totalt antall åpne posisjoner på handelskontoen akkurat nå.

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.positions_total(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.TradeFunctions`
* **Proto-definisjon:** `PositionsTotal` (definert i `mt5-term-api-trade-functions.proto`)
* **Enum i denne metoden:** 0 enum (bare et enkelt antall)

### RPC

* **Tjeneste:** `mt5_term_api.TradeFunctions`
* **Metode:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Lavnivåklient (generert):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent totalt antall åpne posisjoner uten å hente detaljerte posisjonsdata.
* **Hvorfor du trenger det.** Rask sjekk av åpne posisjoner. Nyttig for risikostyring og handelslogikk.
* **Når du bruker den.** Bruk denne når du bare trenger antallet. Bruk `opened_orders()` for fulle posisjonsdetaljer.

---

## 🎯 Formål

Bruk den til å hente et enkelt antall åpne posisjoner:

* Sjekk om det finnes åpne posisjoner
* Overvåk posisjonsantall før du legger inn nye handler
* Implementer posisjonsgrenser (maks samtidige posisjoner)
* Rask statussjekk uten å laste fulle posisjonsdata
* Effektivt - minimal dataoverføring

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [positions_total - Slik virker det](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Metodesignatur

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Forespørselsmelding:**

```protobuf
message Empty {
  // Ingen parametere trengs
}
```

**Svarsmelding:**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 Inndata

| Parameter     | Type                    | Beskrivelse                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (valgfri)   | Deadline for gRPC-kallet (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (valgfri) | Hendelse for å avbryte operasjonen                    |

**Ingen ekstra parametere** - denne metoden returnerer bare totalt antall.

**Alternativer for deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. Med deadline (anbefalt)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. Med avbrytelseshendelse
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. Uten deadline (bruker standard tidsavbrudd hvis det er satt)
result = await account.positions_total()
```

---

## ⬆️ Utdata - `PositionsTotalData`

| Felt              | Type    | Python-type | Beskrivelse                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | Totalt antall åpne posisjoner akkurat nå         |

**Returverdi:** Metoden returnerer et `PositionsTotalData`-objekt der feltet `total_positions` er tilgjengelig som attributt.

**Hent antallet:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Åpne posisjoner: {count}")
```

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Alle `MT5Account`-metoder har innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Standard tidsavbrudd:** Hvis `deadline` er `None`, venter metoden uten tidsgrense (eller til serverens tidsavbrudd).
* **Lett:** Denne metoden returnerer bare et antall - bruk `opened_orders()` for å hente fulle posisjonsdetaljer.
* **Tilkobling kreves:** Du må kalle `connect_by_host_port()` eller `connect_by_server_name()` før du bruker denne metoden.
* **Sanntidsantall:** Antallet gjenspeiler gjeldende tilstand på tidspunktet for kallet.
* **Trådsikkerhet:** Alle asynkrone metoder er trygge å kalle samtidig fra flere asyncio-oppgaver.
* **UUID-håndtering:** UUID for terminalinstansen genereres automatisk av serveren hvis den ikke er oppgitt. For eksplisitt kontroll (f.eks. i strømmescenarioer), send `id_=uuid4()` til konstruktøren.

---

## 🔗 Brukseksempler

### 1) Hent totalt antall åpne posisjoner

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # Opprett kontoinstans
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Koble til først
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Sett deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Hent totalt antall posisjoner
        data = await account.positions_total(deadline=deadline)

        print(f"Totalt antall åpne posisjoner: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Sjekk om noen posisjoner er åpne

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Sjekk om det finnes åpne posisjoner.

    Returnerer:
        True hvis det finnes åpne posisjoner
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} posisjon(er) åpne")
    else:
        print("[OK] Ingen åpne posisjoner")

    return has_positions

# Bruk:
if await has_open_positions(account):
    print("Kontoen har aktive posisjoner")
else:
    print("Kontoen er flat")
```

### 3) Sjekk av posisjonsgrense

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    Sjekk om gjeldende posisjonsantall er under grensen.

    Argumenter:
        account: MT5Account-instans
        max_positions: Maksimalt tillatte åpne posisjoner

    Returnerer:
        True hvis du kan åpne flere posisjoner
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] Posisjonsgrensen er nådd: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] Kan åpne {remaining} posisjon(er) til")
    return True

# Bruk:
if await check_position_limit(account, max_positions=5):
    # Legg inn ny ordre
    pass
else:
    print("Kan ikke åpne ny posisjon - grensen er nådd")
```

### 4) Overvåk posisjonsantall

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Overvåk posisjonsantall hvert N. sekund.

    Argumenter:
        account: MT5Account-instans
        interval: Oppdateringsintervall i sekunder
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Posisjon åpnet: {count} totalt")
                else:
                    print(f"[-] Posisjon lukket: {count} totalt")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Posisjoner: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Bruk:
# await monitor_positions(account, interval=5.0)  # Oppdater hvert 5. sekund
```

### 5) Validering før handel

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Valider at kontoen kan ta imot nye posisjoner.

    Argumenter:
        account: MT5Account-instans
        max_positions: Maksimalt antall samtidige posisjoner

    Returnerer:
        True hvis handel er tillatt
    """
    # Hent posisjonsantall
    data = await account.positions_total()
    count = data.total_positions

    # Sjekk posisjonsgrense
    if count >= max_positions:
        print(f"[ERROR] Posisjonsgrensen er overskredet: {count}/{max_positions}")
        return False

    print(f"[OK] Gjeldende posisjoner: {count}/{max_positions}")
    return True

# Bruk:
if await validate_can_trade(account, max_positions=10):
    # Legg inn ordre
    pass
else:
    print("Handel blokkert - for mange posisjoner")
```

### 6) Vent til posisjonene er lukket

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Vent til alle posisjoner er lukket.

    Argumenter:
        account: MT5Account-instans
        timeout_seconds: Maksimal ventetid
        check_interval: Hvor ofte det skal sjekkes

    Kaster:
        TimeoutError: Hvis posisjonene ikke lukkes innen tidsavbruddet
    """
    import time
    start_time = time.time()

    print("Venter på at alle posisjoner lukkes...")

    while True:
        # Sjekk tidsavbrudd
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Tidsavbrudd: {data.total_positions} posisjon(er) fortsatt åpne etter {timeout_seconds}s"
            )

        # Hent posisjonsantall
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] Alle posisjoner er lukket")
            return

        print(f"[INFO] Venter... {count} posisjon(er) fortsatt åpne")
        await asyncio.sleep(check_interval)

# Bruk:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) Varselsystem for posisjonsantall

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Varsle når posisjonsantallet når terskler.

    Argumenter:
        account: MT5Account-instans
        warning_threshold: Varsle ved dette antallet
        critical_threshold: Kritisk ved dette antallet
        interval: Sjekkintervall i sekunder
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} posisjoner - ved grensen!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} posisjoner - nærmer seg grensen")
            else:
                print(f"[OK] {count} posisjoner")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Bruk:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) Sammenlign posisjonsantall med mål

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    Sammenlign gjeldende posisjoner med målet.

    Argumenter:
        account: MT5Account-instans
        target_positions: Målantall posisjoner

    Returnerer:
        Ordbok med sammenligningsdata
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Nøyaktig på målet: {current} posisjoner")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} over målet ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} under målet ({current}/{target_positions})")

    return result

# Bruk:
result = await compare_with_target(account, target_positions=5)
print(f"Status: {result['status']}")
```

---

## Vanlige mønstre

### Rask posisjonssjekk

```python
async def is_flat(account: MT5Account) -> bool:
    """Sjekk om kontoen har ingen åpne posisjoner"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### Vakt mot posisjonsgrense

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Sjekk om du kan åpne enda en posisjon"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### Risikosjekk før handel

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """Omfattende risikosjekk før handel"""
    data = await account.positions_total()

    # Ikke mer enn 10 samtidige posisjoner
    if data.total_positions >= 10:
        print("[ERROR] For mange åpne posisjoner")
        return False

    print(f"[OK] Risikosjekk bestått ({data.total_positions} posisjoner)")
    return True
```

---

## 📚 Se også

* [opened_orders](./opened_orders.md) - Hent fulle detaljer for alle åpne ordre og posisjoner
* [opened_orders_tickets](./opened_orders_tickets.md) - Hent bare ticket-ID-er (lettere enn opened_orders)
* [positions_history](./positions_history.md) - Hent historiske lukkede posisjoner
