# Cancelar a assinatura do Market Depth

> **Solicitação:** Cancele a assinatura das atualizações do Depth of Market (livro de ordens) de um símbolo.

**Informações da API:**

* **Python API:** `MT5Account.market_book_release(...)` (definido em `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Definição no proto:** `MarketBookRelease` (definido em `mt5-term-api-market-info.proto`)
* **Enums neste método:** 0 enums (resultado booleano simples)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Método:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Cliente de baixo nível (gerado):** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        Closes the Depth of Market (DOM) for a symbol and unsubscribes from updates.

        Returns:
            MarketBookReleaseData: Unsubscription result.
        """
```

**Mensagem de solicitação:**

```protobuf
MarketBookReleaseRequest {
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

Retorna um objeto `MarketBookReleaseData`.

**Campos de `MarketBookReleaseData`:**

| Campo                  | Tipo   | Descrição                                       |
| ---------------------- | ------ | ----------------------------------------------- |
| `closed_successfully`  | `bool` | True se o cancelamento da assinatura foi bem-sucedido |

---

## 💬 Só o essencial

* **O que é.** Cancela a assinatura dos dados de mercado Level 2 (livro de ordens) de um símbolo.
* **Por que você precisa.** Liberar resources e parar de receber as atualizações do DOM quando não forem mais necessárias.
* **Boa prática.** Chame sempre ao terminar de monitorar o DOM para liberar os resources.

---

## 🎯 Finalidade

Use para:

* Cancelar a assinatura das atualizações do DOM
* Liberar resources do sistema
* Limpar após a análise do DOM
* Parar o monitoramento do market depth
* Gerenciar o ciclo de vida da assinatura
* Reduzir o uso de largura de banda

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**[MarketBookRelease - How it works](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 Notas & Dicas

* **Reconexão automática:** Todos os métodos de `MT5Account` têm proteção embutida contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Limpeza de resource:** Chame sempre este método ao terminar o monitoramento do DOM.
* **Sem erro se não houver assinatura:** É seguro chamar mesmo que não haja assinatura ativa no momento.
* **Por símbolo:** Cada símbolo precisa ser liberado separadamente.
* **Pareado com o add:** Todo `market_book_add` deve ter um `market_book_release` correspondente.
* **Limpeza da sessão:** As assinaturas persistem até serem liberadas explicitamente ou a sessão terminar.
* **Verifique o sucesso:** Sempre confirme `closed_successfully == True`.

---

## 🔗 Exemplos de uso

### 1) Cancelamento básico da assinatura

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        symbol = "EURUSD"

        # Assina o DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[ASSINADO] DOM de {symbol}")

        # Faz alguma análise...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANÁLISE] {len(dom_data.mql_book_infos)} níveis do DOM")

        # Cancela a assinatura ao terminar
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[CANCELADO] DOM de {symbol} liberado")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Padrão de context manager

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager for automatic DOM subscription cleanup"""
    try:
        # Assina
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")

        print(f"[ASSINADO] DOM de {symbol}")
        yield
    finally:
        # Sempre libera na saída
        await account.market_book_release(symbol)
        print(f"[LIBERADO] DOM de {symbol}")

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
        async with dom_subscription(account, "EURUSD"):
            # O DOM está ativo aqui
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANÁLISE] {len(dom_data.mql_book_infos)} níveis do DOM")
        # O DOM é liberado automaticamente aqui

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) Liberar múltiplos símbolos

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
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
        # Assina múltiplos símbolos
        print("[ASSINANDO] Múltiplos símbolos...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} assinado")

        # Faz a análise...
        await asyncio.sleep(5)

        # Libera todos os símbolos
        print("\n[LIBERANDO] Todas as assinaturas...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} liberado")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Tratamento de erro e limpeza

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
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
    subscribed = False

    try:
        # Assina
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERRO] Falha ao assinar {symbol}")
            return

        subscribed = True
        print(f"[ASSINADO] DOM de {symbol}")

        # Realiza a análise
        dom_data = await account.market_book_get(symbol)
        print(f"[ANÁLISE] {len(dom_data.mql_book_infos)} níveis")

    except ApiExceptionMT5 as e:
        print(f"[ERRO DE API] {e}")

    except Exception as e:
        print(f"[ERRO] Erro inesperado: {e}")

    finally:
        # Sempre limpa se houver assinatura
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[LIMPEZA] DOM de {symbol} liberado com sucesso")
                else:
                    print(f"[AVISO] Falha ao liberar o DOM de {symbol}")
            except Exception as e:
                print(f"[ERRO DE LIMPEZA] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) Classe gerenciadora de assinaturas

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """Subscribe to DOM with tracking"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[ASSINADO] {symbol} (Total: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FALHA] Não foi possível assinar {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """Unsubscribe from DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[AVISO] {symbol} não está nas assinaturas ativas")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[CANCELADO] {symbol} (Restantes: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FALHA] Não foi possível cancelar a assinatura de {symbol}")
            return False

    async def release_all(self):
        """Release all active subscriptions"""
        print(f"[LIBERANDO] Todas as {len(self.active_subscriptions)} assinaturas...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[CONCLUÍDO] Todas as assinaturas liberadas")

    def list_active(self):
        """List all active subscriptions"""
        return list(self.active_subscriptions)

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

    manager = DOMSubscriptionManager(account)

    try:
        # Assina múltiplos símbolos
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ATIVAS] Assinaturas: {manager.list_active()}")

        # Faz a análise...
        await asyncio.sleep(5)

        # Libera um símbolo específico
        await manager.unsubscribe("GBPUSD")

        # Libera todas as restantes
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) Método auxiliar de snapshot temporário do DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Helper function to get a quick DOM snapshot with automatic cleanup.
    Subscribe -> Get data -> Release
    """
    try:
        # Assina
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERRO] Falha ao assinar {symbol}")
            return None

        # Obtém os dados do DOM
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Sempre libera
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[AVISO] Erro de limpeza: {e}")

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
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[SNAPSHOT] Obtendo o DOM de {symbol}...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Níveis: {len(dom_data.mql_book_infos)}")
                print(f"  Volume BUY: {buy_volume:.2f} lotes")
                print(f"  Volume SELL: {sell_volume:.2f} lotes")

            await asyncio.sleep(1)  # Breve pausa entre snapshots

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Veja também

* [MarketBookAdd](./market_book_add.md) - Assinar as atualizações do DOM
* [MarketBookGet](./market_book_get.md) - Obter os dados do DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Gerenciar os símbolos do Market Watch
