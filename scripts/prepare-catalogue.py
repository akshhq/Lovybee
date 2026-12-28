"""Offline, explicit rebuild from the reviewed December intake. Never run during deployment."""
import csv
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "media files/Client Listings - 2026-12-23/Prepared catalogue"
PRIVATE = ROOT / "private/woocommerce"
HOLDS = {"lbgnsh": "Photo identity", "lbhs1": "Eligibility"}
PICKS = {"crshm3", "lbppph", "lbgcps5", "lbkn04"}
IDOLS = {"LBSEATHNMN", "LB3DHNMN", "LBNKB", "LBKTH"}
CATEGORIES = {"idols": "Idols", "home-decor": "Home Décor", "acne-patches": "Acne Patches",
              "lamps-lighting": "Lamps", "korean-nails": "Korean Nails",
              "gaming-accessories": "Gaming Accessories"}
CHOICES = {"hanuman-idols": "Weight option", "spiral-vase-lamp": "Colour", "korean-nails": "Design"}


def read(name):
    return json.loads((SOURCE / (name + ".json")).read_text("utf-8-sig"))


def write_csv(name, rows):
    PRIVATE.mkdir(parents=True, exist_ok=True)
    with (PRIVATE / name).open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(stream, list(dict.fromkeys(k for row in rows for k in row)))
        writer.writeheader()
        for row in rows:
            if any(str(v).lstrip().startswith(("=", "+", "-", "@")) for k, v in row.items() if k != "Published"):
                raise ValueError("Unsafe spreadsheet cell")
            writer.writerow(row)


def webp(relative, name):
    path = (SOURCE / relative).resolve()
    if not path.is_relative_to((SOURCE / "images").resolve()) or path.read_bytes()[8:12] != b"WEBP":
        raise ValueError(relative)
    dest = ROOT / "public/images/catalogue" / name
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(path, dest)
    return "/" + dest.relative_to(ROOT / "public").as_posix()


def description(row):
    return {
        "lbseathnmn": "A seated Hanuman Ji figurine for car dashboard decor.",
        "lb3dhnmn": "A seated Hanuman Ji dashboard figurine.",
        "lbpp10": "A pack of pimple patches in pink packaging with a heart-shaped window.",
    }.get(row["record_id"], row["description_proposed"].split(", shown in the client")[0]
          .replace(" as shown in the supplied photographs", "").replace(", as photographed", "")
          .replace("supplied for", "for").rstrip(".") + ".")


def prepare():
    rows = read("CATALOGUE")
    ids = [r["record_id"] for r in rows]
    if len(set(ids)) != 21 or len(rows) != 21 or not HOLDS.keys() <= set(ids):
        raise ValueError("Reconcile changed intake and holds before regenerating")
    skus = [r["source_sku"].casefold() for r in rows if r["source_sku"]]
    if len(set(skus)) != 18 or len(skus) != 18 or any(r["variant_group_confirmed"] for r in rows):
        raise ValueError("Recheck SKU or variation decisions")
    products, drafts, status = [], [], []
    groups = {}
    for row in rows:
        key, sku = row["record_id"], row["source_sku"]
        name, price = row["display_name_proposed"], row["offer_price_inr"]
        status.append({"Record": key, "SKU": sku, "Name": name, "Listed INR": price,
                       "Disposition": HOLDS.get(key, "Draft only" if sku else "Missing SKU"),
                       "Proposed group only": row["variant_group_proposed"]})
        if key in HOLDS:
            continue
        if not re.fullmatch("[a-z0-9-]+", key) or row["gallery"][0]["role"] != "primary":
            raise ValueError(key)
        slug = re.sub("[^a-z0-9]+", "-", name.lower()).strip("-")
        sub = "idols" if sku in IDOLS else row["subcategory_slug_existing_or_proposed"]
        photos = []
        for n, image in enumerate(sorted(row["gallery"], key=lambda i: i["role"] == "information-artwork"), 1):
            src = webp(image["path"], f"{key}-{n:02}.webp")
            photos.append({"src": src, "alt": image["alt"],
                           "artwork": image["role"] == "information-artwork"})
        attributes = {k: v.replace(" (generation unconfirmed)", "") for k, v in row["filters_proposed"].items()}
        if key == "lbpp10":
            attributes["Design"] = "Heart window"
        tags = list(dict.fromkeys(t.replace(" (generation unconfirmed)", "") for t in row["tags_proposed"]
                                  if key != "lbpp10" or "heart" not in t.lower()))
        specs = {k: v for k, v in attributes.items() if k != "Weight option"}
        if row["weight_grams_as_supplied"]:
            specs["Weight"] = str(row["weight_grams_as_supplied"]) + " g"
        if row["dimensions_as_supplied"]:
            specs["Dimensions"] = row["dimensions_as_supplied"]
        desc = description(row)
        product = dict(id=key, name=name, slug=slug, category=row["category_slug"], subcategory=sub,
                       shortDescription=desc, detailedDescription=desc, featuredImage=photos[0], images=photos,
                       thumbnail=webp(row["card_thumbnail"], key + "-card.webp"), keyFeatures=[],
                       specifications=[dict(label=k, value=v) for k, v in specs.items()],
                       keywords=tags, facets={k: [v] for k, v in attributes.items()},
                       featured=key in PICKS, visible=True, dateAdded="", lastUpdated="2026-12-23")
        if price is not None:
            product["listedPrice"] = price
        products.append(product)
        group = row["variant_group_proposed"]
        if group:
            groups.setdefault(group, []).append((product, attributes[CHOICES[group]]))
        if not sku:
            continue
        product["sku"] = sku
        draft = {"Type": "simple", "SKU": sku, "Name": name, "Published": -1,
                 "Visibility in catalog": "hidden", "Short description": desc, "Description": desc,
                 "Regular price": price, "Sale price": "", "In stock?": "", "Stock": "",
                 "Categories": row["category"] + " > " + CATEGORIES[sub], "Tags": ", ".join(tags),
                 "Images": ", ".join(Path(i["src"]).name for i in photos), "Parent": ""}
        for index, (label, value) in enumerate(specs.items(), 1):
            prefix = f"Attribute {index} "
            draft.update({prefix + "name": label, prefix + "value(s)": value,
                          prefix + "visible": 1, prefix + "global": 0})
        drafts.append(draft)
    for group, members in groups.items():
        for product, _ in members:
            product["choiceLabel"] = CHOICES[group]
            product["relatedChoices"] = [dict(slug=item["slug"], label=label) for item, label in members]
    if len({item["slug"] for item in products}) != 19 or len(drafts) != 16:
        raise ValueError("Check duplicate routes or import exclusions")
    write_csv("LovyBee-draft.csv", drafts)
    write_csv("Reconciliation.csv", status)
    header = '// Generated by scripts/prepare-catalogue.py from reviewed public fields only.\n'
    header += 'import type { Product } from "../types/catalog";\n\nexport const products: Product[] = '
    (ROOT / "src/data/products.ts").write_text(header + json.dumps(products, indent=2, ensure_ascii=False) + ";\n", "utf8")
    cases = [{k: t[k] for k in ("query", "expected")} for t in read("SEARCH-TESTS")]
    (ROOT / "src/lib/search-cases.test.ts").write_text("export const searchCases = " +
        json.dumps(cases, ensure_ascii=False, indent=2) + ";\n", "utf8")
    print(len(rows), "received,", len(products), "browsable,", len(drafts), "drafts,",
          sum(len(p["images"]) for p in products), "gallery images")


if __name__ == "__main__":
    prepare()
