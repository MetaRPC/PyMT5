# Obter preço BID (`get_bid`)

> **Método Sugar:** Retorna o preço BID atual de um símbolo.

**Informações da API:**

* **Método:** `sugar.get_bid(symbol)`
* **Retorna:** preço BID como `float`
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do método

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Entrada / Saída

| Entrada | Tipo | Descrição |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Símbolo de trading (por exemplo, "EURUSD"). Usa default_symbol se None |

| Saída | Tipo | Descrição |
|--------|------|-------------|
| `bid` | `float` | Preço BID atual |

---

## 🏛️ Essencial

* **O que é:** preço BID - o preço pelo qual você pode VENDER (fechar long / abrir short).
* **Por que você precisa dele:** verificar o preço de mercado atual, calcular pontos de entrada/saída.
* **Lembre-se:** BID < ASK sempre (spread = ASK - BID)

---

## ⚡ Nos bastidores

```
MT5Sugar.get_bid(symbol)
    ↓ chama
MT5Service.get_symbol_tick(symbol)
    ↓ chama
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**O que acontece:**

1. **Camada Sugar:** Valida o símbolo, extrai o campo bid do tick
2. **Camada Service:** Retorna o dataclass SymbolTick
3. **Camada Account:** Chamada gRPC para obter o último tick
4. **Resultado:** Preço BID atual

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Quando usar

**Fechar posições long** - Vender ao preço BID

**Abrir posições short** - Preço de entrada para shorts

**Monitoramento de preço** - Acompanhar o preço de mercado atual

**Cálculo de spread** - Comparar BID com ASK

**Validação de ordem** - Verificar se o preço é favorável

---

## 🔗 Exemplos de uso

### 1) Obter o preço BID atual

```python
bid = await sugar.get_bid("EURUSD")
print(f"BID do EURUSD: {bid:.5f}")
# Saída: BID do EURUSD: 1.08530
```

---

### 2) Verificar se o preço é favorável antes de fechar um long

```python
# Você tem uma posição long em 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Alvo atingido! Lucro: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"Aguardando... Lucro atual: {profit_pips:.1f} pips")
```

---

### 3) Calcular o spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Converter para pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## Métodos relacionados

**Métodos de preço:**

* `get_ask()` - Preço ASK (preço de compra)
* `get_spread()` - Spread em points
* `get_price_info()` - Dados de preço completos (BID, ASK, spread, time)
* `wait_for_price()` - Aguardar atualização de preço

**BID vs ASK:**

```python
# BID = preço pelo qual você VENDE (fecha long, abre short)
bid = await sugar.get_bid("EURUSD")

# ASK = preço pelo qual você COMPRA (abre long, fecha short)
ask = await sugar.get_ask("EURUSD")

# Spread = comissão do broker
spread = ask - bid
```

---

## Armadilhas comuns

### 1) Usar BID quando você precisa do ASK

```python
# ERRADO - usar BID para abrir uma posição long
bid = await sugar.get_bid("EURUSD")
# Posições long abrem no ASK, não no BID!

# CORRETO - use ASK para abrir longs
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Não especificar o símbolo

```python
# ERRADO - nenhum símbolo padrão definido
sugar = MT5Sugar(service)  # Sem default_symbol
bid = await sugar.get_bid()  # ValueError!

# CORRETO - especifique o símbolo ou defina um padrão
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Funciona
# OU
bid = await sugar.get_bid("EURUSD")  # Sempre funciona
```

---

## Dicas de especialista

1. **BID para fechar longs** - Você vende ao preço BID

2. **BID para abrir shorts** - Entrada de short no BID

3. **Sempre menor que o ASK** - BID + spread = ASK

4. **Use get_price_info()** - Obtenha BID, ASK e spread de uma só vez

5. **Atualiza em tempo real** - O preço muda a cada tick

---

## 📚 Veja também

- [get_ask](get_ask.md) - Obter o preço ASK
- [get_spread](get_spread.md) - Obter o spread bid-ask
- [get_price_info](get_price_info.md) - Obter BID, ASK e spread juntos
