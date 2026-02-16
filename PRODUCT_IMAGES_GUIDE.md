# Product Images Setup Guide

## Image Organization

### Directory Structure
```
clothing-store/
└── frontend/
    └── public/
        └── products/
            ├── men/
            │   ├── 1.jpg
            │   ├── 2.jpg
            │   └── ... (100 images)
            ├── women/
            │   ├── 1.jpg
            │   ├── 2.jpg
            │   └── ... (110 images)
            └── shoes/
                ├── 1.jpg
                ├── 2.jpg
                └── ... (60 images)
```

### Image Requirements
- **Format**: JPG, PNG, or WebP
- **Recommended Size**: 500x600px (or similar aspect ratio)
- **Naming**: Sequential numbers (1.jpg, 2.jpg, 3.jpg, etc.)

## Product-to-Image Mapping

### Men's Clothing (100 images in `/products/men/`)
1. Classic Cotton Crew T-Shirt → `men/1.jpg`
2. Premium Slim Fit T-Shirt → `men/2.jpg`
3. Urban Street Graphic Tee → `men/3.jpg`
4. Soft Touch Polo Shirt → `men/4.jpg`
5. Casual Button-Down Shirt → `men/5.jpg`
6. Linen Summer Shirt → `men/6.jpg`
7. Oxford Formal Shirt → `men/7.jpg`
8. Checked Casual Shirt → `men/8.jpg`
9. Striped Office Shirt → `men/9.jpg`
10. Denim Casual Shirt → `men/10.jpg`
... (continues 1-100)

### Women's Clothing (110 images in `/products/women/`)
1. Floral Print Kurti → `women/1.jpg`
2. Straight Fit Cotton Kurti → `women/2.jpg`
3. Anarkali Style Kurti → `women/3.jpg`
... (continues 1-110)

### Footwear (60 images in `/products/shoes/`)
1. Classic White Sneakers → `shoes/1.jpg`
2. Casual Lace-Up Sneakers → `shoes/2.jpg`
3. Street Style Sneakers → `shoes/3.jpg`
... (continues 1-60)

## Setup Steps

1. **Create directories**:
   ```bash
   mkdir -p frontend/public/products/men
   mkdir -p frontend/public/products/women
   mkdir -p frontend/public/products/shoes
   ```

2. **Add your images**:
   - Place 100 images in `frontend/public/products/men/` (named 1.jpg to 100.jpg)
   - Place 110 images in `frontend/public/products/women/` (named 1.jpg to 110.jpg)
   - Place 60 images in `frontend/public/products/shoes/` (named 1.jpg to 60.jpg)

3. **Run the updated import script**:
   ```bash
   node backend/utils/generate-from-names-local.js
   node backend/utils/import-products.js
   ```

## Image Path Format in Database
Images will be stored as: `/products/men/1.jpg`, `/products/women/1.jpg`, etc.

The frontend will serve them from: `http://localhost:5173/products/men/1.jpg`
