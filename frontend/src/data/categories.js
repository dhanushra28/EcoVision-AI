/**
 * Centralized 11-category waste taxonomy aligned 1:1 with `ml/src/v2/taxonomy.py`.
 *
 * Categories 0-5 are actively served by the trained V1 MobileNetV3 model.
 * Categories 6-10 (`organic`, `e_waste`, `textile`, `battery`, `rubber`) are part
 * of the EcoVision 11-category knowledge, analytics, history, and V2 pipeline
 * and remain clearly flagged as awaiting trained V2 model support until V2 is verified.
 */
export const WASTE_CATEGORIES = [
  {
    id: "cardboard",
    index: 0,
    name: "Cardboard",
    shortName: "Cardboard",
    stream: "Corrugated Fiber",
    trainedInV1: true,
    hazardous: false,
    summary:
      "Multi-layered corrugated shipping boxes and rigid paperboard packaging made from wood pulp fibers.",
    guidance:
      "Flatten boxes to save bin volume, remove excess plastic tape or foam inserts, and keep dry before recycling.",
    disposalInstructions:
      "Place clean, flattened corrugated cardboard into the dry paper/cardboard recycling stream. Soiled or grease-soaked boxes (such as heavily stained pizza bottoms) belong in residual waste or local compost if accepted.",
    exampleItems: [
      "Shipping & parcel delivery boxes",
      "Clean appliance cartons",
      "Cereal & dry-food paperboard boxes",
      "Corrugated protective dividers",
    ],
    identificationTips: [
      "Look for a fluted (wavy) middle layer sandwiched between two flat linerboards.",
      "Rigid brown kraft surface that tears cleanly with visible fibrous edges.",
      "Lighter brown or white-coated outer layer without metallic foil backing.",
    ],
    recyclableItems: [
      "Clean shipping cartons and moving boxes",
      "Cereal, pasta, and shoe boxes (paperboard)",
      "Paper towel and tissue inner tubes",
      "Clean pizza box lids (torn free of grease)",
    ],
    nonRecyclableItems: [
      "Oil- or cheese-saturated pizza box bottoms",
      "Wax-coated produce boxes",
      "Wet, moldy, or paint-stained cardboard",
      "Plastic-laminated liquid cartons unless locally accepted",
    ],
    preparationSteps: [
      "Empty all packing peanuts, bubble wrap, and plastic air pillows.",
      "Break down seams and flatten boxes completely.",
      "Peel off large strips of heavy packing tape when practical.",
      "Store indoors or under cover so rain does not weaken fibers.",
    ],
    recyclingMethods:
      "Collected cardboard is baled at Materials Recovery Facilities (MRFs), repulped in water to separate fibers from adhesives and staples, screened, pressed into sheets, and remanufactured into new containerboard.",
    environmentalBenefits: [
      "Recovers wood fibers that can typically be repulped 5 to 7 times before fiber length shortens.",
      "Reduces demand for virgin timber harvesting and pulping energy compared with virgin kraft production.",
      "Diverts bulky organic fiber from landfills where anaerobic decay produces methane.",
    ],
    accentHex: "#D97706",
    badgeClass:
      "bg-amber-950/50 text-amber-200 border-amber-800/70",
    dotClass: "bg-amber-500",
  },
  {
    id: "glass",
    index: 1,
    name: "Glass",
    shortName: "Glass",
    stream: "Cullet Recovery",
    trainedInV1: true,
    hazardous: false,
    summary:
      "Rigid silica-based food and beverage jars and bottles that can be remelted repeatedly without losing structural purity.",
    guidance:
      "Empty and rinse bottles and jars, remove metal or plastic caps if requested locally, and avoid mixing in ceramics or window glass.",
    disposalInstructions:
      "Place clean container glass (bottles and jars) in glass recycling bins or curbside co-mingled carts. Never place broken window panes, drinking glasses, or Pyrex bakeware into container glass bins.",
    exampleItems: [
      "Beverage bottles (clear, green, amber)",
      "Pasta sauce and condiment jars",
      "Olive oil and vinegar bottles",
      "Glass cosmetic containers (emptied)",
    ],
    identificationTips: [
      "Heavy, rigid, non-flexible container with smooth translucent or tinted walls.",
      "Distinctive ring or clink when tapped gently compared with clear plastic.",
      "Molded seam lines and thick base punt typical of container glass.",
    ],
    recyclableItems: [
      "Clear, green, and brown beverage bottles",
      "Food jars (jam, pickle, sauce, baby food)",
      "Clean glass oil and condiment bottles",
    ],
    nonRecyclableItems: [
      "Window panes, mirrors, and tempered glass",
      "Heat-resistant cookware (Pyrex, borosilicate)",
      "Ceramic mugs, porcelain, and crystal glassware",
      "Incandescent or fluorescent light bulbs",
    ],
    preparationSteps: [
      "Empty liquid or food residue and give a quick rinse.",
      "Remove metal lids or corks (recycle metal lids separately if large enough).",
      "Keep paper labels on—furnace temperatures burn off adhesives cleanly.",
      "Do not intentionally shatter glass before curbside collection.",
    ],
    recyclingMethods:
      "Glass is separated by optical color sorters, crushed into cullet, magnetically cleaned of stray caps, and melted in glass furnaces alongside soda ash and sand to form new bottles and jars.",
    environmentalBenefits: [
      "Container glass is infinitely recyclable in closed-loop bottle-to-bottle manufacturing.",
      "Adding crushed cullet lowers furnace melting temperatures, reducing energy demand and process CO2 emissions.",
      "Replaces quarried virgin silica sand, limestone, and soda ash.",
    ],
    accentHex: "#0D9488",
    badgeClass:
      "bg-teal-950/50 text-teal-200 border-teal-800/70",
    dotClass: "bg-teal-500",
  },
  {
    id: "metal",
    index: 2,
    name: "Metal",
    shortName: "Metal",
    stream: "Ferrous & Aluminum",
    trainedInV1: true,
    hazardous: false,
    summary:
      "Aluminum beverage cans, steel food tins, and clean metal packaging recovered via magnetic and eddy-current sorting.",
    guidance:
      "Empty and lightly rinse cans and clean foil trays; keep aerosol cans completely empty and keep electronics/batteries separate.",
    disposalInstructions:
      "Place empty aluminum and tin-plated steel cans in your metal/single-stream recycling bin. Scrap electronics and household batteries belong in dedicated E-Waste or Battery drop-offs.",
    exampleItems: [
      "Aluminum soda and sparkling water cans",
      "Steel soup, bean, and pet-food tins",
      "Clean aluminum foil and pie trays",
      "Metal jar lids and bottle caps",
    ],
    identificationTips: [
      "Reflective metallic sheen with rolled rim seams or pull-tabs.",
      "Aluminum cans are lightweight and non-magnetic; steel food cans are heavier, ribbed, and magnetic.",
      "Retains a bend or dent rather than springing back like plastic.",
    ],
    recyclableItems: [
      "Aluminum drink cans",
      "Tin/steel food and vegetable cans",
      "Clean bundled aluminum foil (balled to fist size)",
      "Empty metal jar lids",
    ],
    nonRecyclableItems: [
      "Pressurized propane cylinders or half-full paint cans",
      "Batteries and circuit boards (classify under Battery Waste / E-Waste)",
      "Sharp scrap blades or medical sharps",
      "Foil-lined chip bags (multi-layer plastic/metal laminate)",
    ],
    preparationSteps: [
      "Drain liquids and rinse food tins to prevent odor and pest contamination.",
      "Tuck detached sharp steel lids inside the can and pinch the top slightly, or check local rules.",
      "Ball clean aluminum foil to at least golf-ball size so optical/eddy sorters capture it.",
    ],
    recyclingMethods:
      "Ferrous steel is extracted via overhead magnets while non-ferrous aluminum is ejected by eddy-current separators. Metals are shredded, de-coated, melted in furnaces, and cast into ingots for new cans and sheet metal.",
    environmentalBenefits: [
      "Recycled aluminum requires roughly 95% less energy than primary bauxite-to-aluminum smelting.",
      "Steel and aluminum can be recycled repeatedly without degrading alloy strength.",
      "Reduces open-pit bauxite and iron ore mining impacts.",
    ],
    accentHex: "#64748B",
    badgeClass:
      "bg-slate-800/70 text-slate-200 border-slate-700",
    dotClass: "bg-slate-400",
  },
  {
    id: "paper",
    index: 3,
    name: "Paper",
    shortName: "Paper",
    stream: "Dry Fiber Stream",
    trainedInV1: true,
    hazardous: false,
    summary:
      "Office sheets, newspapers, magazines, envelopes, and printed paper products processed into recycled pulp.",
    guidance:
      "Keep paper clean, dry, and flat. Avoid contaminating recycling bins with wet tissues, greasy napkins, or thermal receipts.",
    disposalInstructions:
      "Recycle clean office paper, mail, magazines, and newspapers in the dry paper stream. Place soiled tissues and grease-soaked paper in compost (where permitted) or general residual waste.",
    exampleItems: [
      "Printer and notebook paper",
      "Newspapers and glossy magazines",
      "Envelopes and flyers",
      "Clean kraft paper bags",
    ],
    identificationTips: [
      "Thin, flexible sheet material without corrugated flutes.",
      "Matte or lightly coated printed surface that creases sharply.",
      "Translucent fiber grain visible when torn.",
    ],
    recyclableItems: [
      "White and colored office paper",
      "Newspapers, catalogs, and magazines",
      "Junk mail, brochures, and paperback books",
      "Clean kraft paper shopping bags",
    ],
    nonRecyclableItems: [
      "Used paper towels, tissues, and napkins",
      "Grease-stained food wrappers and parchment paper",
      "Thermal cash-register receipts (BPA/BPS coated)",
      "Plastic-laminated certificates or photos",
    ],
    preparationSteps: [
      "Keep paper away from food waste and liquids.",
      "Place shredded paper inside a sealed paper bag if your municipality accepts shreds.",
      "Normal staples can remain; remove large plastic binders or spiral coils.",
    ],
    recyclingMethods:
      "Paper is sorted by grade, pulped with water and mild de-inking surfactants, screened to remove staples and coatings, washed, and rolled onto heated cylinders to produce recycled newsprint or office sheets.",
    environmentalBenefits: [
      "Saves trees and preserves forest carbon sinks compared with virgin wood pulp.",
      "Reduces water and chemical bleaching consumption in pulp mills.",
      "Prevents methane generation from decomposing paper in landfills.",
    ],
    accentHex: "#0EA5E9",
    badgeClass:
      "bg-sky-950/50 text-sky-200 border-sky-800/70",
    dotClass: "bg-sky-500",
  },
  {
    id: "plastic",
    index: 4,
    name: "Plastic",
    shortName: "Plastic",
    stream: "Recyclable Polymers",
    trainedInV1: true,
    hazardous: false,
    summary:
      "Rigid thermoplastic bottles, jugs, and containers (primarily PET #1, HDPE #2, PP #5) distinct from vulcanized rubber elastomers.",
    guidance:
      "Empty and rinse rigid containers, re-attach plastic caps if locally advised, and take clean plastic film/bags to dedicated store drop-offs.",
    disposalInstructions:
      "Check the resin triangle (#1 PET, #2 HDPE, #5 PP are most widely accepted) and place clean rigid containers into plastic recycling. Do not mix vulcanized rubber items or electronics housings into clean bottle streams.",
    exampleItems: [
      "PET (#1) water and soda bottles",
      "HDPE (#2) milk jugs and detergent bottles",
      "PP (#5) yogurt tubs and takeout containers",
      "Rigid clamshell fruit punnets",
    ],
    identificationTips: [
      "Lightweight, smooth thermoplastic with molded neck threads or seam.",
      "Stamped resin identification number (#1–#7) inside a chasing-arrows triangle.",
      "Rigid or crinkly polymer surface rather than heavy matte vulcanized rubber.",
    ],
    recyclableItems: [
      "#1 PET beverage bottles and clear food jars",
      "#2 HDPE milk jugs, shampoo, and detergent bottles",
      "#5 PP yogurt cups, butter tubs, and bottle caps",
    ],
    nonRecyclableItems: [
      "Plastic grocery bags & stretchy film (use retail drop-off bins)",
      "Expanded polystyrene foam (#6 EPS)",
      "Multi-layer snack bags, chip packets, and pouches",
      "Rubber tyres, gaskets, and elastomer hoses (classify under Rubber Waste)",
    ],
    preparationSteps: [
      "Empty liquids and give food containers a quick scrape or rinse.",
      "Keep bottle caps screwed onto empty bottles so small caps are captured at the MRF.",
      "Never bag curbside recyclables inside plastic trash liners unless instructed.",
    ],
    recyclingMethods:
      "Near-infrared (NIR) optical scanners sort rigid plastics by polymer resin (#1 PET, #2 HDPE, #5 PP). Sorted bales are washed, shredded into flake, sink-float separated, and pelletized for new products.",
    environmentalBenefits: [
      "Recovers petrochemical polymers that otherwise persist for centuries in soil and waterways.",
      "Displaces virgin fossil-fuel feedstocks used to manufacture new PET and HDPE resin.",
      "Reduces microplastic shedding from degraded surface litter.",
    ],
    accentHex: "#10B981",
    badgeClass:
      "bg-emerald-950/50 text-emerald-200 border-emerald-800/70",
    dotClass: "bg-emerald-500",
  },
  {
    id: "trash",
    index: 5,
    name: "Trash / Other",
    shortName: "Trash / Other",
    stream: "Residual Waste",
    trainedInV1: true,
    hazardous: false,
    summary:
      "Non-recyclable, multi-material laminated wrappers, Styrofoam, and contaminated residual items outside recoverable streams.",
    guidance:
      "Route non-recyclable composites and soiled disposables to general residual waste to prevent contaminating clean recycling bales.",
    disposalInstructions:
      "Dispose of multi-layer wrappers, polystyrene foam, and food-soiled paper in general residual waste. Never place batteries or electronics in general trash.",
    exampleItems: [
      "Foil-lined snack bags & candy wrappers",
      "Polystyrene foam cups & packing peanuts",
      "Mixed-material or food-soiled disposables",
      "Cigarette butts and blister packs",
    ],
    identificationTips: [
      "Combined plastic-foil or plastic-paper laminates that cannot be separated.",
      "Brittle expanded foam, contaminated wipes, or unlabeled composites.",
      "Does not belong to specialized E-Waste, Battery, Organic, Textile, or Rubber streams.",
    ],
    recyclableItems: [
      "Always inspect sleeves or outer cartons first—clean cardboard sleeves can be separated and recycled.",
    ],
    nonRecyclableItems: [
      "Chip bags, foil pouches, and blister packs",
      "Styrofoam (#6 EPS) peanuts and trays",
      "Diapers, pet waste, and hygiene products",
      "Batteries and electronics (must go to dedicated hazardous/WEEE drop-offs)",
    ],
    preparationSteps: [
      "Detach any clean paper or cardboard outer packaging before discarding inner liners.",
      "Bag loose lightweight trash securely so it does not escape during collection.",
      "Screen for concealed batteries or cables before throwing electronics-adjacent waste away.",
    ],
    recyclingMethods:
      "Residual waste cannot be economically separated into pure mono-materials at standard MRFs and is routed to engineered sanitary landfills or waste-to-energy facilities.",
    environmentalBenefits: [
      "Keeping residual items out of recycling bins prevents wish-cycling contamination of clean bales.",
      "Encourages upstream shift toward mono-material or reusable packaging.",
    ],
    accentHex: "#E11D48",
    badgeClass:
      "bg-rose-950/50 text-rose-200 border-rose-800/70",
    dotClass: "bg-rose-500",
  },
  {
    id: "organic",
    index: 6,
    name: "Organic Waste",
    shortName: "Organic",
    stream: "Compost & Bio-Digestion",
    trainedInV1: false,
    hazardous: false,
    summary:
      "Biodegradable kitchen food scraps, fruit and vegetable peels, cooked leftovers, coffee grounds, and green yard vegetation.",
    guidance:
      "Separate organic food scraps from plastic wrappers and stickers; compost at home or place in municipal green-organics bins.",
    disposalInstructions:
      "Place bare fruit/vegetable peels, coffee grounds, eggshells, and food scraps into backyard compost or municipal green-waste collection. Remove produce PLU stickers and plastic packaging first; keep meat/dairy out of cool home piles unless municipal industrial composting accepts them.",
    exampleItems: [
      "Banana, citrus, and vegetable peels",
      "Leftover cooked food & bread scraps",
      "Coffee grounds, tea leaves, and yard trimmings",
      "Fruit cores and bruised produce",
    ],
    identificationTips: [
      "Moist, cellular plant or food matter showing natural peel, seed, or leaf textures.",
      "Subject to rapid enzymatic browning or organic decay.",
      "Distinct from grease-stained synthetic or foil food wrappers.",
    ],
    recyclableItems: [
      "Raw fruit and vegetable scraps (municipal + home compost)",
      "Coffee grounds, unbleached paper filters, and eggshells",
      "Garden leaves, grass clippings, and small untreated twigs",
    ],
    nonRecyclableItems: [
      "Plastic produce bags, foam meat trays, and fruit stickers",
      "Treated or painted lumber",
      "Pet waste in edible-garden compost piles",
    ],
    preparationSteps: [
      "Remove twist ties, rubber bands, and plastic packaging before binning.",
      "Drain excess soup/oil liquids and balance greens with dry brown leaves or shredded cardboard in home bins.",
      "Use certified compostable liners (ASTM D6400) only if accepted by your local hauler.",
    ],
    recyclingMethods:
      "Industrial windrow composting and anaerobic digesters convert organic waste into nutrient-rich soil amendments and renewable biomethane gas under controlled moisture, oxygen, and thermophilic temperatures.",
    environmentalBenefits: [
      "Diverts wet organics from anaerobic landfills, cutting potent methane emissions.",
      "Returns nitrogen, phosphorus, and humus to agricultural soils, reducing synthetic fertilizer demand.",
      "Captures biogas energy when processed via anaerobic digestion.",
    ],
    accentHex: "#65A30D",
    badgeClass:
      "bg-lime-950/50 text-lime-200 border-lime-800/70",
    dotClass: "bg-lime-500",
  },
  {
    id: "e_waste",
    index: 7,
    name: "E-Waste",
    shortName: "E-Waste",
    stream: "WEEE Electronics Recovery",
    trainedInV1: false,
    hazardous: true,
    summary:
      "End-of-life consumer electronics, printed circuit boards (PCBs), cables, chargers, laptops, mobile phones, and appliances (tracked separately from loose batteries).",
    guidance:
      "Never place electronics in curbside trash or recycling bins. Wipe personal data, remove accessible loose batteries into Battery Waste, and use certified WEEE / e-waste recyclers.",
    disposalInstructions:
      "Factory-reset phones and laptops before drop-off, remove detachable battery packs (route exposed batteries to Battery Waste), and deliver intact electronics, PCBs, mice, keyboards, and cables to certified e-waste collection centers or retailer take-back kiosks.",
    exampleItems: [
      "Mobile phones, tablets, and laptops",
      "Printed circuit boards (PCBs) & internal components",
      "USB cables, power bricks, keyboards, and mice",
      "Small countertop appliances & monitors",
    ],
    identificationTips: [
      "Rigid housings containing screens, USB/HDMI ports, copper wiring, solder joints, or green/blue circuit boards.",
      "Distinct from loose standalone dry-cell or pouch batteries (classified under Battery Waste).",
      "Marked with the crossed-out wheeled WEEE bin symbol.",
    ],
    recyclableItems: [
      "Computers, laptops, phones, and tablets at certified WEEE centers",
      "Cables, power adapters, keyboards, routers, and circuit boards",
      "Televisions, microwaves, and compressors via municipal e-waste events",
    ],
    nonRecyclableItems: [
      "Do NOT place any e-waste in curbside blue/gray bins",
      "Loose damaged/swollen batteries should be isolated carefully into hazardous battery drums",
      "CRT monitors requiring specialized leaded-glass handling",
    ],
    preparationSteps: [
      "Back up files and perform a secure factory wipe on phones, drives, and computers.",
      "Detach removable batteries cleanly and tape battery terminals if handled separately.",
      "Bundle tangled cords and keep broken screens wrapped to protect collection staff.",
    ],
    recyclingMethods:
      "Certified WEEE recyclers manually de-pollute devices (removing batteries, mercury switches, and refrigerants), shred boards, and recover gold, copper, palladium, steel, aluminum, and engineered plastics via hydrometallurgical and eddy-current processes.",
    environmentalBenefits: [
      "Prevents toxic lead, mercury, cadmium, and brominated flame retardants from leaching into groundwater.",
      "Recovers precious metals and copper far more energy-efficiently than primary mining.",
      "Reduces fire hazards inside municipal recycling trucks and compactors.",
    ],
    accentHex: "#8B5CF6",
    badgeClass:
      "bg-violet-950/50 text-violet-200 border-violet-800/70",
    dotClass: "bg-violet-500",
  },
  {
    id: "textile",
    index: 8,
    name: "Textile Waste",
    shortName: "Textile",
    stream: "Fiber Reuse & Recovery",
    trainedInV1: false,
    hazardous: false,
    summary:
      "Discarded garments, cotton/polyester fabrics, torn clothing, denim, linens, and household woven or knitted textiles.",
    guidance:
      "Keep unwanted clothing dry and bagged cleanly for donation if wearable, or textile-recycling bins if stained or torn (never wet/moldy).",
    disposalInstructions:
      "Clean, wearable garments belong in thrift/charity donation channels. Torn, stained, or worn non-wearable clothes, towels, and fabric scraps should go to dedicated municipal or retail textile-recycling bins—not curbside single-stream carts where cloth jams sorting machinery.",
    exampleItems: [
      "Worn T-shirts, jeans, shirts, and trousers",
      "Torn cotton rags, bedsheets, and curtains",
      "Non-wearable knitwear and fabric offcuts",
      "Single socks and faded linens",
    ],
    identificationTips: [
      "Flexible woven, knitted, or felt fiber weave with seams, hems, collars, buttons, or fabric drape.",
      "Distinguishable from thin crinkly plastic film and smooth sheet paper by thread structure.",
      "Do not include heavily oil- or solvent-soaked industrial rags.",
    ],
    recyclableItems: [
      "Clean reusable clothing and household linens (reuse channels)",
      "Clean, dry, torn garments and fabric scraps (textile fiber bins)",
      "Pure cotton, denim, wool, and polyester fabrics",
    ],
    nonRecyclableItems: [
      "Wet, mildewed, or oil/paint-contaminated cloth",
      "Single-use wet wipes and synthetic hygiene pads (route to Trash / Other)",
      "Curbside single-stream bin placement (tangles MRF star screens)",
    ],
    preparationSteps: [
      "Launder or ensure textiles are completely dry and free of mold before donating.",
      "Separate clean wearable items from torn fiber-recovery scraps and bag separately.",
      "Empty pockets of keys, tissues, or small batteries.",
    ],
    recyclingMethods:
      "Sorted textiles are graded first for secondhand garment reuse, then torn or soiled lots are shredded mechanically into insulation shoddy, industrial wiping cloths, or chemically depolymerized into regenerated cellulose/polyester yarn.",
    environmentalBenefits: [
      "Extends garment lifecycles, avoiding intensive water use in cotton cultivation and textile dyeing.",
      "Prevents long-lived synthetic microfibers and methane-emitting natural fibers from filling landfills.",
      "Displaces virgin industrial insulation and fiber inputs.",
    ],
    accentHex: "#EC4899",
    badgeClass:
      "bg-pink-950/50 text-pink-200 border-pink-800/70",
    dotClass: "bg-pink-500",
  },
  {
    id: "battery",
    index: 9,
    name: "Battery Waste",
    shortName: "Battery",
    stream: "Hazardous Cell Recovery",
    trainedInV1: false,
    hazardous: true,
    summary:
      "Standalone household dry cells (AA, AAA, C, D, 9V), button/coin cells, NiMH rechargeables, and bare Li-ion battery packs or cylindrical cells.",
    guidance:
      "FIRE & TOXIC HAZARD: Never put batteries in household trash or curbside recycling. Tape terminals on Li-ion/9V cells and take to retail or household hazardous waste drop-offs.",
    disposalInstructions:
      "Collect used alkaline, zinc-carbon, button, NiMH, and lithium-ion batteries in a non-conductive container. Place clear packing or electrical tape over positive terminals (especially 9V, coin, and Li-ion cells) to prevent short circuits, and deposit at supermarket/hardware battery tubes or municipal Household Hazardous Waste (HHW) facilities.",
    exampleItems: [
      "AA, AAA, C, D, and 9V household batteries",
      "CR2032 lithium coin and watch button cells",
      "Rechargeable NiMH AA/AAA and 18650 Li-ion cells",
      "Removable laptop, camera, and power-tool battery packs",
    ],
    identificationTips: [
      "Compact metallic cylinder, prism, button disc, or enclosed cell pack showing `+` / `-` polarity markings and voltage ratings (`1.5V`, `3V`, `9V`, `3.7V`).",
      "Classified separately from intact phones/appliances (`E-Waste`) due to acute compactor thermal-runaway risk.",
      "Damaged, bulging, or leaking cells require isolated sand/vermiculite safe storage until HHW handoff.",
    ],
    recyclableItems: [
      "Single-use alkaline & zinc-carbon AA/AAA/C/D/9V cells (store drop-off)",
      "Rechargeable Li-ion, NiMH, and NiCd batteries (Call2Recycle / HHW)",
      "Button/coin cells from watches and key fobs",
    ],
    nonRecyclableItems: [
      "NEVER place any battery in curbside blue recycling or regular kitchen trash",
      "Do not crush, puncture, or incinerate cells",
      "Leaking or swollen lithium cells should never be mailed in standard envelopes",
    ],
    preparationSteps: [
      "Cover exposed terminals (both contacts on 9V blocks and flat faces of lithium coin/Li-ion cells) with clear tape.",
      "Store dead batteries in a cool, dry plastic or cardboard tub—never a loose metal tin where contacts can short.",
      "Keep intact electronics in E-Waste unless batteries slide out safely.",
    ],
    recyclingMethods:
      "Batteries are sorted by chemistry (alkaline, lithium-ion, NiMH, lead-acid), safely discharged, shredded under inert atmosphere or cryogenic cooling, and refined to recover cobalt, nickel, lithium carbonate, zinc, manganese, and steel casings.",
    environmentalBenefits: [
      "Eliminates thermal-runaway fires in collection trucks and Materials Recovery Facilities.",
      "Prevents toxic heavy metals and acidic/alkaline electrolytes from contaminating soil and aquifers.",
      "Recovers critical minerals (lithium, cobalt, nickel) needed for clean energy storage.",
    ],
    accentHex: "#F59E0B",
    badgeClass:
      "bg-yellow-950/50 text-yellow-200 border-yellow-800/70",
    dotClass: "bg-yellow-400",
  },
  {
    id: "rubber",
    index: 10,
    name: "Rubber Waste",
    shortName: "Rubber",
    stream: "Elastomer & Tyre Recovery",
    trainedInV1: false,
    hazardous: false,
    summary:
      "Vulcanized rubber tyres, bicycle inner tubes, heavy rubber hoses, industrial gaskets, and dense elastomer mats—distinct from rigid/film plastics.",
    guidance:
      "Never place whole tyres or rubber belts in curbside bins or burn outdoors. Route discarded tyres to tyre retailers or civic amenity scrap-tyre drop-offs.",
    disposalInstructions:
      "Return vehicle and motorcycle tyres via tyre dealers or municipal scrap-tyre collection sites. Small bicycle inner tubes can often enter specialized tube-upcycling programs (e.g., local bike shops); keep vulcanized rubber out of rigid plastic (#1/#2/#5) recycling carts.",
    exampleItems: [
      "Discarded passenger & truck vehicle tyres",
      "Bicycle & motorcycle rubber inner tubes",
      "Industrial rubber belts, gaskets, and heavy hoses",
      "Dense vulcanized rubber floor mats",
    ],
    identificationTips: [
      "Matte, dark, high-friction flexible vulcanized elastomer often molded with deep tread grooves or reinforcing ply.",
      "Elastic recovery under compression unlike rigid, brittle, or glossy thermoplastics.",
      "Does not soften cleanly like #1–#5 plastics and never belongs in PET/HDPE bales.",
    ],
    recyclableItems: [
      "End-of-life passenger, truck, and bike tyres (civic amenity / tyre dealer take-back)",
      "Clean rubber inner tubes (specialized cycling collection)",
      "Retreadable commercial tyre casings",
    ],
    nonRecyclableItems: [
      "Do NOT place tyres or heavy rubber mats in residential curbside carts",
      "Never burn scrap rubber (releases toxic dioxins and polycyclic smoke)",
      "Mixed synthetic sneaker foam/uppers unless accepted by specialty athletic shoe programs",
    ],
    preparationSteps: [
      "Remove metal wheel rims or valves before dropping tyres at rim-free collection yards.",
      "Empty pooled rainwater from outdoor scrap tyres immediately (prevents mosquito breeding).",
      "Bundle inner tubes cleanly if mailing to specialty tube recyclers.",
    ],
    recyclingMethods:
      "End-of-life tyres are de-beaded, shredded at ambient or cryogenic temperatures, magnetically stripped of internal steel belts, air-classified to remove textile cord, and ground into crumb rubber for rubberized asphalt, turf infill, molded mats, or tyre-derived industrial fuel.",
    environmentalBenefits: [
      "Prevents illegal tyre stockpiles that pose stubborn fire and mosquito-borne disease hazards.",
      "Replaces virgin synthetic elastomer and virgin aggregate in road paving and molded rubber goods.",
      "Recovers high-tensile steel belting embedded inside tyre carcasses.",
    ],
    accentHex: "#F97316",
    badgeClass:
      "bg-orange-950/50 text-orange-200 border-orange-800/70",
    dotClass: "bg-orange-500",
  },
];

