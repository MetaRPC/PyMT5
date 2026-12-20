# Pagsisimula sa PyMT5

> **Mabilisang setup at pangkalahatang-ideya** — simulang i-automate ang trading mo gamit ang PyMT5 (Python para sa MetaTrader 5) sa loob ng ilang minuto.

---

## 🎯 Ano ang PyMT5?

**PyMT5** ay isang industrial-grade, type-safe na Python client library para makipag-ugnayan sa mga terminal ng **MetaTrader 5** sa pamamagitan ng high-performance **gRPC**. Inaalis nito ang komplikadong C++ DLL wrappers at nagbibigay ng direktang, maaasahang programmatic trading.

May **tatlong layer** na puwedeng pagsamahin nang malaya:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — raw gRPC, protobuf in/out, buong kontrol.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — typed objects, plain arguments.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — one-line helpers.

Tingnan ang [Project Map](PROJECT_MAP.md) kung paano sila magkakasya.

### 🌟 Pangunahing Bentahe

-  **Mataas na Throughput**: Native gRPC streaming para sa sub-millisecond price ticks at trade execution.
-  **Arkitekturang Tatlong Layer**: Low-level gRPC (`MT5Account`), typed wrapper methods (`MT5Service`), at high-level convenience (`MT5Sugar`).
-  **Matatag na Koneksyon**: Auto-reconnect, exponential backoff, at transparent channel healing.
-  **Buong Coverage**: Kumpletong MT5 terminal API — account, market data, trading, at real-time streaming — sa tatlong layer.

---

## 📦 Install at downloads

Dalawang paraan para gumamit ng PyMT5 — kunin ang **handa naming proyekto**, o kunin **lang ang protobuf stubs** at gumawa ng sarili mong client.

### 1 · Kunin ang aming proyekto (inirerekomenda)

Ang buong ginawa namin: ang tatlong layer (`MT5Sugar` / `MT5Service` / `MT5Account`), ang typed wrappers, at ang generated stubs — lahat naka-wire na. Kasama ang three-layer SDK **sa repository**, kaya i-clone ito at i-install ang low-level client mula sa `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # nag-i-install ng MetaRpcMT5 (MT5Account + protobuf stubs)
python examples/read_account.py     # unang run na read-only
```

Makukuha mo ang `MT5Account` (low-level) mula sa naka-install na `MetaRpcMT5` package, **kasama** ang `MT5Service` at `MT5Sugar` (mid/high layers sa `src/pymt5/`) at ang runnable `examples/`.

> 🎓 **Bago ka rito? Magsimula sa buong repo (`git clone` sa itaas).** Ito ang pinakamagandang pasok: makukuha mo ang **tatlong layer** magkakatabi (`MT5Account` → `MT5Service` → `MT5Sugar`) at handang **examples na nakasulat sa bawat isa** na puwede mong i-run at basahin. Matutunan muna ang SDK sa ganitong paraan — kapag komportable ka na, saka mo isipin ang paggawa ng sarili mong client mula sa raw protos (opsyon 2 sa ibaba).

> Parehong import spelling ang gumagana: `from MetaRpcMT5 import MT5Account` at `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Kunin lang ang protos at gawin mo mismo (raw gRPC)

**Para sa advanced na gamit — pagkatapos mong kilalanin ang SDK.** Lampasan ang aming layers at kausapin nang direkta ang gateway mula sa generated stubs. Nasa folder na **`package/MetaRpcMT5/`** ang stubs (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py`, at ang helpers).

**I-download lang ang folder na `package/`** (hindi ang buong repo) — halimbawa:

