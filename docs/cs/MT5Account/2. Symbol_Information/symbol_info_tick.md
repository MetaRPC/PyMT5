# Získání aktuálního ticku symbolu

> **Požadavek:** získání aktuálních dat ticku pro symbol (bid, ask, last, objem, čas).

**Informace o API:**

* **API nízké úrovně:** `MT5Account.symbol_info_tick(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **Služba gRPC:** `mt5_term_api.MarketInfo`
* **Definice proto:** `SymbolInfoTick` (definováno v `mt5-term-api-market-info.proto`)

### RPC

* **Služba:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Klient nízké úrovně (vygenerovaný):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 Jen to nejdůležitější

* **Co to je.** Získání nejnovějšího snímku ticku pro symbol s cenami bid/ask, objemem a časovými značkami.
* **Proč to potřebujete.** Získáte cenová data v reálném čase pro kotace, výpočet spreadu a kontrolu aktuálnosti před obchodováním.
* **Kdy použít.** Použijte pro jednotlivé dotazy na tick. Pro průběžné aktualizace použijte streamovací metodu `on_symbol_tick()`.

---

## 🎯 Účel

Použijte ji pro získání aktuálních tržních dat:

* Zobrazení živých cen bid/ask v UI
* Výpočet aktuálního spreadu
* Kontrola aktuálnosti kotace (stáří ticku)
* Získání ceny posledního obchodu a objemů
* Validace tržních dat před zadáním pokynu
* Monitorování časových značek ticku kvůli latenci

---

## 📚 Tutoriál

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**-> [symbol_info_tick - Jak to funguje](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Signatura metody

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Zpráva požadavku:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Zpráva odpovědi:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 Vstup

| Parametr    | Typ                     | Popis                |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (povinné)         | Název symbolu        |
| `deadline`    | `datetime` (volitelné)             | Deadline pro volání gRPC (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (volitelné) | Událost pro zrušení operace |

---

## ⬆️ Výstup

| Pole          | Typ      | Typ v Pythonu | Popis                                      |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Čas ticku, Unix timestamp v časovém pásmu serveru brokera (sekundy)           |
| `time_utc`    | `int64`  | `int`       | `time` vyjádřený v UTC (stejný okamžik)    |
| `bid`         | `double` | `float`     | Aktuální nejlepší cena bid                        |
| `ask`         | `double` | `float`     | Aktuální nejlepší cena ask                        |
| `last`        | `double` | `float`     | Cena posledního obchodu (pokud je k dispozici)   |
| `volume`      | `uint64` | `int`       | Objem ticku (počet ticků)                        |
| `time_msc`    | `int64`  | `int`       | Čas ticku v časovém pásmu serveru brokera (milisekundy)      |
| `time_msc_utc`| `int64`  | `int`       | `time_msc` vyjádřený v UTC (stejný okamžik)|
| `flags`       | `uint32` | `int`       | Bitová maska flagů ticku (MT5 tick flags)        |
| `volume_real` | `double` | `float`     | Reálný objem (pokud ho broker poskytuje)         |

**Návratová hodnota:** Metoda vrací objekt `MrpcMqlTick` se všemi poli dat ticku.

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Vestavěná ochrana proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Výchozí timeout:** Pokud je `deadline` `None`, metoda bude čekat neomezeně dlouho (nebo do vypršení časového limitu serveru).
* **Synchronizace symbolu:** Symbol musí být vybraný a synchronizovaný, aby data byla platná. Pokud jsou bid/ask nulové, zavolejte nejprve `symbol_select()` a `symbol_is_synchronized()`.
* **Časová pole:** `time` (sekundy) a `time_msc` (milisekundy) jsou Unix timestampy v časovém pásmu serveru brokera. Pro stejné okamžiky v UTC použijte `time_utc` / `time_msc_utc`.
* **Výpočet spreadu:** Spread = `ask - bid`. Střední cena = `(ask + bid) / 2`.
* **Objemová pole:** `volume` je počet ticků (uint64), `volume_real` je skutečně zobchodovaný objem (double).
* **Pole flags:** Bitová maska indikující vlastnosti ticku (změna bid, změna ask, změna last, změna objemu).
* **Kontrola aktuálnosti:** Porovnejte `time` s aktuální časovou značkou, abyste odhalili zastaralá data.
* **Nulové hodnoty:** Pokud jsou data ticku nulová, symbol možná není synchronizovaný nebo vybraný.

---

## 🔗 Příklady použití

### 1) Získání aktuálních bid/ask a spreadu

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Získání aktuálního ticku
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Symbol: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  Střední cena: {(tick.bid + tick.ask) / 2}")
```

### 2) Kontrola aktuálnosti ticku

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Získání ticku a kontrola jeho stáří
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Stáří ticku: {age_seconds} sekund")

    if age_seconds > 5:
        print("Varování: Data ticku mohou být zastaralá!")
    else:
        print("Data ticku jsou aktuální")
else:
    print("Čas ticku není k dispozici")
```

### 3) Zajištění synchronizace symbolu před získáním ticku

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Kontrola, zda je symbol synchronizovaný
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Symbol {symbol} není synchronizovaný, vybírám...")

    # Výběr symbolu
    await account.symbol_select(symbol, True)

    # Čekání na synchronizaci
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Synchronizováno: {sync_status.is_synchronized}")

# Nyní získání ticku
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) Zobrazení informací o objemu

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Získání ticku s daty o objemu
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Informace o objemu:")
print(f"  Objem ticku (počet): {tick.volume}")
print(f"  Reálný objem: {tick.volume_real}")
print(f"  Cena posledního obchodu: {tick.last}")
```

### 5) Převod časových značek do čitelného formátu

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Získání ticku
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Převod časových značek
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Čas ticku: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Čas ticku (ms): {time_msc_dt.isoformat()}")
    print(f"Přesnost na milisekundy: {tick.time_msc_utc % 1000}ms")
```

### 6) Získání ticku s timeoutem

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Vytvoření události pro zrušení
cancel_event = asyncio.Event()

# Nastavení deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick získán: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Timeout nebo chyba: {e}")
```

### 7) Validace dat ticku před obchodováním

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Ověření, že data ticku jsou aktuální a platná pro obchodování"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Kontrola, že bid/ask jsou nenulové
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Neplatné ceny: bid={tick.bid}, ask={tick.ask}")
            return False

        # Kontrola, že spread je rozumný (není nulový ani příliš široký)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Neplatný spread: {spread}")
            return False

        # Kontrola aktuálnosti ticku (ne starší než 10 sekund)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick je příliš starý: {age} sekund")
                return False

        print(f"Validace ticku prošla")
        return True

    except Exception as e:
        print(f"Chyba validace: {e}")
        return False

# Použití
if await validate_tick(account, "EURUSD"):
    print("Připraveno k zadání pokynu")
else:
    print("Validace ticku selhala, nelze obchodovat")
```

---

## 📚 Související

* [symbol_is_synchronized](./symbol_is_synchronized.md) - Kontrola stavu synchronizace symbolu
* [symbol_select](./symbol_select.md) - Výběr/zrušení výběru symbolu v Market Watch
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - Odběr aktualizací ticků v reálném čase
* [symbol_info_double](./symbol_info_double.md) - Získání vlastností symbolu typu double
