import {
  TradingAccount,
  AccountBalances,
  PortfolioHolding,
  OrderAuditLog,
  LiveOrderStatus,
  ExecutionProviderStatus,
} from '../../types';

export interface OrderRequest {
  idempotencyKey: string;
  userId: string;
  tradingAccountId: string;
  instrumentId: string;
  symbol: string;
  instrumentName: string;
  side: 'BUY' | 'SELL';
  orderType: 'MARKET' | 'LIMIT';
  quantity: number;
  unit: string;
  limitPrice?: number;
  currentMarketPrice?: number;
}

export interface OrderResult {
  success: boolean;
  internalOrderId: string;
  providerOrderId?: string;
  status: LiveOrderStatus;
  executionPrice?: number;
  filledQuantity?: number;
  fees?: number;
  rejectionReason?: string;
  message: string;
  order: OrderAuditLog;
}

export interface ExecutionProvider {
  name: string;
  getStatus(): Promise<ExecutionProviderStatus>;
  createTradingAccount(userId: string, params?: any): Promise<TradingAccount>;
  getAccount(tradingAccountId: string): Promise<TradingAccount>;
  getBalances(tradingAccountId: string): Promise<AccountBalances>;
  getPositions(tradingAccountId: string): Promise<PortfolioHolding[]>;
  placeOrder(orderRequest: OrderRequest): Promise<OrderResult>;
  getOrder(internalOrderId: string): Promise<OrderAuditLog | null>;
  cancelOrder(internalOrderId: string): Promise<{ success: boolean; message: string }>;
  getOrders(tradingAccountId: string): Promise<OrderAuditLog[]>;
  getTrades(tradingAccountId: string): Promise<any[]>;
}

/**
 * PaperExecutionProvider
 * Development and sandbox execution engine. Tracks simulated margins and orders safely.
 */
export class PaperExecutionProvider implements ExecutionProvider {
  public name = 'JMD Paper Trading Engine';
  private balances: Map<string, AccountBalances> = new Map();
  private positions: Map<string, PortfolioHolding[]> = new Map();
  private orders: Map<string, OrderAuditLog> = new Map();
  private idempotencyStore: Map<string, string> = new Map(); // idempotencyKey -> internalOrderId
  private orderCounter = 1000;

  async getStatus(): Promise<ExecutionProviderStatus> {
    return {
      providerName: this.name,
      liveExecutionEnabled: true,
      isConnected: true,
      requiresCredentials: false,
      missingEnvKeys: [],
      supportedInstruments: ['gold', 'silver', 'platinum', 'copper', 'aluminum', 'zinc', 'lead', 'tin'],
      message: 'Paper trading execution engine active (₹10,00,000 Sandbox Margin).',
    };
  }

