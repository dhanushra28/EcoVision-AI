"""Canonical 11-class waste taxonomy and non-overlapping cross-dataset mappings."""

from __future__ import annotations

CLASS_NAMES_V2: tuple[str, ...] = (
    "cardboard",
    "glass",
    "metal",
    "paper",
    "plastic",
    "trash",
    "organic",
    "e_waste",
    "textile",
    "battery",
    "rubber",
)

CLASS_TO_IDX_V2: dict[str, int] = {name: idx for idx, name in enumerate(CLASS_NAMES_V2)}

DISPLAY_NAMES_V2: dict[str, str] = {
    "cardboard": "Cardboard",
    "glass": "Glass",
    "metal": "Metal",
    "paper": "Paper",
    "plastic": "Plastic",
    "trash": "Trash / Other",
    "organic": "Organic Waste",
    "e_waste": "E-Waste",
    "textile": "Textile Waste",
    "battery": "Battery Waste",
    "rubber": "Rubber Waste",
}

HAZARDOUS_CLASSES_V2: frozenset[str] = frozenset({"e_waste", "battery"})

# Exact 1:1 TrashNet folder mapping
TRASHNET_TO_V2: dict[str, str] = {
    "cardboard": "cardboard",
    "glass": "glass",
    "metal": "metal",
    "paper": "paper",
    "plastic": "plastic",
    "trash": "trash",
}

# RealWaste (UCI 908) official class mapping -> strictly preserving class semantics
REALWASTE_TO_V2: dict[str, str] = {
    "Cardboard": "cardboard",
    "Food Organics": "organic",
    "Glass": "glass",
    "Metal": "metal",
    "Miscellaneous Trash": "trash",
    "Paper": "paper",
    "Plastic": "plastic",
    "Textile Trash": "textile",
    "Vegetation": "organic",
}

# TACO (60 subcategories) -> strictly filtered material mapping for Stage B crops.
# Excluded from Stage B (None): Unlabeled litter, Shoe, Plastic glooves (too sparse/mixed),
# Rope & strings (mixed textile/synthetic), Drink carton (poly-coated composite).
# Stage A still uses ALL valid non-trivial TACO bounding boxes as class-agnostic `waste_object`.
TACO_SUBCATEGORY_TO_V2: dict[str, str | None] = {
    "Corrugated carton": "cardboard",
    "Egg carton": "cardboard",
    "Meal carton": "cardboard",
    "Pizza box": "cardboard",
    "Toilet tube": "cardboard",
    "Other carton": "cardboard",
    "Drink carton": None,
    "Glass bottle": "glass",
    "Glass jar": "glass",
    "Glass cup": "glass",
    "Broken glass": "glass",
    "Drink can": "metal",
    "Food Can": "metal",
    "Aerosol": "metal",
    "Metal bottle cap": "metal",
    "Metal lid": "metal",
    "Pop tab": "metal",
    "Aluminium foil": "metal",
    "Scrap metal": "metal",
    "Normal paper": "paper",
    "Magazine paper": "paper",
    "Wrapping paper": "paper",
    "Paper bag": "paper",
    "Paper cup": "paper",
    "Paper straw": "paper",
    "Tissues": "paper",
    "Clear plastic bottle": "plastic",
    "Other plastic bottle": "plastic",
    "Plastic bottle cap": "plastic",
    "Plastic lid": "plastic",
    "Disposable plastic cup": "plastic",
    "Other plastic cup": "plastic",
    "Disposable food container": "plastic",
    "Other plastic container": "plastic",
    "Spread tub": "plastic",
    "Tupperware": "plastic",
    "Plastic utensils": "plastic",
    "Plastic straw": "plastic",
    "Single-use carrier bag": "plastic",
    "Garbage bag": "plastic",
    "Plastic film": "plastic",
    "Polypropylene bag": "plastic",
    "Other plastic wrapper": "plastic",
    "Other plastic": "plastic",
    "Six pack rings": "plastic",
    "Cigarette": "trash",
    "Crisp packet": "trash",
    "Foam food container": "trash",
    "Styrofoam piece": "trash",
    "Blister pack": "trash",
    "Squeezable tube": "trash",
    "Unlabeled litter": None,
    "Rope & strings": None,
    "Plastic glooves": None,
    "Shoe": None,
    "Food waste": "organic",
    "Battery": "battery",
}

# GIZ E-Waste COCO dataset labels (`unsure` strictly excluded)
GIZ_EWASTE_TO_V2: dict[str, str | None] = {
    "Computers": "e_waste",
    "ACs": "e_waste",
    "Laptops": "e_waste",
    "TV": "e_waste",
    "Compressors": "e_waste",
    "Microwave": "e_waste",
    "Fridges": "e_waste",
    "unsure": None,
}

# Open Images V7 boxable classes -> unambiguous material classes only.
# NOTE: Generic `Bottle` and `Waste container` are intentionally omitted from Stage B
# (mixed glass/plastic bottles) and used only for Stage A / manual curation when safe.
OPENIMAGES_CLASS_TO_V2: dict[str, str] = {
    "Tire": "rubber",
    "Tin can": "metal",
    "Mobile phone": "e_waste",
    "Laptop": "e_waste",
    "Computer keyboard": "e_waste",
    "Computer mouse": "e_waste",
    "Corded phone": "e_waste",
    "Tablet computer": "e_waste",
    "Clothing": "textile",
    "Shirt": "textile",
    "Trousers": "textile",
    "Jeans": "textile",
    "Banana": "organic",
    "Apple": "organic",
    "Orange": "organic",
}

# RealDirt (Zenodo 12517610) labels
REALDIRT_TO_V2: dict[str, str] = {
    "Plastic bottle": "plastic",
    "Plastic bag": "plastic",
    "Carton": "cardboard",
}
