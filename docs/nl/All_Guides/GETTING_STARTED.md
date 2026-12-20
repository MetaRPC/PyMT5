# Aan de slag met PyMT5

> **Snelle installatie en overzicht** - Begin binnen enkele minuten met het automatiseren van je trading met PyMT5 (Python voor MetaTrader 5).

---

## 🎯 Wat is PyMT5?

**PyMT5** is een type-veilige Python-clientbibliotheek van industriële kwaliteit om te communiceren met **MetaTrader 5**-terminals via hoogwaardige **gRPC**. Het maakt complexe C++ DLL-wrappers overbodig en biedt direct, betrouwbaar programmatisch traden.

Het is georganiseerd in **drie lagen** die je vrij kunt combineren:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — pure gRPC, protobuf in/uit, volledige controle.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — getypeerde objecten, eenvoudige argumenten.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — helpers van één regel.

Zie de [Projectkaart](PROJECT_MAP.md) om te zien hoe ze in elkaar passen.

### 🌟 Belangrijkste voordelen

-  **Hoge doorvoer**: native gRPC-streaming voor price ticks onder de milliseconde en orderuitvoering.
-  **Drielaagse architectuur**: gRPC op laag niveau (`MT5Account`), getypeerde wrapper-methoden (`MT5Service`) en gemak op hoog niveau (`MT5Sugar`).
-  **Veerkrachtige verbinding**: automatisch opnieuw verbinden, exponentiële backoff en transparant herstel van het kanaal.
-  **Volledige dekking**: de complete MT5-terminal-API — account, marktdata, trading en realtime streaming — verdeeld over drie lagen.

---

## 📦 Installatie en downloads

Twee manieren om PyMT5 te gebruiken — neem **ons kant-en-klare project**, of neem **alleen de protobuf-stubs** en bouw je eigen client.

### 1 · Neem ons project (aanbevolen)

Het volledige geheel dat we hebben gebouwd: de drie lagen (`MT5Sugar` / `MT5Service` / `MT5Account`), de getypeerde wrappers en de gegenereerde stubs — allemaal aan elkaar gekoppeld. De drielaagse SDK wordt **met de repository** meegeleverd, dus kloon die en installeer de low-level client vanuit `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # installeert MetaRpcMT5 (MT5Account + protobuf-stubs)
python examples/read_account.py     # eerste run, alleen-lezen
```

Dit geeft je `MT5Account` (laag niveau) uit het geïnstalleerde `MetaRpcMT5`-pakket, **plus** `MT5Service` en `MT5Sugar` (de midden-/hoge lagen in `src/pymt5/`) en de uitvoerbare `examples/`.

> 🎓 **Nieuw hier? Begin met de volledige repo (het `git clone` hierboven).** Dat is de beste ingang: je krijgt alle **drie lagen** naast elkaar (`MT5Account` → `MT5Service` → `MT5Sugar`) en kant-en-klare **voorbeelden die op elk ervan zijn geschreven** die je kunt uitvoeren en lezen. Leer de SDK eerst op deze manier — pas wanneer je je op je gemak voelt, zou je moeten overwegen je eigen client te bouwen vanuit de ruwe protos (optie 2 hieronder).

> Beide importschrijfwijzen werken: `from MetaRpcMT5 import MT5Account` en `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Neem alleen de protos en bouw het zelf (pure gRPC)

**Voor gevorderd gebruik — nadat je de SDK kent.** Sla onze lagen over en praat rechtstreeks met de gateway vanuit de gegenereerde stubs. De stubs worden meegeleverd in de map **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` en de helpers).

**Download alleen de map `package/`** (niet de hele repo) — bijvoorbeeld:

