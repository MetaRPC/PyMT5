# Assinar o Market Depth (DOM)

> **Solicitação:** Assine as atualizações do Depth of Market (livro de ordens) de um símbolo.

**Informações da API:**

* **Python API:** `MT5Account.market_book_add(...)` (definido em `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Definição no proto:** `MarketBookAdd` (definido em `mt5-term-api-market-info.proto`)
* **Enums neste método:** 0 enums (resultado booleano simples)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Método:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Cliente de baixo nível (gerado):** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        Opens the Depth of Market (DOM) for a symbol and subscribes to updates.

        Returns:
            MarketBookAddData: Subscription result.
        """
```

**Mensagem de solicitação:**

```protobuf
MarketBookAddRequest {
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

Retorna um objeto `MarketBookAddData`.

**Campos de `MarketBookAddData`:**

| Campo                  | Tipo   | Descrição                            |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | True se a assinatura foi bem-sucedida |

---

## 💬 Só o essencial

* **O que é.** Assina os dados de mercado Level 2 (livro de ordens) de um símbolo.
* **Por que você precisa.** É obrigatório antes de poder chamar `market_book_get` para recuperar os dados do DOM.
* **Assinatura única.** Chame uma vez por símbolo e depois use `market_book_get` para buscar os dados.

---

## 🎯 Finalidade

Use para:

* Assinar as atualizações do market depth (DOM)
* Habilitar o acesso aos dados Level 2 de um símbolo
* Preparar-se para a análise do livro de ordens
* Monitorar os níveis de liquidez de bid/ask
* Analisar a microestrutura de mercado

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**[market_book_add - How it works](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 Notas & Dicas

* **Reconexão automática:** Todos os métodos de `MT5Account` têm proteção embutida contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Assinatura obrigatória:** É necessário chamar este método antes de `market_book_get`.
* **O símbolo precisa estar selecionado:** Garanta que o símbolo esteja no Market Watch antes de assinar.
* **Suporte do broker:** Nem todos os brokers fornecem dados de DOM.
* **Limpeza de resource:** Chame `market_book_release` ao terminar para cancelar a assinatura.
* **Uma assinatura:** Você só precisa assinar uma vez por símbolo.
* **Verifique o sucesso:** Sempre confirme `opened_successfully == True`.

---

## 🔗 Exemplos de uso

### 1) Assinar o DOM de EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # Assina o DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCESSO] Assinatura do DOM de EURUSD feita")
        else:
            print(f"[FALHA] Não foi possível assinar o DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) Assinar e verificar

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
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

        # Primeiro, garanta que o símbolo esteja selecionado no Market Watch
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Símbolo {symbol} selecionado no Market Watch")

        # Agora assine o DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] Assinatura do DOM de {symbol} feita com sucesso")

            # Verifica obtendo os dados do DOM
            dom_data = await account.market_book_get(symbol)
            print(f"[3] O DOM tem {len(dom_data.mql_book_infos)} níveis")
        else:
            print(f"[2] Falha ao assinar o DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) Assinar múltiplos símbolos

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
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
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - DOM assinado")
            else:
                print(f"[FALHA] {symbol} - Não foi possível assinar")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) Assinar com tratamento de erro

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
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
        # Assina o DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCESSO] Assinatura do DOM de {symbol} feita")
            return True
        else:
            print(f"[AVISO] A assinatura retornou false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[ERRO DE API] {e}")
        return False

    except Exception as e:
        print(f"[ERRO] Erro inesperado: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) Verificar o suporte a DOM do broker

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("Verificando o suporte a DOM dos símbolos:\n")
        print(f"{'Símbolo':<10} {'Suporte a DOM':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # Tenta obter os dados do DOM
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'SIM ('+str(len(dom_data.mql_book_infos))+' níveis)':<15}")
                    else:
                        print(f"{symbol:<10} {'SEM DADOS':<15}")

                    # Limpeza
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'NÃO SUPORTADO':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERRO':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) Assinar e monitorar o DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Subscribe and monitor DOM for specified duration"""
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
        # Assina o DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FALHA] Não foi possível assinar o DOM de {symbol}")
            return

        print(f"[ASSINADO] Monitorando o DOM de {symbol} por {duration} segundos\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # Obtém o estado atual do DOM
            dom_data = await account.market_book_get(symbol)

            # Limpa a tela
            print("\033[2J\033[H")

            print(f"=== Market Depth de {symbol} ===")
            print(f"Total de níveis: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Tipo':<10} {'Preço':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # Mostra os 10 primeiros níveis
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Atualiza a cada segundo

        # Cancela a assinatura ao terminar
        await account.market_book_release(symbol)
        print(f"\n[CANCELADO] Monitoramento do DOM de {symbol} interrompido")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 Veja também

* [MarketBookGet](./market_book_get.md) - Obter os dados atuais do DOM
* [MarketBookRelease](./market_book_release.md) - Cancelar a assinatura do DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Adicionar o símbolo ao Market Watch