  async createTradingAccount(userId: string): Promise<TradingAccount> {
    const account: TradingAccount = {
      id: `ta_paper_${userId}`,
      userId,
      provider: 'PAPER',
      providerAccountId: `PAPER-${userId.slice(0, 8).toUpperCase()}`,
      status: 'ACTIVE',
      currency: 'INR',
      liveTradingEnabled: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (!this.balances.has(account.id)) {
      this.balances.set(account.id, {
        availableBalance: 1000000.0,
        usedMargin: 0.0,
        withdrawableBalance: 1000000.0,
        positionsValue: 0.0,
        unrealizedPnL: 0.0,
        realizedPnL: 0.0,
        totalNAV: 1000000.0,
        currency: 'INR',
        isAuthoritativeLive: false,
        statusMessage: 'Paper Sandbox Ledger',
        lastSyncedAt: new Date().toISOString(),
      });
      this.positions.set(account.id, []);
    }

    return account;
  }

  async getAccount(tradingAccountId: string): Promise<TradingAccount> {
    return {
      id: tradingAccountId,
      userId: tradingAccountId.replace('ta_paper_', ''),
      provider: 'PAPER',
      providerAccountId: `PAPER-ACCT-${tradingAccountId.slice(-6)}`,
      status: 'ACTIVE',
      currency: 'INR',
      liveTradingEnabled: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  async getBalances(tradingAccountId: string): Promise<AccountBalances> {
    const existing = this.balances.get(tradingAccountId);
    if (existing) return existing;
    const initial: AccountBalances = {
      availableBalance: 1000000.0,
      usedMargin: 0.0,
      withdrawableBalance: 1000000.0,
      positionsValue: 0.0,
      unrealizedPnL: 0.0,
      realizedPnL: 0.0,
      totalNAV: 1000000.0,
      currency: 'INR',
      isAuthoritativeLive: false,
      statusMessage: 'Paper Sandbox Ledger',
      lastSyncedAt: new Date().toISOString(),
    };
    this.balances.set(tradingAccountId, initial);
    return initial;
  }

  async getPositions(tradingAccountId: string): Promise<PortfolioHolding[]> {
    return this.positions.get(tradingAccountId) || [];
  }

  async placeOrder(req: OrderRequest): Promise<OrderResult> {
    // 1. Idempotency Check
    if (this.idempotencyStore.has(req.idempotencyKey)) {
      const existingOrderId = this.idempotencyStore.get(req.idempotencyKey)!;
      const existingOrder = this.orders.get(existingOrderId);
      if (existingOrder) {
        return {
          success: true,
          internalOrderId: existingOrderId,
          status: existingOrder.status,
          executionPrice: existingOrder.executionPrice,
          filledQuantity: existingOrder.filledQuantity,
          fees: existingOrder.fees,
          order: existingOrder,
          message: 'Idempotency key matched existing order. Re-submission avoided.',
        };
      }
    }

    this.orderCounter += 1;
    const internalOrderId = `#JMD-ORD-${Date.now()}-${this.orderCounter}`;
    this.idempotencyStore.set(req.idempotencyKey, internalOrderId);

    const price = req.orderType === 'LIMIT' && req.limitPrice ? req.limitPrice : (req.currentMarketPrice || 0);
    const gross = req.quantity * price;
    const gst = gross * 0.03;
    const fees = 150.0;
    const totalCost = gross + gst + fees;

    const balances = await this.getBalances(req.tradingAccountId);
    const userPositions = await this.getPositions(req.tradingAccountId);

    if (req.side === 'BUY') {
      if ((balances.availableBalance || 0) < totalCost) {
        const rejectedOrder: OrderAuditLog = {
          id: internalOrderId,
          internalOrderId,
          idempotencyKey: req.idempotencyKey,
          userId: req.userId,
          provider: 'PAPER',
          instrument: req.instrumentName,
          symbol: req.symbol,
          side: 'BUY',
          quantity: req.quantity,
          unit: req.unit,
          orderType: req.orderType,
          limitPrice: req.limitPrice,
          submittedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          status: 'REJECTED',
          rejectionReason: `Insufficient paper cash (Required: ₹${totalCost.toLocaleString('en-IN')})`,
          events: [
            { eventType: 'CREATED', toStatus: 'CREATED', timestamp: new Date().toISOString() },
            { eventType: 'REJECTED', toStatus: 'REJECTED', timestamp: new Date().toISOString(), details: 'Insufficient funds' },
          ],
        };
        this.orders.set(internalOrderId, rejectedOrder);
        return {
          success: false,
          internalOrderId,
          status: 'REJECTED',
          rejectionReason: rejectedOrder.rejectionReason,
          message: rejectedOrder.rejectionReason!,
          order: rejectedOrder,
        };
      }

      if (req.orderType === 'MARKET') {
        // Execute immediately
        const newBalance = (balances.availableBalance || 0) - totalCost;
        this.balances.set(req.tradingAccountId, {
          ...balances,
          availableBalance: newBalance,
          withdrawableBalance: newBalance,
          lastSyncedAt: new Date().toISOString(),
        });

        // Update Position
        const existingPosIdx = userPositions.findIndex((p) => p.metalId === req.instrumentId);
        if (existingPosIdx >= 0) {
          const pos = userPositions[existingPosIdx];
          const newQty = pos.quantity + req.quantity;
          const newInvested = pos.totalInvested + gross;
          const newAvgPrice = newInvested / newQty;
          userPositions[existingPosIdx] = {
            ...pos,
            quantity: newQty,
            totalInvested: newInvested,
            avgBuyPrice: newAvgPrice,
            currentPrice: price,
            currentValue: newQty * price,
            unrealizedPnL: (newQty * price) - newInvested,
            unrealizedPnLPercent: ((newQty * price - newInvested) / newInvested) * 100,
          };
        } else {
          userPositions.push({
            id: `pos-${Date.now()}-${this.orderCounter}`,
            metalId: req.instrumentId,
            metalName: req.instrumentName,
            symbol: req.symbol,
            unit: req.unit as any,
            quantity: req.quantity,
            avgBuyPrice: price,
            currentPrice: price,
            totalInvested: gross,
            currentValue: gross,
            unrealizedPnL: 0,
            unrealizedPnLPercent: 0,
            color: req.symbol === 'CU' ? '#B87333' : req.symbol === 'AU' ? '#F5B041' : '#3B82F6',
          });
        }
        this.positions.set(req.tradingAccountId, userPositions);

        const filledOrder: OrderAuditLog = {
          id: internalOrderId,
          internalOrderId,
          idempotencyKey: req.idempotencyKey,
          userId: req.userId,
          provider: 'PAPER',
          providerOrderId: `PAPER-FILL-${Date.now()}`,
          instrument: req.instrumentName,
          symbol: req.symbol,
          side: 'BUY',
          quantity: req.quantity,
          unit: req.unit,
          orderType: 'MARKET',
          submittedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          status: 'FILLED',
          executionPrice: price,
          filledQuantity: req.quantity,
          fees: gst + fees,
          events: [
            { eventType: 'CREATED', toStatus: 'CREATED', timestamp: new Date().toISOString() },
            { eventType: 'SUBMITTED', toStatus: 'SUBMITTED', timestamp: new Date().toISOString() },
            { eventType: 'FILLED', toStatus: 'FILLED', timestamp: new Date().toISOString(), details: `Executed @ ₹${price}` },
          ],
        };
        this.orders.set(internalOrderId, filledOrder);

        return {
          success: true,
          internalOrderId,
          providerOrderId: filledOrder.providerOrderId,
          status: 'FILLED',
          executionPrice: price,
          filledQuantity: req.quantity,
          fees: gst + fees,
          order: filledOrder,
          message: `Paper BUY order filled for ${req.quantity} ${req.unit} @ ₹${price}`,
        };
      } else {
        // Open Limit Order
        const openOrder: OrderAuditLog = {
          id: internalOrderId,
          internalOrderId,
          idempotencyKey: req.idempotencyKey,
          userId: req.userId,
          provider: 'PAPER',
          instrument: req.instrumentName,
          symbol: req.symbol,
          side: 'BUY',
          quantity: req.quantity,
          unit: req.unit,
          orderType: 'LIMIT',
          limitPrice: req.limitPrice,
          submittedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          status: 'OPEN',
          events: [
            { eventType: 'CREATED', toStatus: 'CREATED', timestamp: new Date().toISOString() },
            { eventType: 'OPEN', toStatus: 'OPEN', timestamp: new Date().toISOString(), details: `Open limit buy @ ₹${req.limitPrice}` },
          ],
        };
        this.orders.set(internalOrderId, openOrder);
        return {
          success: true,
          internalOrderId,
          status: 'OPEN',
          order: openOrder,
          message: `Paper limit BUY order opened @ ₹${req.limitPrice}`,
        };
      }
    } else {
      // SELL
      const existingPos = userPositions.find((p) => p.metalId === req.instrumentId);
      if (!existingPos || existingPos.quantity < req.quantity) {
        const rejectedOrder: OrderAuditLog = {
          id: internalOrderId,
          internalOrderId,
          idempotencyKey: req.idempotencyKey,
          userId: req.userId,
          provider: 'PAPER',
          instrument: req.instrumentName,
          symbol: req.symbol,
          side: 'SELL',
          quantity: req.quantity,
          unit: req.unit,
          orderType: req.orderType,
          submittedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          status: 'REJECTED',
          rejectionReason: `Insufficient holding (Owned: ${existingPos?.quantity || 0} ${req.unit})`,
          events: [
            { eventType: 'CREATED', toStatus: 'CREATED', timestamp: new Date().toISOString() },
            { eventType: 'REJECTED', toStatus: 'REJECTED', timestamp: new Date().toISOString() },
          ],
        };
        this.orders.set(internalOrderId, rejectedOrder);
        return {
          success: false,
          internalOrderId,
          status: 'REJECTED',
          rejectionReason: rejectedOrder.rejectionReason,
          message: rejectedOrder.rejectionReason!,
          order: rejectedOrder,
        };
      }

      if (req.orderType === 'MARKET') {
        const netProceeds = gross - gst - fees;
        const newBalance = (balances.availableBalance || 0) + netProceeds;
        this.balances.set(req.tradingAccountId, {
          ...balances,
          availableBalance: newBalance,
          withdrawableBalance: newBalance,
          lastSyncedAt: new Date().toISOString(),
        });

        // Update Position
        const remQty = existingPos.quantity - req.quantity;
        if (remQty <= 0) {
          this.positions.set(
            req.tradingAccountId,
            userPositions.filter((p) => p.metalId !== req.instrumentId)
          );
        } else {
          existingPos.quantity = remQty;
          existingPos.totalInvested = remQty * existingPos.avgBuyPrice;
          existingPos.currentValue = remQty * price;
          existingPos.unrealizedPnL = existingPos.currentValue - existingPos.totalInvested;
          this.positions.set(req.tradingAccountId, userPositions);
        }

        const filledOrder: OrderAuditLog = {
          id: internalOrderId,
          internalOrderId,
          idempotencyKey: req.idempotencyKey,
          userId: req.userId,
          provider: 'PAPER',
          providerOrderId: `PAPER-FILL-${Date.now()}`,
          instrument: req.instrumentName,
          symbol: req.symbol,
          side: 'SELL',
          quantity: req.quantity,
          unit: req.unit,
          orderType: 'MARKET',
          submittedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          status: 'FILLED',
          executionPrice: price,
          filledQuantity: req.quantity,
          fees: gst + fees,
          events: [
            { eventType: 'CREATED', toStatus: 'CREATED', timestamp: new Date().toISOString() },
            { eventType: 'FILLED', toStatus: 'FILLED', timestamp: new Date().toISOString() },
          ],
        };
        this.orders.set(internalOrderId, filledOrder);

        return {
          success: true,
          internalOrderId,
          providerOrderId: filledOrder.providerOrderId,
          status: 'FILLED',
          executionPrice: price,
          filledQuantity: req.quantity,
          fees: gst + fees,
          order: filledOrder,
          message: `Paper SELL order filled for ${req.quantity} ${req.unit} @ ₹${price}`,
        };
      } else {
        const openOrder: OrderAuditLog = {
          id: internalOrderId,
          internalOrderId,
          idempotencyKey: req.idempotencyKey,
          userId: req.userId,
          provider: 'PAPER',
          instrument: req.instrumentName,
          symbol: req.symbol,
          side: 'SELL',
          quantity: req.quantity,
          unit: req.unit,
          orderType: 'LIMIT',
          limitPrice: req.limitPrice,
          submittedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          status: 'OPEN',
          events: [
            { eventType: 'CREATED', toStatus: 'CREATED', timestamp: new Date().toISOString() },
            { eventType: 'OPEN', toStatus: 'OPEN', timestamp: new Date().toISOString() },
          ],
        };
        this.orders.set(internalOrderId, openOrder);
        return {
          success: true,
          internalOrderId,
          status: 'OPEN',
          order: openOrder,
          message: `Paper limit SELL order opened @ ₹${req.limitPrice}`,
        };
      }
    }
  }

  async getOrder(internalOrderId: string): Promise<OrderAuditLog | null> {
    return this.orders.get(internalOrderId) || null;
  }

  async cancelOrder(internalOrderId: string): Promise<{ success: boolean; message: string }> {
    const order = this.orders.get(internalOrderId);
    if (!order) return { success: false, message: 'Order not found' };
    if (order.status !== 'OPEN') {
      return { success: false, message: `Cannot cancel order with status ${order.status}` };
    }
    order.status = 'CANCELLED';
    order.updatedAt = new Date().toISOString();
    order.events?.push({
      eventType: 'CANCELLED',
      toStatus: 'CANCELLED',
      timestamp: new Date().toISOString(),
      details: 'Cancelled by user',
    });
    return { success: true, message: 'Order cancelled successfully' };
  }

  async getOrders(tradingAccountId: string): Promise<OrderAuditLog[]> {
    return Array.from(this.orders.values()).sort(
      (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );
  }

  async getTrades(tradingAccountId: string): Promise<any[]> {
    return Array.from(this.orders.values())
      .filter((o) => o.status === 'FILLED')
      .map((o) => ({
        id: o.providerOrderId || o.internalOrderId,
        orderId: o.internalOrderId,
        symbol: o.symbol,
        side: o.side,
        quantity: o.filledQuantity || o.quantity,
        price: o.executionPrice,
        timestamp: o.updatedAt,
      }));
  }
}

/**
 * LiveExecutionProvider
 * Production execution adapter for regulated brokers and clearing intermediaries.
 * Strictly verifies real broker credentials and does NOT fake executions or balances.
 */
export class LiveExecutionProvider implements ExecutionProvider {
  public name = 'Live Regulated Broker Execution Adapter';
  private providerName: string;
  private apiKey: string;
  private apiSecret: string;
  private baseUrl: string;
  private liveExecutionEnabled: boolean;

  constructor() {
    this.providerName = (process.env.EXECUTION_PROVIDER || '').trim();
    this.apiKey = (process.env.EXECUTION_API_KEY || '').trim();
    this.apiSecret = (process.env.EXECUTION_API_SECRET || '').trim();
    this.baseUrl = (process.env.EXECUTION_BASE_URL || '').trim();
    this.liveExecutionEnabled = process.env.LIVE_EXECUTION_ENABLED === 'true';
  }

  async getStatus(): Promise<ExecutionProviderStatus> {
    return {
      providerName: 'None (Provider-Specific Adapter Required)',
      liveExecutionEnabled: false,
      isConnected: false,
      requiresCredentials: true,
      missingEnvKeys: ['LIVE_PROVIDER_ADAPTER'],
      supportedInstruments: [],
      status: 'PROVIDER REQUIRED',
      message: 'LIVE TRADING = NOT AVAILABLE: Live broker execution requires a provider-specific adapter. Paper trading remains active.',
    };
  }

  private ensureLiveConnected() {
    throw new Error('LIVE_TRADING_NOT_AVAILABLE: No provider-specific live execution adapter is configured. Live broker orders are not available.');
  }

  async createTradingAccount(userId: string, params?: any): Promise<TradingAccount> {
    this.ensureLiveConnected();
    const res = await fetch(`${this.baseUrl}/v1/accounts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
        'X-API-Secret': this.apiSecret,
      },
      body: JSON.stringify({ userId, ...params }),
    });

    if (!res.ok) {
      throw new Error(`Failed to create trading account with provider: HTTP ${res.status}`);
    }

    const data = await res.json();
    return {
      id: data.id,
      userId,
      provider: 'LIVE_BROKER',
      providerAccountId: data.brokerAccountId,
      status: 'ACTIVE',
      currency: data.currency || 'INR',
      liveTradingEnabled: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  async getAccount(tradingAccountId: string): Promise<TradingAccount> {
    this.ensureLiveConnected();
    const res = await fetch(`${this.baseUrl}/v1/accounts/${tradingAccountId}`, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'X-API-Secret': this.apiSecret,
      },
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch live account details: HTTP ${res.status}`);
    }

    return await res.json();
  }

  async getBalances(tradingAccountId: string): Promise<AccountBalances> {
    const status = await this.getStatus();
    if (!status.isConnected) {
      return {
        availableBalance: null,
        usedMargin: null,
        withdrawableBalance: null,
        positionsValue: null,
        unrealizedPnL: null,
        realizedPnL: null,
        totalNAV: null,
        currency: 'INR',
        isAuthoritativeLive: false,
        statusMessage: 'DATA UNAVAILABLE — Broker adapter unconfigured',
        lastSyncedAt: new Date().toISOString(),
      };
    }

    const res = await fetch(`${this.baseUrl}/v1/accounts/${tradingAccountId}/balances`, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'X-API-Secret': this.apiSecret,
      },
    });

    if (!res.ok) {
      return {
        availableBalance: null,
        usedMargin: null,
        withdrawableBalance: null,
        positionsValue: null,
        unrealizedPnL: null,
        realizedPnL: null,
        totalNAV: null,
        currency: 'INR',
        isAuthoritativeLive: false,
        statusMessage: `DATA UNAVAILABLE — Broker response error (${res.status})`,
        lastSyncedAt: new Date().toISOString(),
      };
    }

    const data = await res.json();
    return {
      availableBalance: data.availableBalance,
      usedMargin: data.usedMargin,
      withdrawableBalance: data.withdrawableBalance,
      positionsValue: data.positionsValue,
      unrealizedPnL: data.unrealizedPnL,
      realizedPnL: data.realizedPnL,
      totalNAV: data.totalNAV,
      currency: data.currency || 'INR',
      isAuthoritativeLive: true,
      statusMessage: 'Live Authoritative Broker Ledger',
      lastSyncedAt: new Date().toISOString(),
    };
  }

  async getPositions(tradingAccountId: string): Promise<PortfolioHolding[]> {
    const status = await this.getStatus();
    if (!status.isConnected) {
      return [];
    }

    const res = await fetch(`${this.baseUrl}/v1/accounts/${tradingAccountId}/positions`, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'X-API-Secret': this.apiSecret,
      },
    });

