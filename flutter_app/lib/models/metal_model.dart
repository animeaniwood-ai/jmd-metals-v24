class MetalItem {
  final String id;
  final String name;
  final String symbol;
  final String category;
  final double price;
  final double change;
  final double changePercent;
  final String unit;
  final double high;
  final double low;
  final double open;
  final double volume;

  const MetalItem({
    required this.id,
    required this.name,
    required this.symbol,
    required this.category,
    required this.price,
    required this.change,
    required this.changePercent,
    required this.unit,
    required this.high,
    required this.low,
    required this.open,
    required this.volume,
  });
}

class PortfolioHolding {
  final String metalId;
  final double quantity;
  final double averageBuyPrice;
  final double currentPrice;

  const PortfolioHolding({
    required this.metalId,
    required this.quantity,
    required this.averageBuyPrice,
    required this.currentPrice,
  });

  double get totalInvested => quantity * averageBuyPrice;
  double get currentValue => quantity * currentPrice;
  double get profitLoss => currentValue - totalInvested;
  double get returnPercent => totalInvested > 0 ? (profitLoss / totalInvested) * 100 : 0;
}
