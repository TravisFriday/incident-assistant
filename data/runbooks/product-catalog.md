---
id: rb-product-catalog
title: Product catalog errors for specific products
services: [product-catalog, frontend]
tags: [product, catalog, getproduct, 500, frontend-errors]
---
# Product catalog errors

## Symptoms
- `frontend` returns 500 on product pages.
- `product-catalog` logs `Error: Product Catalog Fail Feature Flag Enabled` for a single product id.

## Diagnosis
1. Query `product-catalog` logs for `GetProduct` errors and note which product id repeats.
2. If one product id fails and others succeed, it's a data or flag problem, not capacity.
3. Check flag `productCatalogFailure`.

## Mitigation
- Disable `productCatalogFailure`; fix or hide the bad product record.
