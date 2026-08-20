import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/metal_model.dart';

final metalsListProvider = Provider<List<MetalItem>>((ref) {
  return const [
    MetalItem(
      id: 'copper',
      name: 'Copper Cathode Grade A',
      symbol: 'LME-CU',
      category: 'Industrial',
      price: 842.50,
      change: 12.80,
      changePercent: 1.54,
      unit: '₹/kg',
      high: 848.00,
      low: 829.10,
      open: 831.20,
      volume: 142850,
    ),
    MetalItem(
      id: 'gold',
      name: 'Gold 999 Fine',
      symbol: 'MCX-GOLD',
      category: 'Precious',
      price: 72450.00,
      change: -180.00,
      changePercent: -0.25,
      unit: '₹/10g',
      high: 72800.00,
      low: 72100.00,
      open: 72600.00,
      volume: 48900,
    ),
    MetalItem(
      id: 'silver',
      name: 'Silver 999 Spot',
      symbol: 'MCX-SILVER',
      category: 'Precious',
      price: 88400.00,
      change: 1250.00,
      changePercent: 1.43,
      unit: '₹/kg',
      high: 89100.00,
      low: 87200.00,
      open: 87400.00,
      volume: 91200,
    ),
    MetalItem(
      id: 'iron_ore',
      name: 'Iron Ore Pellets 62% Fe',
      symbol: 'IO-62P',
      category: 'Industrial',
      price: 114.20,
      change: -2.10,
      changePercent: -1.81,
      unit: '₹/MT',
      high: 117.00,
      low: 113.50,
      open: 116.30,
      volume: 210400,
    ),
    MetalItem(
      id: 'aluminium',
      name: 'Aluminium Ingot 99.7%',
      symbol: 'LME-AL',
      category: 'Industrial',
      price: 238.40,
      change: 3.10,
      changePercent: 1.32,
      unit: '₹/kg',
      high: 240.20,
      low: 235.00,
      open: 235.50,
      volume: 87600,
    ),
    MetalItem(
      id: 'nickel',
      name: 'Nickel Briquettes 99.8%',
      symbol: 'LME-NI',
      category: 'Industrial',
      price: 1685.00,
      change: 28.50,
      changePercent: 1.72,
      unit: '₹/kg',
      high: 1698.00,
      low: 1650.00,
      open: 1660.00,
      volume: 34100,
    ),
  ];
});

final selectedMetalIdProvider = StateProvider<String>((ref) => 'copper');

final holdingsProvider = Provider<List<PortfolioHolding>>((ref) {
  return const [
    PortfolioHolding(
      metalId: 'copper',
      quantity: 500,
      averageBuyPrice: 810.00,
      currentPrice: 842.50,
    ),
    PortfolioHolding(
      metalId: 'gold',
      quantity: 0.05,
      averageBuyPrice: 71000.00,
      currentPrice: 72450.00,
    ),
  ];
});
