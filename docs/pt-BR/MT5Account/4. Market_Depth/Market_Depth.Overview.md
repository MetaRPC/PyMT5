# MT5Account - Market Depth - Visão geral

> Assine, recupere e gerencie dados do Depth of Market (DOM): monitore o livro de ordens, analise a liquidez, acompanhe os níveis de bid/ask.

## 📁 O que vive aqui

### Operações de DOM

* **[market_book_add](./market_book_add.md)** - assine as atualizações do DOM de um símbolo.
* **[market_book_get](./market_book_get.md)** - recupere os dados atuais do DOM.
* **[market_book_release](./market_book_release.md)** - cancele a assinatura das atualizações do DOM.

---

## 📚 Tutoriais passo a passo

**Observação:** Todas as operações de DOM são métodos async. Consulte as páginas de cada método para exemplos detalhados.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - Exemplos de assinatura
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - Padrões de análise do DOM
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - Exemplos de limpeza de resource

---

## 🧭 Em português claro

* **market_book_add** -> **assine** os dados de mercado Level 2 (livro de ordens).
* **market_book_get** -> **recupere** o snapshot atual do DOM com os níveis de bid/ask.
* **market_book_release** -> **cancele a assinatura** e libere os resources ao terminar.

> Regra prática: **assine uma vez** com `market_book_add`, **consulte repetidamente** com `market_book_get`, **limpe** com `market_book_release`.

---

## Escolha rápida

| Se você precisa...                               | Use                   | Retorna                    | Entradas principais                 |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| Assinar atualizações do DOM                      | `market_book_add`     | MarketBookAddData          | symbol                              |
| Obter o snapshot atual do livro de ordens        | `market_book_get`     | MarketBookGetData          | symbol                              |
| Cancelar a assinatura do DOM                     | `market_book_release` | MarketBookReleaseData      | symbol                              |
| Analisar a liquidez de bid/ask                   | `market_book_get`     | MarketBookGetData          | symbol                              |
| Monitorar o fluxo de ordens                      | `market_book_get`     | MarketBookGetData          | symbol (em loop)                    |
| Encontrar níveis de suporte/resistência          | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ Referências cruzadas & pegadinhas

* **Suporte do broker:** Nem todos os brokers fornecem dados de DOM - verifique com o seu broker.
* **Assinatura obrigatória:** É necessário chamar `market_book_add` antes de `market_book_get`.
* **O símbolo precisa estar selecionado:** Garanta que o símbolo esteja no Market Watch antes de assinar.
* **Sempre libere:** Chame `market_book_release` ao terminar para liberar os resources.
* **Dados vazios:** Retorna uma lista vazia se não houver dados de DOM disponíveis ou se não houver assinatura.
* **Métodos async:** Todas as operações de DOM são async - use `await`.
* **Reconexão automática:** Todos os métodos têm reconexão embutida via `execute_with_reconnect`.
* **Por símbolo:** Assine/cancele a assinatura de cada símbolo separadamente.
* **Enum de tipo:** Em `MrpcMqlBookInfo`, os tipos 0 e 2 = ordens SELL, os tipos 1 e 3 = ordens BUY.
* **Campos de volume:** Use `volume_real` (double) em vez de `volume` (int64).
* **Dados em tempo real:** O DOM é atualizado em tempo real; chame `market_book_get` repetidamente para monitorar.

---

## 🟢 Trechos mínimos

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Assina o DOM
async def subscribe_dom():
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
        # Assina o DOM de EURUSD
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCESSO] Assinatura do DOM de EURUSD feita")
        else:
            print(f"[FALHA] Não foi possível assinar")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# Obtém os dados do DOM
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
        # Assina primeiro
        await account.market_book_add("EURUSD")

        # Obtém o snapshot do DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD tem {len(dom_data.mql_book_infos)} níveis")

        for entry in dom_data.mql_book_infos[:5]:  # Mostra os 5 primeiros
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Vol: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# Cancela a assinatura do DOM
async def unsubscribe_dom():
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
        # Assina
        await account.market_book_add("EURUSD")

        # Faz a análise...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANÁLISE] {len(dom_data.mql_book_infos)} níveis")

        # Cancela a assinatura ao terminar
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCESSO] DOM liberado")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# Fluxo completo de DOM
async def dom_workflow():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # 1. Assina o DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERRO] Não foi possível assinar {symbol}")
            return

        print(f"[1] Assinatura do DOM de {symbol} feita")

        # 2. Monitora o DOM por 10 segundos
        print(f"[2] Monitorando o DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # Calcula a liquidez
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Níveis: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Cancela a assinatura
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM liberado com sucesso")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Analisa o spread de bid/ask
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

        # Separa as ordens de compra e de venda
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Best Bid: {best_bid.price:.5f}")
            print(f"  Best Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # Limpeza
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# Monitora múltiplos símbolos
async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # Assina todos os símbolos
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[ASSINADO] {symbol}")

        # Monitora todos os símbolos
        print("\n[MONITORANDO] DOM de todos os símbolos:")

        for _ in range(5):  # Monitora por 5 iterações
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Níveis: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # Cancela a assinatura de todos os símbolos
        print("\n[LIBERANDO] Todas as assinaturas...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# Context manager para limpeza automática
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager para limpeza automática da assinatura do DOM"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)

async def main():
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
        # O DOM é liberado automaticamente na saída
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} níveis")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# Encontra os níveis-chave de liquidez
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
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[NÍVEIS-CHAVE] {symbol} - 5 níveis de maior volume:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lotes")

        # Limpeza
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 Veja também

* **Símbolos:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - adicione o símbolo ao Market Watch antes de assinar
* **Preços:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - obtenha os preços do tick atual
* **Streaming:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - stream de ticks em tempo real