```bash
# A) pinakamabilis — kunin lang ang subfolder (walang git history)
npx degit MetaRPC/PyMT5/package package

# B) pure git — sparse-checkout lang ang package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Pagkatapos, i-install ang gRPC + protobuf runtime sa tabi nito:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

Ang raw **`.proto`** sources (para i-regenerate ang stubs sa ibang language o version) ay nasa **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **Hindi standalone ang stubs — kunin ang buong folder na `package/MetaRpcMT5/`, hindi ang mga iisang file.** Bawat `*_pb2.py` ay nagki-cross-import sa mga kapatid nito at sa subfolder na `helpers/`. Ang landas na ito ay **raw gRPC nang walang 3-layer SDK** — tingnan ang [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 API Key at Authentication

Kailangan ng API key para kumonekta sa MetaRPC production endpoints (`mt5.mrpc.pro:443`):

1. **Mag-sign Up**: Gumawa ng libreng account sa [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **Gumawa ng API Key**: Sa MetaRPC Portal dashboard mo sa [https://mrpc.pro/my](https://mrpc.pro/my), pumunta sa **API Keys** para gumawa at kopyahin ang personal API token mo.
3. **I-configure ang Connection**: Ipasa ang API key / token kasama ang server address (`mt5.mrpc.pro:443`) sa connection settings — o itakda ang environment variable na `MRPC_API_KEY` sa halip na i-hard-code.

> 💡 **`TRIAL` / walang key.** Wala pang account? Ipasa ang literal na `TRIAL` bilang key para makakonekta sa unang tingin. Ang sarili mong key — libre mula sa sign-up — ang para sa normal na gamit.

Kailangan mo rin ng MT5 **demo** account (login / password / server, hal. `MetaQuotes-Demo`) — tingnan ang [MT5 for Beginners](MT5_For_Beginners.md) para gumawa ng isa (isang click sa $1, o libre sa pamamagitan ng MT5 terminal).

### 🆔 Awtomatiko ang Session ID

Hindi mo kailangang tawagin ang `GetId` o magbigay ng `id` header. Sa `Connect` / `ConnectEx`, gumagawa ang server ng terminal session GUID (`terminalInstanceGuid`) at ikinakabit ito ng SDK — kasama ang `APIKey` mo — sa bawat susunod na request at stream nang awtomatiko.

---

## 🔌 Kumonekta at basahin ang account

Sapat na ang low-level client para kumonekta at magbasa:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Balance: {summary.account_balance}, Equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 Unang trade (demo)

Ibalot ang account sa **Sugar** para sa one-line trading sa demo account mo:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # maliit na demo position
print("binuksan #", ticket)
await sugar.close_position(ticket)
```

Nagre-raise ang trading helpers kapag may broker rejection — balutin sila sa `try/except`. Tingnan ang [Return Codes at ang error model](RETURN_CODES_REFERENCE.md).

---

## 🪜 Bumaba ng isang layer

Binabalot ng Sugar ang Service, at ng Service ang Account — pumunta sa mas mababang layer kapag kailangan mo ang hindi inilalabas ng mas mataas:

```python
service = sugar.service          # MT5Service — typed objects
account = service.get_account()  # MT5Account — raw protobuf

quote = await service.get_symbol_tick("EURUSD")   # typed tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # raw protobuf *Data
```

---

## 🗺️ Road Map ng Dokumentasyon

Para masulit ang PyMT5, sundin ang iminungkahing pagkakasunod-sunod ng pagbasa:

1.  **[Your First Project](Your_First_Project.md)** — Gumawa at i-run ang gumaganang proyekto sa loob ng 10 minuto.
2.  **[Project Map](PROJECT_MAP.md)** — Unawain ang 3 architectural layers at ang flow ng interaction.
3.  **[Glossary](GLOSSARY.md)** — Mahahalagang terminolohiya ng MetaTrader 5 at algorithmic trading.
4.  **[MT5 for Beginners](MT5_For_Beginners.md)** — Step-by-step na setup ng terminal at gabay sa demo account.
5.  **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** — Mag-subscribe sa ticks, trades, DOM, at position updates.
6.  **[Return Codes](RETURN_CODES_REFERENCE.md)** — Kumpletong reference ng broker at gateway return codes.
7.  **[SDK Ecosystem](SDK_Ecosystem.md)** — Paano magkasama ang PyMT5 at ang **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) para i-mirror ang trades sa iba't ibang account.
