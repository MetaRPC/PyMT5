# Obter Nome do Símbolo pelo Índice

> **Solicitação:** recupera o nome de um símbolo pela sua posição de índice.

**Informações da API:**

* **API de baixo nível:** `MT5Account.symbol_name(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.MarketInfo`
* **Definição proto:** `SymbolName` (definida em `mt5-term-api-market-info.proto`)

### RPC

* **Serviço:** `mt5_term_api.MarketInfo`
* **Método:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Cliente de baixo nível (gerado):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Recupera o nome de um símbolo pela sua posição de índice numérica na lista de símbolos.
* **Por que você precisa.** Enumerar símbolos sequencialmente, iterar pelos símbolos disponíveis de forma programática.
* **Quando usar.** Use junto com `symbols_total()` para iterar por todos os símbolos ou pelos símbolos do Market Watch.

---

## 🎯 Finalidade

Use-o para enumerar símbolos:

* Iterar por todos os símbolos disponíveis
* Obter os símbolos do Market Watch por posição
* Construir listas de símbolos de forma programática
* Implementar uma interface de seleção de símbolos
* Descobrir os instrumentos de trading disponíveis
* Mapear posições de índice para nomes de símbolos

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [symbol_name - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## Assinatura do método

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Mensagem de solicitação:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Mensagem de resposta:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 Entrada

| Parâmetro     | Tipo                    | Descrição                                               |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (obrigatório)     | Índice do símbolo (baseado em zero, começando em 0)     |
| `selected`    | `bool` (obrigatório)    | True = apenas Market Watch, False = todos os símbolos disponíveis |
| `deadline`    | `datetime` (opcional)   | Deadline para a chamada gRPC (datetime UTC)             |
| `cancellation_event` | `asyncio.Event` (opcional) | Event para cancelar a operação                   |

---

## ⬆️ Saída

| Campo  | Tipo     | Tipo Python | Descrição                        |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | Nome do símbolo no índice especificado |

**Valor de retorno:** O método retorna um objeto `SymbolNameData` com o campo `name` contendo o nome do símbolo.

---

## 🧩 Notas e dicas

* **Reconexão automática:** Proteção integrada contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Timeout padrão:** Se `deadline` for `None`, o método aguardará indefinidamente (ou até o timeout do servidor).
* **Acessar o valor:** O objeto retornado tem um campo `.name` contendo a string do nome do símbolo.
* **Faixa de índice:** Os índices válidos vão de 0 a `symbols_total() - 1`. Índices fora da faixa gerarão um erro.
* **Selecionados vs todos:** Use `selected=True` para símbolos do Market Watch, `selected=False` para todos os símbolos do broker.
* **Dependência da ordem:** A ordem dos símbolos pode mudar entre chamadas se o Market Watch for modificado.
* **Indexação baseada em zero:** O primeiro símbolo está no índice 0, não no 1.
* **Combine com symbols_total:** Sempre chame `symbols_total()` primeiro para obter a faixa de índices válida.

---

## 🔗 Exemplos de uso

### 1) Obter todos os símbolos do Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Obtém a lista de todos os símbolos no Market Watch"""

    # Obter a contagem total de símbolos do Market Watch
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Encontrados {total} símbolos no Market Watch")

    # Iterar e coletar todos os nomes de símbolos
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Uso
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Símbolos do Market Watch: {mw_symbols}")
```

### 2) Obter todos os símbolos disponíveis do broker

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """Obtém a lista de TODOS os símbolos disponíveis no broker"""

    # Obter a contagem total de todos os símbolos
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"Encontrados {total} símbolos no total do broker")

    # Iterar e coletar todos os nomes de símbolos
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Uso
all_symbols = await get_all_broker_symbols(account)
print(f"Total de símbolos disponíveis: {len(all_symbols)}")
```

### 3) Imprimir os 10 primeiros símbolos do Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Exibe os N primeiros símbolos do Market Watch"""

    print(f"{count} primeiros símbolos do Market Watch:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERRO] Índice {i}: {e}")
            break

# Uso
await print_first_symbols(account, count=10)
```

### 4) Encontrar símbolos que correspondam a um padrão

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Encontra símbolos que correspondam a um padrão de texto"""

    # Obter a contagem total
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # Procurar pelos símbolos correspondentes
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Uso
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"Encontrados {len(usd_symbols)} símbolos contendo 'USD': {usd_symbols}")
```

### 5) Comparar o Market Watch com todos os símbolos disponíveis

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Compara os símbolos do Market Watch com todos os símbolos disponíveis"""

    # Obter os símbolos do Market Watch
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # Obter todos os símbolos do broker
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"Estatísticas de símbolos:")
    print(f"  Market Watch: {mw_total} símbolos")
    print(f"  Disponíveis no broker: {all_total} símbolos")
    print(f"  Fora do Market Watch: {all_total - mw_total} símbolos")

# Uso
await compare_symbol_lists(account)
```

### 6) Obter símbolos com tratamento de erros

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Obtém símbolos com tratamento de erros robusto"""

    symbols = []

    try:
        # Obter a contagem total
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # Iterar com tratamento de erros
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Erro ao obter o símbolo no índice {i}: {e}")
                # Continuar com o próximo símbolo
                continue

        print(f"Recuperados com sucesso {len(symbols)} de {total} símbolos")

    except Exception as e:
        print(f"Erro ao obter a contagem de símbolos: {e}")

    return symbols

# Uso
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) Obter o nome do símbolo com timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Definir o deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"Primeiro símbolo: {symbol_data.name}")
except Exception as e:
    print(f"Timeout ou erro: {e}")
```

### 8) Construir um dicionário de símbolos com metadados

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Constrói um dicionário mapeando índices para informações do símbolo"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # Obter informações adicionais
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# Uso
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 Veja também

* [symbols_total](./symbols_total.md) - Obter a contagem total de símbolos (use antes de chamar symbol_name)
* [symbol_exist](./symbol_exist.md) - Verificar se um símbolo específico existe
* [symbol_select](./symbol_select.md) - Adicionar/remover símbolos do Market Watch