    if (!res.ok) {
      return [];
    }

    return await res.json();
  }

  async placeOrder(req: OrderRequest): Promise<OrderResult> {
    this.ensureLiveConnected();

    const res = await fetch(`${this.baseUrl}/v1/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
        'X-API-Secret': this.apiSecret,
        'Idempotency-Key': req.idempotencyKey,
      },
      body: JSON.stringify({
        idempotencyKey: req.idempotencyKey,
        tradingAccountId: req.tradingAccountId,
        symbol: req.symbol,
        side: req.side,
        orderType: req.orderType,
        quantity: req.quantity,
        limitPrice: req.limitPrice,
      }),
    });

    if (!res.ok) {
      const errorJson = await res.json().catch(() => ({}));
      const reason = errorJson.message || `Live broker rejected order: HTTP ${res.status}`;
      return {
        success: false,
        internalOrderId: `ERR-${Date.now()}`,
        status: 'REJECTED',
        rejectionReason: reason,
        message: reason,
        order: {
          id: `ERR-${Date.now()}`,
          internalOrderId: `ERR-${Date.now()}`,
          idempotencyKey: req.idempotencyKey,
          userId: req.userId,
          provider: this.providerName,
          instrument: req.instrumentName,
          symbol: req.symbol,
          side: req.side,
          quantity: req.quantity,
          unit: req.unit,
          orderType: req.orderType,
          submittedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          status: 'REJECTED',
          rejectionReason: reason,
        },
      };
    }

    const brokerOrder = await res.json();
    return {
      success: true,
      internalOrderId: brokerOrder.clientOrderId || brokerOrder.id,
      providerOrderId: brokerOrder.id,
      status: brokerOrder.status, // CREATED, SUBMITTED, OPEN, FILLED, etc.
      executionPrice: brokerOrder.executionPrice,
      filledQuantity: brokerOrder.filledQuantity,
      fees: brokerOrder.fees,
      message: `Live order ${brokerOrder.status} by ${this.providerName}`,
      order: brokerOrder,
    };
  }

  async getOrder(internalOrderId: string): Promise<OrderAuditLog | null> {
    this.ensureLiveConnected();
    const res = await fetch(`${this.baseUrl}/v1/orders/${internalOrderId}`, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'X-API-Secret': this.apiSecret,
      },
    });

    if (!res.ok) return null;
    return await res.json();
  }

  async cancelOrder(internalOrderId: string): Promise<{ success: boolean; message: string }> {
    this.ensureLiveConnected();
    const res = await fetch(`${this.baseUrl}/v1/orders/${internalOrderId}/cancel`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'X-API-Secret': this.apiSecret,
      },
    });

    if (!res.ok) {
      return { success: false, message: `Cancellation failed: HTTP ${res.status}` };
    }

    const data = await res.json();
    return { success: true, message: data.message || 'Live order cancellation request submitted.' };
  }

  async getOrders(tradingAccountId: string): Promise<OrderAuditLog[]> {
    const status = await this.getStatus();
    if (!status.isConnected) return [];

    const res = await fetch(`${this.baseUrl}/v1/accounts/${tradingAccountId}/orders`, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'X-API-Secret': this.apiSecret,
      },
    });

    if (!res.ok) return [];
    return await res.json();
  }

  async getTrades(tradingAccountId: string): Promise<any[]> {
    const status = await this.getStatus();
    if (!status.isConnected) return [];

    const res = await fetch(`${this.baseUrl}/v1/accounts/${tradingAccountId}/trades`, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'X-API-Secret': this.apiSecret,
      },
    });

    if (!res.ok) return [];
    return await res.json();
  }
}
