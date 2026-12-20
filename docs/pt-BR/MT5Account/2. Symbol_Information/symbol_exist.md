# Verificar se o Símbolo Existe

> **Solicitação:** verifica se um símbolo com o nome especificado existe na plataforma de trading.

**Informações da API:**

* **API de baixo nível:** `MT5Account.symbol_exist(...)` (definida em `package/MetaRpcMT5/mt5_account.py`)
* **Serviço gRPC:** `mt5_term_api.MarketInfo`
* **Definição proto:** `SymbolExist` (definida em `mt5-term-api-market-info.proto`)

### RPC

* **Serviço:** `mt5_term_api.MarketInfo`
* **Método:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Cliente de baixo nível (gerado):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 Só o essencial

* **O que é.** Verifica se um símbolo existe e se é standard ou custom.
* **Por que você precisa.** Valida nomes de símbolos antes de operar ou consultar dados.
* **Quando usar.** Use isto antes de operar ou assinar dados de um símbolo.

---

## 🎯 Propósito

Use-o para validar símbolos:

* Verificar se o símbolo existe na plataforma
* Identificar símbolos standard vs custom
* Validar a entrada do usuário
* Evitar erros ao consultar símbolos inexistentes
* Validação pré-trade

---

## 📚 Tutorial

Para uma explicação detalhada linha a linha com exemplos, veja:
**-> [symbol_exist - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Assinatura do método

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Mensagem de solicitação:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Mensagem de resposta:**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 Entrada

| Parâmetro     | Tipo                    | Descrição                                               |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (obrigatório)     | Nome do símbolo a verificar                             |
| `deadline`    | `datetime` (opcional)   | Deadline para a chamada gRPC (datetime em UTC)         |
| `cancellation_event` | `asyncio.Event` (opcional) | Event para cancelar a operação                 |

---

## ⬆️ Saída - `SymbolExistData`

| Campo       | Tipo   | Tipo Python | Descrição                                        |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | True se o símbolo existir                        |
| `is_custom` | `bool` | `bool`      | True se o símbolo for custom (não standard)      |

---

## 🧩 Notas e dicas

* **Reconexão automática:** Proteção embutida contra erros transitórios de gRPC.
* **Sensível a maiúsculas/minúsculas:** Os nomes dos símbolos diferenciam maiúsculas de minúsculas.

---

## 🔗 Exemplos de uso

### 1) Verificar se o símbolo existe

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD existe ({symbol_type})")
    else:
        print("[ERROR] EURUSD não existe")
```

### 2) Validar o símbolo antes de operar

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Valida que o símbolo existe antes de operar"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] O símbolo {symbol} não existe")
        return False

    print(f"[OK] Símbolo {symbol} validado")
    return True

# Uso:
if await validate_symbol(account, "EURUSD"):
    # Enviar o trade
    pass
```

### 3) Verificar múltiplos símbolos

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Verifica quais símbolos existem"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Imprimir os resultados
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'existe' if exists else 'não encontrado'}")

    return results

# Uso:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Filtrar símbolos válidos

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Filtra os símbolos inexistentes"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} de {len(symbols)} símbolos são válidos")
    return valid_symbols

# Uso:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Identificar símbolos custom

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Obtém o tipo do símbolo (standard/custom/não encontrado)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Uso:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"Tipo de EURUSD: {symbol_type}")
```

---

## Padrões comuns

### Verificação rápida de existência

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Verificação rápida de que o símbolo existe"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Veja também

* [symbols_total](./symbols_total.md) - Obtém a contagem total de símbolos
* [symbol_name](./symbol_name.md) - Obtém o nome do símbolo pelo índice
* [symbol_select](./symbol_select.md) - Adiciona/remove símbolo da Market Watch
