/**
 * Published educational conversion factors for the Environmental Impact Calculator
 * across all 11 EcoVision AI taxonomy categories.
 *
 * All figures represent approximate lifecycle estimates when a clean, sorted material
 * stream is actually recovered via specialized recycling, composting, or WEEE/HHW
 * processing rather than landfilled.
 *
 * Primary Sources:
 *  - U.S. EPA Waste Reduction Model (WARM v15/v16)
 *  - U.S. EPA Advancing Sustainable Materials Management Fact Sheets
 *  - Glass Packaging Institute / Aluminum Association / Call2Recycle & WEEE benchmarks
 */
export const IMPACT_FACTORS = {
  cardboard: {
    name: "Cardboard",
    recoveryRateEstimate: 0.9,
    co2eKgPerKg: 3.12,
    energyKwhPerKg: 3.9,
    waterLitersPerKg: 26.0,
    sourceNote: "U.S. EPA WARM (Corrugated Containers recycled vs. landfilled)",
    methodology:
      "Models avoided landfill methane and displaced virgin kraft pulp production when clean, dry corrugated cardboard is repulped.",
  },
  glass: {
    name: "Glass",
    recoveryRateEstimate: 0.85,
    co2eKgPerKg: 0.31,
    energyKwhPerKg: 0.78,
    waterLitersPerKg: 1.5,
    sourceNote: "U.S. EPA WARM & Glass Packaging Institute (Container Glass)",
    methodology:
      "Reflects furnace fuel savings and reduced carbonate decomposition CO2 when crushed cullet substitutes virgin sand, soda ash, and limestone.",
  },
  metal: {
    name: "Metal",
    recoveryRateEstimate: 0.92,
    co2eKgPerKg: 4.9,
    energyKwhPerKg: 11.4,
    waterLitersPerKg: 18.0,
    sourceNote: "U.S. EPA WARM & Aluminum Association (Blended Aluminum/Steel Cans)",
    methodology:
      "Conservative blended estimate across aluminum beverage cans and tin-plated steel cans; pure aluminum yields higher smelting energy savings than steel.",
  },
  paper: {
    name: "Paper",
    recoveryRateEstimate: 0.88,
    co2eKgPerKg: 2.85,
    energyKwhPerKg: 4.1,
    waterLitersPerKg: 24.0,
    sourceNote: "U.S. EPA WARM (Mixed Paper / Office Paper recycled vs. landfilled)",
    methodology:
      "Accounts for avoided landfill organic decomposition and lower pulping energy when clean dry fibers substitute virgin wood pulp.",
  },
  plastic: {
    name: "Plastic",
    recoveryRateEstimate: 0.8,
    co2eKgPerKg: 1.55,
    energyKwhPerKg: 5.8,
    waterLitersPerKg: 12.0,
    sourceNote: "U.S. EPA WARM (Blended PET & HDPE Rigid Containers)",
    methodology:
      "Models displaced virgin petrochemical resin manufacturing for clean, sorted rigid PET (#1) and HDPE (#2) containers.",
  },
  trash: {
    name: "Trash / Other",
    recoveryRateEstimate: 0.0,
    co2eKgPerKg: 0.0,
    energyKwhPerKg: 0.0,
    waterLitersPerKg: 0.0,
    sourceNote: "Residual Waste Baseline (No Direct Material Recovery Credit)",
    methodology:
      "Residual or contaminated mixed waste is generally routed to landfill or incineration without material recycling credits. Proper separation protects clean recycling streams from contamination.",
  },
  organic: {
    name: "Organic Waste",
    recoveryRateEstimate: 0.85,
    co2eKgPerKg: 0.62,
    energyKwhPerKg: 0.25,
    waterLitersPerKg: 4.5,
    sourceNote: "U.S. EPA WARM (Food Waste & Yard Trimmings Composted vs. Landfilled)",
    methodology:
      "Conservative aerobic composting benchmark reflecting avoided anaerobic landfill methane and displaced synthetic soil conditioner inputs.",
  },
  e_waste: {
    name: "E-Waste",
    recoveryRateEstimate: 0.75,
    co2eKgPerKg: 3.4,
    energyKwhPerKg: 8.5,
    waterLitersPerKg: 30.0,
    sourceNote: "U.S. EPA WARM & WEEE Metals/PCBs Recovery Benchmarks",
    methodology:
      "Conservative midpoint reflecting copper, steel, aluminum, and precious-metal recovery vs. primary ore extraction while safely isolating lead and brominated plastics.",
  },
  textile: {
    name: "Textile Waste",
    recoveryRateEstimate: 0.78,
    co2eKgPerKg: 2.4,
    energyKwhPerKg: 6.2,
    waterLitersPerKg: 45.0,
    sourceNote: "U.S. EPA WARM (Carpets / Clothing Fiber Reuse & Mechanical Recycling)",
    methodology:
      "Models blended garment reuse and mechanical fiber recovery displacing virgin cotton irrigation and synthetic polyester spinning.",
  },
  battery: {
    name: "Battery Waste",
    recoveryRateEstimate: 0.7,
    co2eKgPerKg: 1.85,
    energyKwhPerKg: 4.4,
    waterLitersPerKg: 14.0,
    sourceNote: "Hazardous Cell HHW Diversion & Mineral Recovery Benchmark",
    methodology:
      "Primary value is preventing compactor thermal-runaway fires and heavy-metal groundwater leaching alongside hydrometallurgical recovery of zinc, nickel, cobalt, and lithium.",
  },
  rubber: {
    name: "Rubber Waste",
    recoveryRateEstimate: 0.82,
    co2eKgPerKg: 1.4,
    energyKwhPerKg: 3.1,
    waterLitersPerKg: 8.0,
    sourceNote: "U.S. EPA WARM (Scrap Tires Recycled to Crumb / Tire-Derived Products)",
    methodology:
      "Models steel belting recovery and vulcanized crumb rubber substituting virgin elastomer and asphalt binder inputs.",
  },
};

export const IMPACT_ASSUMPTIONS = [
  "Estimates apply only if the physical item is clean, locally accepted, and actually processed by a recycling, composting, or certified WEEE/HHW facility—image classification alone does not guarantee disposal.",
  "Blended factors are used for Metal, Plastic, E-Waste, and Battery chemistries because an external photo cannot determine exact alloy, resin grade, or internal cell chemistry.",
  "Moisture, food contamination, and MRF sorting losses reduce real-world recovered tonnage; default recovery efficiency multipliers (70%–92%, 0% for residual trash) are applied.",
  "Five expanded streams (Organic, E-Waste, Textile, Battery, Rubber) are active in Impact Calculator and Knowledge Centre immediately while automated AI detection awaits verified V2 training.",
];
