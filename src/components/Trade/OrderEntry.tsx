import React, { useState, useEffect } from 'react';
import { useMetal } from '../../context/MetalContext';
import { MetalItem } from '../../types';
import { OrderConfirmationModal } from './OrderConfirmationModal';
import { Plus, Minus, Zap, Wallet, AlertCircle } from 'lucide-react';

interface OrderEntryProps {
  metal: MetalItem;
  isDark?: boolean;
}

export const OrderEntry: React.FC<OrderEntryProps> = ({ metal, isDark = false }) => {
  const { walletBalance, availableBalance, holdings, getAvailableHoldingQty, placeOrder } = useMetal();

  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT'>('MARKET');
  const [quantity, setQuantity] = useState<number>(100);
  const [limitPrice, setLimitPrice] = useState<number>(metal.price || 1400);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [lastExecutedOrder, setLastExecutedOrder] = useState<{
    id: string;
    side: 'BUY' | 'SELL';
    metalName: string;
    quantity: number;
    unit: string;
    price: number;
  } | null>(null);

  // Sync limit price default when metal changes or market price updates
  useEffect(() => {
    if (orderType === 'MARKET') {
      setLimitPrice(metal.price || 1400);
    }
  }, [metal.id, metal.price, orderType]);

  const holding = holdings.find((h) => h.metalId === metal.id);
  const totalHoldingQty = holding ? holding.quantity : 0;
  const availableHoldingQty = getAvailableHoldingQty(metal.id);

  const isUnavailable = metal.dataType === 'UNAVAILABLE' || metal.price == null;
  const currentPrice = isUnavailable ? 0 : (orderType === 'LIMIT' && limitPrice > 0 ? limitPrice : (metal.price || 0));
  const grossValue = quantity * currentPrice;
  const gstAmount = grossValue * 0.03;
  const exchangeCharges = 150;
  const totalCost = isUnavailable ? 0 : (side === 'BUY' ? grossValue + gstAmount + exchangeCharges : Math.max(0, grossValue - gstAmount - exchangeCharges));

  // Inline Validation
  const handleQuantityChange = (val: number) => {
    if (isUnavailable) return;
    setValidationError(null);
    if (isNaN(val) || val <= 0) {
      setQuantity(0);
      setValidationError('Quantity must be greater than zero.');
      return;
    }
    setQuantity(val);

    if (side === 'BUY') {
      const estTotal = val * currentPrice * 1.03 + 150;
      if (estTotal > availableBalance) {
        setValidationError(`Order total exceeds available cash (₹${availableBalance.toLocaleString('en-IN')}).`);
      }
    } else {
      if (val > availableHoldingQty) {
        setValidationError(`Order quantity exceeds available holding (${availableHoldingQty} ${metal.unit}${totalHoldingQty > availableHoldingQty ? `, ${totalHoldingQty - availableHoldingQty} reserved` : ''}).`);
      }
    }
  };

  const incrementQty = (amount: number) => {
    if (isUnavailable) return;
    handleQuantityChange(Math.max(1, quantity + amount));
  };

  const decrementQty = (amount: number) => {
    if (isUnavailable) return;
    handleQuantityChange(Math.max(1, quantity - amount));
  };

  const handleExecuteTrigger = () => {
    if (isUnavailable) {
      setValidationError('Live order execution is unavailable for this unlisted spot contract.');
      return;
    }

    if (quantity <= 0) {
      setValidationError('Please specify a valid trading quantity.');
      return;
    }

    if (side === 'BUY' && totalCost > availableBalance) {
      setValidationError(`Insufficient available wallet balance (Available: ₹${availableBalance.toLocaleString('en-IN')}).`);
      return;
    }

    if (side === 'SELL' && quantity > availableHoldingQty) {
      setValidationError(`Insufficient available holding balance. You have ${availableHoldingQty} ${metal.unit} available.`);
      return;
    }

    setValidationError(null);
    setIsConfirmOpen(true);
  };

  const handleFinalConfirm = () => {
    setIsConfirmOpen(false);
    const orderUnit = (metal.unit as 'kg' | 'tonne' | 'gram') || 'kg';

    const res = placeOrder({
      metal,
      side,
      orderType,
      quantity,
      unit: orderUnit,
      limitPrice: orderType === 'LIMIT' ? limitPrice : undefined,
    });

    if (res.success) {
      const refId = res.orderId || `#JMD-${Date.now()}`;
      setLastExecutedOrder({
        id: refId,
        side,
        metalName: metal.name,
        quantity,
        unit: metal.unit,
        price: currentPrice,
      });

      setTimeout(() => {
        setLastExecutedOrder(null);
      }, 7000);
    } else if (res.reason) {
      setValidationError(res.reason);
    }
  };

  return (
    <div className={`${
      isDark
        ? 'bg-[#131722] border-[#2A2E39] rounded-md p-3 sm:p-4 text-[#E0E3EB]'
        : 'bg-white border-[#E8E0D5] rounded-2xl p-4 sm:p-5 text-[#1F1915] shadow-2xs'
    } border space-y-3 font-sans h-full flex flex-col justify-between`}>
      
      <div className="space-y-3">
        {/* EXECUTION MODE BADGE */}
        <div className="flex items-center justify-between font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#FAF7F2] border border-[#E8E0D5]">
          <span className="font-extrabold text-[#8C5120] uppercase flex items-center gap-1">
            <Zap className="w-3 h-3 text-[#B87333]" />
            PAPER EXECUTION MODE
          </span>
          <span className="text-[#8C7A6B] font-bold">SIMULATED MATCHING</span>
        </div>

        {/* SIDE TABS: BUY / SELL */}
        <div className={`grid grid-cols-2 p-0.5 border rounded-md font-mono text-xs font-black ${
          isDark ? 'bg-[#1E222D] border-[#2A2E39]' : 'bg-[#FAF7F2] border-[#E8E0D5]'
        }`}>
          <button
            onClick={() => {
              setSide('BUY');
              setValidationError(null);
            }}
            className={`py-1.5 rounded transition-all text-center ${
              side === 'BUY'
                ? isDark ? 'bg-[#26a69a] text-white shadow-2xs' : 'bg-[#2E7D32] text-white shadow-xs'
                : isDark ? 'text-[#787B86] hover:text-white' : 'text-[#5C4E43] hover:text-[#1F1915]'
            }`}
          >
            BUY {metal.symbol}
          </button>

          <button
            onClick={() => {
              setSide('SELL');
              setValidationError(null);
            }}
            className={`py-1.5 rounded transition-all text-center ${
              side === 'SELL'
                ? isDark ? 'bg-[#ef5350] text-white shadow-2xs' : 'bg-[#C62828] text-white shadow-xs'
                : isDark ? 'text-[#787B86] hover:text-white' : 'text-[#5C4E43] hover:text-[#1F1915]'
            }`}
          >
            SELL {metal.symbol}
          </button>
        </div>

        {/* ORDER TYPE SELECTOR */}
        <div className={`flex items-center justify-between text-xs font-mono border-b pb-2.5 ${
          isDark ? 'border-[#2A2E39]' : 'border-[#F4EFE6]'
        }`}>
          <span className={`font-extrabold uppercase text-[10px] ${isDark ? 'text-[#787B86]' : 'text-[#8C7A6B]'}`}>ORDER TYPE</span>
          <div className={`flex gap-0.5 p-0.5 rounded border ${
            isDark ? 'bg-[#1E222D] border-[#2A2E39]' : 'bg-[#FAF7F2] border-[#E8E0D5]'
          }`}>
            <button
              onClick={() => setOrderType('MARKET')}
              className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold transition-colors ${
                orderType === 'MARKET'
                  ? isDark ? 'bg-[#2962FF] text-white' : 'bg-[#8C5120] text-white'
                  : isDark ? 'text-[#787B86] hover:text-white' : 'text-[#7A6A5C] hover:text-[#1F1915]'
              }`}
            >
              MARKET
            </button>
            <button
              onClick={() => setOrderType('LIMIT')}
              className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold transition-colors ${
                orderType === 'LIMIT'
                  ? isDark ? 'bg-[#2962FF] text-white' : 'bg-[#8C5120] text-white'
                  : isDark ? 'text-[#787B86] hover:text-white' : 'text-[#7A6A5C] hover:text-[#1F1915]'
              }`}
            >
              LIMIT
            </button>
          </div>
        </div>

        {/* LIMIT PRICE INPUT (IF LIMIT) */}
        {orderType === 'LIMIT' && (
          <div className="space-y-1 font-mono">
            <label className={`text-[10px] font-extrabold uppercase block ${isDark ? 'text-[#787B86]' : 'text-[#8C7A6B]'}`}>
              LIMIT PRICE (₹/{metal.unit})
            </label>
            <div className="relative">
              <span className={`absolute left-2.5 top-2 text-xs font-bold ${isDark ? 'text-[#787B86]' : 'text-[#8C7A6B]'}`}>₹</span>
              <input
                type="number"
                step="0.1"
                value={limitPrice}
                onChange={(e) => setLimitPrice(parseFloat(e.target.value) || 0)}
                className={`w-full border rounded pl-6 pr-2 py-1.5 text-xs font-black focus:outline-none ${
                  isDark
                    ? 'bg-[#1E222D] border-[#2A2E39] text-white focus:border-[#2962FF]'
                    : 'bg-[#FAF7F2] border-[#E8E0D5] text-[#1F1915] focus:border-[#B87333]'
                }`}
              />
            </div>
          </div>
        )}

        {/* QUANTITY INPUT */}
        <div className="space-y-1 font-mono">
          <div className={`flex justify-between items-center text-[10px] font-extrabold uppercase ${isDark ? 'text-[#787B86]' : 'text-[#8C7A6B]'}`}>
            <span>QUANTITY ({metal.unit.toUpperCase()})</span>
            <span>
              {side === 'BUY'
                ? `Available: ₹${availableBalance.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
                : `Available: ${availableHoldingQty} ${metal.unit}`}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => decrementQty(25)}
              className={`p-2 rounded border transition-colors ${
                isDark
                  ? 'bg-[#1E222D] border-[#2A2E39] text-white hover:bg-[#2A2E39]'
                  : 'bg-[#FAF7F2] border-[#E8E0D5] text-[#1F1915] hover:bg-[#EFE6DB]'
              }`}
              title="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>

            <div className="relative flex-1">
              <input
                type="number"
                value={quantity || ''}
                onChange={(e) => handleQuantityChange(parseFloat(e.target.value) || 0)}
                className={`w-full border rounded px-2 py-1.5 text-xs font-black focus:outline-none text-center ${
                  isDark
                    ? 'bg-[#1E222D] border-[#2A2E39] text-white focus:border-[#2962FF]'
                    : 'bg-[#FAF7F2] border-[#E8E0D5] text-[#1F1915] focus:border-[#B87333]'
                }`}
                placeholder="0"
              />
              <span className={`absolute right-2.5 top-2 text-[10px] font-bold pointer-events-none ${isDark ? 'text-[#787B86]' : 'text-[#8C7A6B]'}`}>
                {metal.unit}
              </span>
            </div>

            <button
              onClick={() => incrementQty(25)}
              className={`p-2 rounded border transition-colors ${
                isDark
                  ? 'bg-[#1E222D] border-[#2A2E39] text-white hover:bg-[#2A2E39]'
                  : 'bg-[#FAF7F2] border-[#E8E0D5] text-[#1F1915] hover:bg-[#EFE6DB]'
              }`}
              title="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* QUICK QUANTITY PILLS */}
          <div className="grid grid-cols-4 gap-1 pt-0.5">
            {[25, 100, 250, 500].map((preset) => (
              <button
                key={preset}
                onClick={() => handleQuantityChange(preset)}
                className={`py-0.5 rounded border text-[10px] font-bold transition-colors ${
                  isDark
                    ? 'bg-[#1E222D] border-[#2A2E39] text-[#2962FF] hover:bg-[#2A2E39]'
                    : 'bg-[#FAF7F2] border-[#E8E0D5] text-[#8C5120] hover:bg-[#EFE6DB]'
                }`}
              >
                +{preset} {metal.unit}
              </button>
            ))}
          </div>
        </div>

        {/* LIVE FINANCIAL CALCULATION BREAKDOWN */}
        <div className={`space-y-1 font-mono text-[11px] p-2.5 rounded border ${
          isDark ? 'bg-[#181C27] border-[#2A2E39]' : 'bg-[#FAF7F2] border-[#E8E0D5]'
        }`}>
          <div className={`flex justify-between ${isDark ? 'text-[#787B86]' : 'text-[#8C7A6B]'}`}>
            <span>Est. Price</span>
            <span className={`font-bold ${isDark ? 'text-white' : 'text-[#1F1915]'}`}>
              ₹{currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}/{metal.unit}
            </span>
          </div>

          <div className={`flex justify-between ${isDark ? 'text-[#787B86]' : 'text-[#8C7A6B]'}`}>
            <span>Gross Value</span>
            <span className={`font-bold ${isDark ? 'text-white' : 'text-[#1F1915]'}`}>
              ₹{grossValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>

          <div className={`flex justify-between ${isDark ? 'text-[#787B86]' : 'text-[#8C7A6B]'}`}>
            <span>Taxes & Fees</span>
            <span className={`font-bold ${isDark ? 'text-white' : 'text-[#1F1915]'}`}>
              ₹{(gstAmount + exchangeCharges).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>

          <div className={`flex justify-between pt-1 border-t text-xs font-black ${
            isDark ? 'border-[#2A2E39] text-white' : 'border-[#E5D7C5] text-[#1F1915]'
          }`}>
            <span>Net Total</span>
            <span className={side === 'BUY' ? isDark ? 'text-[#26a69a]' : 'text-[#8C5120]' : 'text-[#ef5350]'}>
              ₹{totalCost.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        {/* VALIDATION ERROR BANNER */}
        {validationError && (
          <div className={`p-2 rounded border flex items-center gap-2 text-xs font-bold ${
            isDark
              ? 'bg-[#ef5350]/15 border-[#ef5350]/40 text-[#ef5350]'
              : 'bg-[#FFEBEE] border-[#FFCDD2] text-[#C62828]'
          }`}>
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* SUCCESS CONFIRMATION BANNER */}
        {lastExecutedOrder && (
          <div className={`p-2 rounded border text-xs space-y-1 animate-in fade-in duration-200 ${
            isDark
              ? 'bg-[#26a69a]/15 border-[#26a69a]/40 text-white'
              : 'bg-[#E8F5E9] border-[#C8E6C9] text-[#1F1915]'
          }`}>
            <div className={`flex items-center justify-between font-black font-mono ${isDark ? 'text-[#26a69a]' : 'text-[#2E7D32]'}`}>
              <span>ORDER PLACED SUCCESSFULLY</span>
              <span>{lastExecutedOrder.id}</span>
            </div>
            <p className="font-medium font-sans text-[11px]">
              {lastExecutedOrder.side} • {lastExecutedOrder.quantity} {lastExecutedOrder.unit} of {lastExecutedOrder.metalName} @ ₹{(lastExecutedOrder.price || 0).toFixed(2)}/{lastExecutedOrder.unit}
            </p>
          </div>
        )}
      </div>

      {/* EXECUTION ACTION BUTTON */}
      <div className="pt-2">
        <button
          onClick={handleExecuteTrigger}
          disabled={isUnavailable}
          className={`w-full py-2.5 px-3 rounded font-black text-xs text-white transition-all flex items-center justify-center gap-1.5 ${
            isUnavailable
              ? 'bg-gray-400 cursor-not-allowed opacity-70'
              : side === 'BUY'
              ? 'bg-[#26a69a] hover:bg-[#22897e] active:scale-[0.99]'
              : 'bg-[#ef5350] hover:bg-[#d94441] active:scale-[0.99]'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>
            {isUnavailable
              ? 'MARKET UNAVAILABLE'
              : side === 'BUY'
              ? `BUY ${metal.symbol}`
              : `SELL ${metal.symbol}`}
          </span>
        </button>
      </div>

      {/* CONFIRMATION MODAL */}
      <OrderConfirmationModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleFinalConfirm}
        metal={metal}
        side={side}
        orderType={orderType}
        quantity={quantity}
        pricePerUnit={currentPrice}
        availableBalance={availableBalance}
        holdingQuantity={availableHoldingQty}
      />

    </div>
  );
};
