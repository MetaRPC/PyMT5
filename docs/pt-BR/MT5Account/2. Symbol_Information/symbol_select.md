# Adicionar ou Remover Símbolo do Market Watch

> **Solicitação:** adiciona ou remove um símbolo da janela do Market Watch para torná-lo disponível para trading e subscriptions de dados.

**Informações da API:**

* **API de baixo nível:** `MT5Account.symbol_select(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.MarketInfo`
* **Definição proto:** `SymbolSelect` (definida em `mt5-term-api-market-info.proto`)

### RPC

* **Serviço:** `mt5_term_api.MarketInfo`
* **Método:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Cliente de baixo nível (gerado):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Adiciona ou remove um símbolo da janela do Market Watch (torna o símbolo disponível/indisponível para trading e subscriptions).
* **Por que você precisa.** Necessário antes de operar ou assinar dados do símbolo - o MT5 só permite operações em símbolos presentes no Market Watch.
* **Quando usar.** Antes de qualquer operação de trading ou subscription de dados de um símbolo; ao limpar símbolos não utilizados.

---

## 🎯 Finalidade

Use-o para gerenciar o Market Watch:

* Adicionar o símbolo ao Market Watch antes de operar
* Habilitar o símbolo para subscriptions de cotação
* Remover símbolos não utilizados para reduzir a sobrecarga
* Preparar o ambiente de trading de forma programática
* Limpar o Market Watch após a sessão de trading
* Verificar a disponibilidade do símbolo para as operações

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [symbol_select - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## Assinatura do método

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Mensagem de solicitação:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Mensagem de resposta:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 Entrada

| Parâmetro     | Tipo                    | Descrição                                               |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (obrigatório)     | Nome do símbolo (por exemplo, "EURUSD", "BTCUSD")       |
| `select`      | `bool` (obrigatório)    | `True` = adicionar ao Market Watch, `False` = remover    |
| `deadline`    | `datetime` (opcional)   | Deadline para a chamada gRPC (datetime UTC)             |
| `cancellation_event` | `asyncio.Event` (opcional) | Event para cancelar a operação                   |

---

## ⬆️ Saída

| Campo     | Tipo   | Tipo Python | Descrição                                               |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True` se a operação foi bem-sucedida, `False` se falhou  |

**Valor de retorno:** O método retorna um objeto `SymbolSelectData` com o status de sucesso.

---

## 🧱 Enums relacionados

Nenhum enum é usado por este método.

---

## 🧩 Notas e dicas

* **Obrigatório antes de operar:** O símbolo DEVE estar no Market Watch para que você possa operá-lo ou assinar seus dados.
* **Operação idempotente:** Adicionar um símbolo já selecionado ou remover um símbolo já removido retorna sucesso.
* **Símbolos inexistentes:** Selecionar um símbolo inexistente retorna `success=False`.
* **Gerenciamento do Market Watch:** Use isto para gerenciar de forma programática quais símbolos ficam visíveis no MT5.
* **Desempenho:** Remover símbolos não utilizados do Market Watch pode melhorar o desempenho e reduzir o tráfego de rede.
* **Grupos de símbolos:** Alguns brokers organizam os símbolos em grupos - garanta que o nome do símbolo esteja exato, incluindo os sufixos.
* **Sensível a maiúsculas/minúsculas:** Os nomes de símbolos diferenciam maiúsculas de minúsculas (geralmente em maiúsculas).
* **Indicador de sucesso:** Sempre verifique `data.success` para confirmar que a operação foi concluída com êxito.

---

## 🔗 Exemplos de uso

### 1) Adicionar símbolo ao Market Watch (RECOMENDADO)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Adiciona o símbolo ao Market Watch antes de operar"""

    # Adicionar o símbolo
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} adicionado ao Market Watch")
        return True
    else:
        print(f"Falha ao adicionar {symbol} ao Market Watch")
        return False

# Uso
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Remover símbolo do Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Remove o símbolo do Market Watch para limpar"""

    # Remover o símbolo
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} removido do Market Watch")
        return True
    else:
        print(f"Falha ao remover {symbol}")
        return False

# Uso
await remove_from_market_watch(account, "GBPJPY")
```

### 3) Adicionar vários símbolos com tratamento de erros

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Adiciona vários símbolos ao Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nAdicionados: {len(results['added'])}, Falharam: {len(results['failed'])}")
    return results

# Uso
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) Configurar o ambiente de trading

```python
async def setup_trading_symbols(account: MT5Account):
    """Configura os símbolos antes da sessão de trading"""

    # Definir os símbolos necessários
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Configurando o ambiente de trading...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} pronto")
        else:
            print(f"  {symbol} FALHOU - verifique o nome do símbolo")
            return False

    print("Todos os símbolos prontos para operar!")
    return True

# Uso
if await setup_trading_symbols(account):
    print("Iniciando a estratégia de trading...")
```

### 5) Limpar símbolos não utilizados

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Remove todos os símbolos, exceto os especificados"""

    # Obter todos os símbolos atualmente no Market Watch

    # Obter o total de símbolos
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # Primeiro coletar todos os nomes: os índices mudam quando símbolos são removidos,
    # então não remova enquanto itera a lista por índice.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # Depois remover, em um loop separado, os que não estão na lista a manter
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Removido: {symbol}")

    print(f"\nRemovidos {len(removed)} símbolos do Market Watch")
    return removed

# Uso
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) Verificar a seleção do símbolo com timeout

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Seleciona o símbolo com timeout"""

    # Calcular o deadline
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "adicionado ao" if select else "removido do"
        verb = "adicionar" if select else "remover"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"Falha ao {verb} {symbol}")

        return data.success

    except Exception as e:
        print(f"Timeout ou erro ao selecionar {symbol}: {e}")
        return False

# Uso
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) Preparar símbolos para a estratégia

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Prepara o Market Watch para a estratégia de trading

    Args:
        strategy_symbols: Dict de {símbolo: deve_selecionar}
    """

    print("Configurando o Market Watch para a estratégia...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Adicionando" if should_select else "Removendo"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "ao" if should_select else "do"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nResultados: {success_count} bem-sucedidos, {fail_count} falharam")

    if fail_count > 0:
        print("AVISO: Alguns símbolos falharam - verifique os nomes dos símbolos")
        return False

    return True

# Uso
strategy_config = {
    "EURUSD": True,   # Adicionar
    "GBPUSD": True,   # Adicionar
    "USDJPY": True,   # Adicionar
    "XAUUSD": False,  # Remover
    "BTCUSD": False   # Remover
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch configurado com sucesso!")
```

---

## 📚 Veja também

* [symbol_exist](./symbol_exist.md) - Verificar se o símbolo existe no servidor
* [symbol_name](./symbol_name.md) - Obter o nome do símbolo pelo índice
* [symbols_total](./symbols_total.md) - Obter o número total de símbolos
* [symbol_info_tick](./symbol_info_tick.md) - Obter os dados de tick do símbolo (requer que o símbolo seja selecionado primeiro)