export const CATEGORY_BY_ID = Object.fromEntries(
  WASTE_CATEGORIES.map((category) => [category.id, category])
);

export const V1_TRAINED_CATEGORY_IDS = WASTE_CATEGORIES.filter(
  (c) => c.trainedInV1
).map((c) => c.id);

export const V2_PENDING_CATEGORY_IDS = WASTE_CATEGORIES.filter(
  (c) => !c.trainedInV1
).map((c) => c.id);

/**
 * Determine honest live model support for a category using `/api/health` when online,
 * falling back strictly to known V1 six-class training boundaries.
 */
export function getCategorySupportStatus(category, health) {
  if (!category) {
    return { isSupported: false, badgeLabel: "Unknown Category", modelVersion: "v1" };
  }
  const liveIds = health?.supported_category_ids;
  if (Array.isArray(liveIds) && liveIds.length > 0) {
    const isSupported = liveIds.includes(category.id);
    const ver = health?.model_version === "v2" ? "V2" : "V1";
    return {
      isSupported,
      badgeLabel: isSupported ? `Active • ${ver} Model` : "Awaiting V2 Model",
      modelVersion: ver.toLowerCase(),
    };
  }
  return {
    isSupported: Boolean(category.trainedInV1),
    badgeLabel: category.trainedInV1 ? "Active • V1 Model" : "Awaiting V2 Model",
    modelVersion: "v1",
  };
}
