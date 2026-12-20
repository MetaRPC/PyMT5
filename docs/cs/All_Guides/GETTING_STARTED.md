# Začínáme s PyMT5

> **Rychlé nastavení a přehled** - Začněte automatizovat své obchodování s PyMT5 (Python pro MetaTrader 5) během několika minut.

---

## 🎯 Co je PyMT5?

**PyMT5** je typově bezpečná klientská knihovna pro Python v průmyslové kvalitě určená k interakci s terminály **MetaTrader 5** prostřednictvím vysoce výkonného **gRPC**. Odstraňuje potřebu složitých C++ DLL wrapperů a poskytuje přímé a spolehlivé programové obchodování.

Je uspořádána do **tří vrstev**, které můžete libovolně kombinovat:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — čisté gRPC, protobuf na vstupu i výstupu, plná kontrola.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — typované objekty, prosté argumenty.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — jednořádkové pomocné metody.

Podívejte se na [Project Map](PROJECT_MAP.md), abyste pochopili, jak do sebe vrstvy zapadají.

### 🌟 Klíčové výhody

-  **Vysoká propustnost**: Nativní streamování přes gRPC pro cenové ticky a provádění obchodů v řádu pod jednu milisekundu.
-  **Třívrstvá architektura**: Nízkoúrovňové gRPC (`MT5Account`), typované metody wrapperu (`MT5Service`) a vysokoúrovňové pohodlí (`MT5Sugar`).
-  **Odolné připojení**: Automatické opětovné připojení, exponenciální backoff a transparentní obnova kanálu.
-  **Plné pokrytí**: Kompletní API terminálu MT5 — účet, tržní data, obchodování a streamování v reálném čase — napříč třemi vrstvami.

---

## 📦 Instalace a ke stažení

Dva způsoby, jak PyMT5 používat — vezměte si **náš hotový projekt**, nebo si vezměte **pouze protobuf stuby** a postavte si vlastního klienta.

### 1 · Vezměte si náš projekt (doporučeno)

Celek, který jsme postavili: tři vrstvy (`MT5Sugar` / `MT5Service` / `MT5Account`), typované wrappery a vygenerované stuby — vše propojené dohromady. Třívrstvé SDK se dodává **spolu s repozitářem**, takže si jej naklonujte a nainstalujte nízkoúrovňového klienta z `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # nainstaluje MetaRpcMT5 (MT5Account + protobuf stuby)
python examples/read_account.py     # první spuštění pouze pro čtení
```

Tím získáte `MT5Account` (nízká úroveň) z nainstalovaného balíčku `MetaRpcMT5`, **a navíc** `MT5Service` a `MT5Sugar` (střední/vysoká vrstva v `src/pymt5/`) a spustitelné `examples/`.

> 🎓 **Jste tu nováček? Začněte s celým repozitářem (výše uvedený `git clone`).** Je to nejlepší cesta dovnitř: získáte všechny **tři vrstvy** vedle sebe (`MT5Account` → `MT5Service` → `MT5Sugar`) a hotové **příklady napsané na každé z nich**, které si můžete spustit a přečíst. Naučte se SDK nejprve tímto způsobem — teprve až se budete cítit jistě, měli byste zvážit stavbu vlastního klienta ze surových protos (možnost 2 níže).

> Oba zápisy importu fungují: `from MetaRpcMT5 import MT5Account` a `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Vezměte si pouze protos a postavte si klienta sami (čisté gRPC)

**Pro pokročilé použití — až poznáte SDK.** Přeskočte naše vrstvy a komunikujte s bránou přímo z vygenerovaných stubů. Stuby se dodávají ve složce **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` a pomocné soubory).

**Stáhněte si jen složku `package/`** (ne celý repozitář) — například:

