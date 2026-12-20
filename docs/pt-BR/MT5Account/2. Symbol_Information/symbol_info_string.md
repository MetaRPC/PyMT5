# Obter Propriedade String do Símbolo

> **Solicitação:** recupera o valor de uma propriedade do tipo string para um símbolo.

**Informações da API:**

* **API de baixo nível:** `MT5Account.symbol_info_string(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.MarketInfo`
* **Definição proto:** `SymbolInfoString` (definida em `mt5-term-api-market-info.proto`)

### RPC

* **Serviço:** `mt5_term_api.MarketInfo`
* **Método:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Cliente de baixo nível (gerado):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Recupera o valor de uma única propriedade do tipo string para um símbolo (DESCRIPTION, CURRENCY_BASE, PATH, etc.).
* **Por que você precisa.** Obtém propriedades textuais específicas do símbolo, como códigos de moeda, descrições e metadados.
* **Quando usar.** Use `symbol_params_many()` para várias propriedades. Use este método para consultas de uma única propriedade.

---

## 🎯 Finalidade

Use-o para consultar propriedades string específicas de um símbolo:

* Obter a descrição e os nomes de exibição do símbolo
* Recuperar códigos de moeda (base, de lucro, de margem)
* Verificar o path do símbolo e sua categorização
* Obter informações de exchange e ISIN
* Consultar a fórmula e os metadados do símbolo
* Verificar informações de banco e país

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [symbol_info_string - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Assinatura do método

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Mensagem de solicitação:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Mensagem de resposta:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 Entrada

| Parâmetro   | Tipo                             | Descrição                                      |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (obrigatório)              | Nome do símbolo                                |
| `property`  | `SymbolInfoStringProperty` (enum) | Propriedade a recuperar (DESCRIPTION, PATH, etc.) |
| `deadline`    | `datetime` (opcional)             | Deadline para a chamada gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (opcional) | Event para cancelar a operação |

---

## ⬆️ Saída

| Campo   | Tipo     | Tipo Python | Descrição                        |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | O valor string da propriedade      |

**Valor de retorno:** O método retorna um objeto `SymbolInfoStringData` com o campo `value` contendo a propriedade solicitada.

---

## 🧱 Enums relacionados (do proto)

> **Nota:** No código Python, use o path completo do enum a partir do módulo market_info.

### `SymbolInfoStringProperty`

Definido em `mt5-term-api-market-info.proto`.

| Constante | Valor | Descrição |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | Base do símbolo |
| `SYMBOL_CATEGORY` | 1 | Categoria do símbolo |
| `SYMBOL_COUNTRY` | 2 | País do símbolo |
| `SYMBOL_SECTOR_NAME` | 3 | Nome do setor |
| `SYMBOL_INDUSTRY_NAME` | 4 | Nome da indústria |
| `SYMBOL_CURRENCY_BASE` | 5 | Moeda base |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Moeda de lucro |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Moeda de margem |
| `SYMBOL_BANK` | 8 | Banco fornecedor da cotação |
| `SYMBOL_DESCRIPTION` | 9 | Descrição do símbolo |
| `SYMBOL_EXCHANGE` | 10 | Nome da exchange |
| `SYMBOL_FORMULA` | 11 | Fórmula para símbolos personalizados |
| `SYMBOL_ISIN` | 12 | Código ISIN |
| `SYMBOL_PAGE` | 13 | URL da página web |
| `SYMBOL_PATH` | 14 | Path do símbolo na árvore de símbolos |

**Uso em Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obter a descrição do símbolo
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Descrição: {desc.value}")

# Obter o par de moedas
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Par: {base.value}/{profit.value}")
```

---

## 🧩 Notas e dicas

* **Reconexão automática:** Proteção integrada contra erros transitórios de gRPC com reconexão automática via `execute_with_reconnect`.
* **Timeout padrão:** Se `deadline` for `None`, o método aguardará indefinidamente (ou até o timeout do servidor).
* **Acessar o valor:** O objeto `SymbolInfoStringData` retornado tem um campo `.value` contendo a string.
* **Propriedades de moeda:** CURRENCY_BASE, CURRENCY_PROFIT e CURRENCY_MARGIN são essenciais para cálculos de margem e lucro.
* **Formato do path:** SYMBOL_PATH usa barras invertidas como separadores (por exemplo, "Forex\\Majors\\EURUSD").
* **Valores vazios:** Algumas propriedades podem retornar strings vazias se não forem definidas pelo broker.
* **Códigos ISIN:** Disponíveis apenas para títulos como ações e bonds.

---

## 🔗 Exemplos de uso

### 1) Obter a descrição do símbolo

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obter a descrição do símbolo
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Descrição: {result.value}")  # Saída: Descrição: Euro vs US Dollar
```

### 2) Obter o trio de moedas (base, de lucro, de margem)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obter os três códigos de moeda
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"Moedas de XAUUSD:")
print(f"  Base: {base.value}")      # XAU (Ouro)
print(f"  Lucro: {profit.value}")  # USD
print(f"  Margem: {margin.value}")  # USD
```

### 3) Obter o path do símbolo e analisar a hierarquia

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Analisar a hierarquia do path
path = result.value
folders = path.split("\\")

print(f"Path do símbolo: {path}")
print(f"Hierarquia: {' > '.join(folders)}")
# Saída: Hierarquia: Forex > Majors > EURUSD
```

### 4) Obter o código ISIN de ações

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"ISIN de AAPL: {result.value}")
else:
    print("ISIN não disponível")
```

### 5) Obter o nome da exchange

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Exchange: {result.value}")
```

### 6) Exibir metadados do símbolo

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Exibe metadados string abrangentes de um símbolo"""

    # Obter a descrição
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Obter o path
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Obter as moedas
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Metadados do símbolo: {symbol}")
    print(f"  Descrição: {desc.value}")
    print(f"  Path: {path.value}")
    print(f"  Moeda base: {base_curr.value}")
    print(f"  Moeda de lucro: {profit_curr.value}")

# Uso
await display_symbol_metadata(account, "EURUSD")
```

### 7) Obter o símbolo com timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"Descrição: {result.value}")
except Exception as e:
    print(f"Timeout ou erro: {e}")
```

---

## 📚 Veja também

* [symbol_info_double](./symbol_info_double.md) - Obter propriedades double
* [symbol_info_integer](./symbol_info_integer.md) - Obter propriedades integer
* [symbol_params_many](./symbol_params_many.md) - Obter todos os parâmetros do símbolo de uma só vez
