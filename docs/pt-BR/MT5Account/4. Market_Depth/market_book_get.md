# Obter os dados do Market Depth

> **Solicitação:** Recupere os dados atuais do Depth of Market (livro de ordens) de um símbolo assinado.

**Informações da API:**

* **Python API:** `MT5Account.market_book_get(...)` (definido em `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Definição no proto:** `MarketBookGet` (definido em `mt5-term-api-market-info.proto`)
* **Enums neste método:** 1 enum com 4 constantes (1 de saída)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Método:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Cliente de baixo nível (gerado):** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        Gets the current Depth of Market (DOM) data for a symbol.

        Returns:
            MarketBookGetData: A list of book entries for the symbol's DOM.
        """
```

**Mensagem de solicitação:**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Entrada

| Parâmetro            | Tipo                           | Descrição                                     |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Nome do símbolo (ex.: "EURUSD")               |
| `deadline`           | `Optional[datetime]`           | Deadline para a operação (opcional)           |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento para cancelar a solicitação (opcional) |

---

## ⬆️ Saída

Retorna um objeto `MarketBookGetData`.

**Campos de `MarketBookGetData`:**

| Campo                  | Tipo                     | Descrição                            |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | Lista de entradas do livro de ordens |

**Campos de `MrpcMqlBookInfo`:**

| Campo                  | Tipo      | Descrição                            |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | Tipo de ordem (enum)                |
| `price`                | `double`  | Nível de preço                       |
| `volume`               | `int64`   | Volume em lotes (legado)             |
| `volume_real`          | `double`  | Volume real em lotes                 |

---

## 🧱 Enums relacionados (do proto)

### `BookType`

Usado em `MrpcMqlBookInfo` para indicar o tipo de entrada do livro de ordens.

| Nome da constante       | Valor | Descrição                            |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | Ordem de venda                       |
| `BOOK_TYPE_BUY`         | 1     | Ordem de compra                      |
| `BOOK_TYPE_SELL_MARKET` | 2     | Ordem de venda a preço de mercado    |
| `BOOK_TYPE_BUY_MARKET`  | 3     | Ordem de compra a preço de mercado   |

**Uso:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Acessa os valores do enum
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 Só o essencial

* **O que é.** Recupera os dados de mercado Level 2 atuais (livro de ordens) de um símbolo.
* **Por que você precisa.** Analisar o market depth, a liquidez de bid/ask e o fluxo de ordens.
* **Assinatura obrigatória.** É necessário chamar `market_book_add` primeiro.

---

## 🎯 Finalidade

Use para:

* Obter o snapshot atual do DOM
* Analisar os níveis de liquidez de bid/ask
* Monitorar a profundidade do livro de ordens
* Identificar zonas de suporte/resistência
* Calcular o volume em cada nível de preço
* Detectar ordens grandes (detecção de iceberg)
* Análise da microestrutura de mercado

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**[MarketBookGet - How it works](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 Notas & Dicas

* **Reconexão automática:** Todos os métodos de `MT5Account` têm proteção embutida contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Assinatura obrigatória:** É necessário chamar `market_book_add` antes deste método.
* **Dados vazios:** Retorna uma lista vazia se não houver dados de DOM disponíveis.
* **Suporte do broker:** Nem todos os brokers fornecem dados de DOM.
* **Snapshot em tempo real:** Retorna o estado atual no momento da solicitação.
* **Campos de volume:** Use `volume_real` (double) em vez de `volume` (int64).
* **Níveis de preço:** Ordenados por preço (melhor bid/ask primeiro).

---

## 🔗 Exemplos de uso

### 1) Obter os dados atuais do DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Primeiro, assine o DOM
        await account.market_book_add("EURUSD")

        # Obtém os dados do DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] Market Depth de EURUSD:")
        print(f"Total de níveis: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Tipo':<10} {'Preço':<15} {'Volume':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Mostra os 10 primeiros níveis
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Analisar o spread de bid/ask

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def analyze_spread():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # Assina e obtém o DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[AVISO] Nenhum dado de DOM disponível para {symbol}")
            return

        # Separa as ordens de compra e de venda
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[ANÁLISE DE SPREAD] {symbol}")
            print(f"  Best Bid: {best_bid.price:.5f} (Volume: {best_bid.volume_real:.2f})")
            print(f"  Best Ask: {best_ask.price:.5f} (Volume: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) Calcular a liquidez total

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Calcula o volume total por lado
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDEZ] {symbol}")
        print(f"  Total de níveis do DOM: {len(dom_data.mql_book_infos)}")
        print(f"  Volume do lado BUY: {buy_volume:.2f} lotes")
        print(f"  Volume do lado SELL: {sell_volume:.2f} lotes")
        print(f"  Volume total: {total_volume:.2f} lotes")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SINAL] Forte liquidez do lado BUY")
            elif sell_percent > 60:
                print("  [SINAL] Forte liquidez do lado SELL")
            else:
                print("  [SINAL] Liquidez equilibrada")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) Encontrar níveis de suporte/resistência

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def find_key_levels():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Encontra os 5 níveis de maior volume
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[NÍVEIS-CHAVE] {symbol} - Níveis de maior volume:\n")
        print(f"{'Pos.':<6} {'Tipo':<10} {'Preço':<15} {'Volume':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[OBSERVAÇÃO] Grandes aglomerados de volume podem atuar como suporte/resistência")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) Monitorar o desequilíbrio do DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """Monitor DOM imbalance for specified duration"""
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        print(f"[MONITORANDO] Desequilíbrio do DOM de {symbol} por {duration} segundos\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Calcula o desequilíbrio
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Limpa a tela
                print("\033[2J\033[H")

                print(f"=== Desequilíbrio do DOM de {symbol} ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lotes")
                print(f"SELL: {sell_volume:>8.2f} lotes")
                print(f"\nDesequilíbrio: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SINAL] Forte pressão de BUY")
                elif imbalance < -20:
                    print("\n[SINAL] Forte pressão de SELL")
                else:
                    print("\n[SINAL] Mercado equilibrado")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[PARADO] Monitoramento encerrado")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Análise de Volume at Price (VAP)

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Agrupa o volume por faixas de preço (ex.: intervalos de 5 pips)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Arredonda o preço para a faixa mais próxima
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Ordena por preço
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUME AT PRICE] {symbol} (faixas de {pip_range} pips)\n")
        print(f"{'Faixa de preço':<20} {'Volume':<15} {'Barra':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Mostra as 15 primeiras faixas
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lotes  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 Veja também

* [MarketBookAdd](./market_book_add.md) - Assinar as atualizações do DOM
* [MarketBookRelease](./market_book_release.md) - Cancelar a assinatura do DOM
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Obter os preços do tick atual