```bash
# A) nejrychlejší — stáhne pouze podsložku (bez historie gitu)
npx degit MetaRPC/PyMT5/package package

# B) čistý git — sparse-checkout pouze package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Poté vedle toho nainstalujte běhové prostředí gRPC + protobuf:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

Surové zdrojové soubory **`.proto`** (pro opětovné vygenerování stubů pro jiný jazyk nebo verzi) najdete na **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **Stuby nejsou samostatné — vezměte si celou složku `package/MetaRpcMT5/`, ne jednotlivé soubory.** Každý `*_pb2.py` křížově importuje své sourozence a podsložku `helpers/`. Tato cesta vám dává **čisté gRPC bez třívrstvého SDK** — viz [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 API klíč a autentizace

Připojení k produkčním endpointům MetaRPC (`mt5.mrpc.pro:443`) vyžaduje API klíč:

1. **Zaregistrujte se**: Vytvořte si účet zdarma na [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **Vygenerujte API klíč**: Na nástěnce svého MetaRPC Portálu na [https://mrpc.pro/my](https://mrpc.pro/my) přejděte do **API Keys**, kde si vygenerujete a zkopírujete svůj osobní API token.
3. **Nakonfigurujte připojení**: Předejte svůj API klíč / token spolu s adresou serveru (`mt5.mrpc.pro:443`) v nastavení připojení — nebo místo napevno zapsané hodnoty nastavte proměnnou prostředí `MRPC_API_KEY`.

> 💡 **`TRIAL` / bez klíče.** Ještě nemáte účet? Pro první seznámení se připojte předáním doslovné hodnoty `TRIAL` jako klíče. Váš vlastní klíč — zdarma po registraci — slouží k běžnému použití.

Budete také potřebovat **demo** účet MT5 (login / heslo / server, např. `MetaQuotes-Demo`) — podívejte se na [MT5 for Beginners](MT5_For_Beginners.md), jak si jej vytvořit (jedním kliknutím za $1, nebo zdarma přes terminál MT5).

### 🆔 Session ID je automatické

Nikdy nevoláte `GetId` ani nedodáváte hlavičku `id`. Při `Connect` / `ConnectEx` server vygeneruje GUID relace terminálu (`terminalInstanceGuid`) a SDK jej — spolu s vaším `APIKey` — automaticky připojí ke každému dalšímu požadavku a streamu.

---

## 🔌 Připojení a čtení účtu

Nízkoúrovňový klient je vše, co potřebujete k připojení a čtení:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Zůstatek: {summary.account_balance}, Vlastní kapitál: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 První obchod (demo)

Zabalte účet do **Sugar** pro jednořádkové obchodování na vašem demo účtu:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # malá demo pozice
print("otevřeno #", ticket)
await sugar.close_position(ticket)
```

Pomocné metody pro obchodování vyvolají výjimku při zamítnutí brokerem — zabalte je do `try/except`. Viz [Return Codes & the error model](RETURN_CODES_REFERENCE.md).

---

## 🪜 Sestup o vrstvu níž

Sugar obaluje Service a Service obaluje Account — sáhněte po nižší vrstvě kdykoli potřebujete něco, co vyšší vrstva nezpřístupňuje:

```python
service = sugar.service          # MT5Service — typované objekty
account = service.get_account()  # MT5Account — surový protobuf

quote = await service.get_symbol_tick("EURUSD")   # typovaný tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # surová protobuf *Data
```

---

## 🗺️ Mapa dokumentace

Abyste z PyMT5 vytěžili co nejvíce, postupujte podle tohoto doporučeného pořadí čtení:

1.  **[Your First Project](Your_First_Project.md)** - Postavte a spusťte funkční projekt za 10 minut.
2.  **[Project Map](PROJECT_MAP.md)** - Pochopte 3 architektonické vrstvy a tok interakce.
3.  **[Glossary](GLOSSARY.md)** - Základní terminologie MetaTrader 5 a algoritmického obchodování.
4.  **[MT5 for Beginners](MT5_For_Beginners.md)** - Průvodce nastavením terminálu a demo účtu krok za krokem.
5.  **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** - Odebírejte ticky, obchody, DOM a aktualizace pozic.
6.  **[Return Codes](RETURN_CODES_REFERENCE.md)** - Kompletní reference návratových kódů brokera a brány.
7.  **[SDK Ecosystem](SDK_Ecosystem.md)** - Jak se PyMT5 páruje s **Trade Copierem** ([PyCopier](https://github.com/MetaRPC/PyCopier)) pro zrcadlení obchodů mezi účty.