```bash
# A) snelste — pak alleen de submap (geen git-geschiedenis)
npx degit MetaRPC/PyMT5/package package

# B) puur git — sparse-checkout van alleen package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Installeer daarna de gRPC- + protobuf-runtime ernaast:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

De ruwe **`.proto`**-bronnen (om stubs opnieuw te genereren voor een andere taal of versie) staan op de **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **De stubs zijn niet zelfstandig — neem de hele map `package/MetaRpcMT5/`, geen losse bestanden.** Elke `*_pb2.py` importeert zijn buren onderling en de submap `helpers/`. Deze route geeft je **pure gRPC zonder de drielaagse SDK** — zie de [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 API-sleutel en authenticatie

Verbinden met de productie-endpoints van MetaRPC (`mt5.mrpc.pro:443`) vereist een API-sleutel:

1. **Meld je aan**: maak gratis een account aan op [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **Genereer een API-sleutel**: ga in je MetaRPC Portal-dashboard op [https://mrpc.pro/my](https://mrpc.pro/my) naar **API Keys** om je persoonlijke API-token te genereren en te kopiëren.
3. **Configureer de verbinding**: geef je API-sleutel / -token samen met het serveradres (`mt5.mrpc.pro:443`) door in je verbindingsinstellingen — of stel de omgevingsvariabele `MRPC_API_KEY` in in plaats van de sleutel hard in de code te zetten.

> 💡 **`TRIAL` / zonder sleutel.** Nog geen account? Geef de letterlijke waarde `TRIAL` door als sleutel om te verbinden voor een eerste indruk. Je eigen sleutel — gratis bij aanmelding — is voor normaal gebruik.

Je hebt ook een MT5-**demo**-account nodig (login / wachtwoord / server, bijv. `MetaQuotes-Demo`) — zie [MT5 voor beginners](MT5_For_Beginners.md) om er een aan te maken (één klik voor $1, of gratis via de MT5-terminal).

### 🆔 Sessie-ID gaat automatisch

Je roept nooit `GetId` aan en levert nooit een `id`-header aan. Bij `Connect` / `ConnectEx` genereert de server een terminal-sessie-GUID (`terminalInstanceGuid`) en de SDK koppelt die — naast je `APIKey` — automatisch aan elk later verzoek en elke stream.

---

## 🔌 Verbinden en de account lezen

De low-level client is alles wat je nodig hebt om te verbinden en te lezen:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Saldo: {summary.account_balance}, Equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 Een eerste trade (demo)

Wikkel de account in **Sugar** voor traden van één regel op je demo-account:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # kleine demo-positie
print("geopend #", ticket)
await sugar.close_position(ticket)
```

Trading-helpers werpen een error bij een afwijzing door de broker — wikkel ze in `try/except`. Zie [Return codes en het foutmodel](RETURN_CODES_REFERENCE.md).

---

## 🪜 Een laag afdalen

Sugar wikkelt Service, en Service wikkelt Account — grijp naar een lagere laag wanneer je iets nodig hebt dat de hogere niet blootstelt:

```python
service = sugar.service          # MT5Service — getypeerde objecten
account = service.get_account()  # MT5Account — pure protobuf

quote = await service.get_symbol_tick("EURUSD")   # getypeerde tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # pure protobuf *Data
```

---

## 🗺️ Documentatie-stappenplan

Om het meeste uit PyMT5 te halen, volg je deze voorgestelde leesvolgorde:

1.  **[Je eerste project](Your_First_Project.md)** - Bouw en draai een werkend project in 10 minuten.
2.  **[Projectkaart](PROJECT_MAP.md)** - Begrijp de 3 architecturale lagen en de interactiestroom.
3.  **[Woordenlijst](GLOSSARY.md)** - Essentiële terminologie van MetaTrader 5 en algoritmisch traden.
4.  **[MT5 voor beginners](MT5_For_Beginners.md)** - Stapsgewijze gids voor terminal-installatie en demo-account.
5.  **[gRPC-streaming](GRPC_STREAM_MANAGEMENT.md)** - Abonneer je op ticks, trades, DOM en positie-updates.
6.  **[Return codes](RETURN_CODES_REFERENCE.md)** - Volledige referentie van return codes van broker en gateway.
7.  **[SDK-ecosysteem](SDK_Ecosystem.md)** - Hoe PyMT5 samengaat met de **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) om trades te spiegelen over accounts heen.
