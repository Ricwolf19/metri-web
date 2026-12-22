import { describe, expect, it } from "vitest";

import { packagedRows } from "./data/packaged.data";
import {
  barcodeQuery,
  canonicalCode,
  decodeRow,
  expandUpcE,
  findRow,
  gtinValid,
  isComplete,
  lookupCodes,
  packagedByBarcode,
  packagedCount,
  packagedEntries,
  packagedProduct,
  searchPackaged,
} from "./packaged";

// Sorted as text, as the app's build writes them: '75007614' before '7501…'.
const ROWS = [
  "0012345000065|Galletas|Marca E||||400|6|70|10",
  "0042100005264|Mayonesa|McCormick|390 g|15||700|1|1.5|77|0||11|560",
  "75007614|Coca cola|Coca-Cola|600ml|100|ml|42|0|10.6|0",
  "7501055300846|Leche entera|Lala|1 l|250|ml|62|3.1|4.8|3.3",
  "7509999999980|Jugo|Jumex|||ml|50||12|",
];

describe("barcodes, as the app spells them", () => {
  it("checks a GS1 check digit", () => {
    expect(gtinValid("7501055300075")).toBe(true);
    expect(gtinValid("7501055300076")).toBe(false);
    expect(gtinValid("1234567")).toBe(false);
  });

  it("writes every code once: EAN-13, a UPC-A with its 0, an EAN-8", () => {
    expect(canonicalCode("7501055300075")).toBe("7501055300075");
    expect(canonicalCode("042100005264")).toBe("0042100005264");
    expect(canonicalCode("00042100005264")).toBe("0042100005264");
    expect(canonicalCode("0000075007614")).toBe("75007614");
    expect(canonicalCode("75007614")).toBe("75007614");
    expect(canonicalCode("10042100005264")).toBeNull();
    expect(canonicalCode("7501055300076")).toBeNull();
    expect(canonicalCode("abc")).toBeNull();
  });

  it("reads 8 digits as a UPC-E when they only check as one", () => {
    // UPC-E 04252614 stands for UPC-A 042100005264.
    expect(expandUpcE("04252614")).toBe("042100005264");
    expect(canonicalCode("04252614")).toBe("0042100005264");
    expect(lookupCodes("04252614")).toEqual(["0042100005264"]);
  });

  it("takes 8 to 14 digits as a barcode query, spaces allowed", () => {
    expect(barcodeQuery("7501055300075")).toBe("7501055300075");
    expect(barcodeQuery("750 1055 300075")).toBe("7501055300075");
    expect(barcodeQuery("1234567")).toBeNull();
    expect(barcodeQuery("123456789012345")).toBeNull();
    expect(barcodeQuery("galletas")).toBeNull();
  });
});

describe("the rows", () => {
  it("finds a row by its code, and nothing for one not listed", () => {
    for (const row of ROWS) expect(findRow(ROWS, row.split("|")[0])).toBe(row);
    expect(findRow(ROWS, "7501055300853")).toBeNull();
    expect(findRow([], "75007614")).toBeNull();
  });

  it("reads a product per 100 g, its unknowns null, never 0", () => {
    expect(decodeRow(ROWS[1])).toEqual({
      code: "0042100005264",
      name: "Mayonesa",
      brand: "McCormick",
      quantity: "390 g",
      servingG: 15,
      perMl: false,
      kcal: 700,
      proteinG: 1,
      carbsG: 1.5,
      fatG: 77,
      fiberG: 0,
      sugarsG: null,
      satFatG: 11,
      sodiumMg: 560,
    });
  });

  it("reads a drink per 100 ml, and a partial label as partial", () => {
    expect(decodeRow(ROWS[2])?.perMl).toBe(true);
    const partial = decodeRow(ROWS[4])!;
    expect(partial.proteinG).toBeNull();
    expect(partial.fatG).toBeNull();
    expect(isComplete(partial)).toBe(false);
    expect(isComplete(decodeRow(ROWS[1])!)).toBe(true);
  });

  it("looks a product up by its canonical code, or by any spelling typed", () => {
    expect(packagedProduct("0042100005264", ROWS)?.name).toBe("Mayonesa");
    expect(packagedProduct("042100005264", ROWS)).toBeNull();
    expect(packagedByBarcode("042100005264", ROWS)?.name).toBe("Mayonesa");
    expect(packagedByBarcode("04252614", ROWS)?.name).toBe("Mayonesa");
    expect(packagedByBarcode("0000075007614", ROWS)?.name).toBe("Coca cola");
  });
});

describe("the copied extract", () => {
  const rows = packagedRows();

  it("is sorted by code, each code canonical and once", () => {
    for (let i = 1; i < rows.length; i += 1)
      expect(rows[i - 1].split("|")[0] < rows[i].split("|")[0]).toBe(true);
    for (const e of packagedEntries())
      expect(canonicalCode(e.row.code), e.row.code).toBe(e.row.code);
  });

  it("decodes every row with a name and its energy", () => {
    expect(packagedCount()).toBe(rows.length);
    expect(packagedCount()).toBeGreaterThan(15_000);
    for (const e of packagedEntries()) {
      expect(e.row.name).toBeTruthy();
      expect(e.row.kcal, e.row.code).not.toBeNull();
    }
    const partial = packagedEntries().filter((e) => !isComplete(e.row));
    expect(partial.length).toBeGreaterThan(400);
    expect(partial.length).toBeLessThan(700);
  });

  it("searches names and brands with the catalogue's folding", () => {
    const hits = searchPackaged("galletas");
    expect(hits.length).toBeGreaterThan(50);
    expect(hits[0].name.toLowerCase()).toMatch(/^galleta/);
    expect(searchPackaged("GALLETA").length).toBeGreaterThan(0);
    expect(searchPackaged("coca cola").length).toBeGreaterThan(0);
  });

  it("finds a barcode directly", () => {
    expect(searchPackaged("7501055300075").map((e) => e.row.name)).toEqual([
      "Coca-Cola Sabor Original",
    ]);
    expect(searchPackaged("7501055300076")).toEqual([]);
  });
});
