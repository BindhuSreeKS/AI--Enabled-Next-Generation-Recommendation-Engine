# Product Images Upload Guide

## 📸 How to Add Your 310 Unique Product Images

### Step 1: Prepare Your Images
1. Collect 310 unique product images
2. **Recommended image format**: JPG, PNG, or WebP
3. **Recommended dimensions**: 500x600px or similar aspect ratio (portrait orientation works best)
4. **File size**: Keep under 500KB each for optimal loading

### Step 2: Name Your Images
You can name them in two ways:

#### Option A: Sequential Numbering (Recommended)
- Name them: `1.jpg`, `2.jpg`, `3.jpg`, ... `310.jpg`
- Super easy to manage and track!

#### Option B: Descriptive Names
- `mens-tshirt-1.jpg`, `womens-dress-1.jpg`, etc.
- More descriptive but harder to track all 310

### Step 3: Upload to the Correct Folder
📁 **Upload ALL 310 images to this folder:**
```
C:\projectMCA\clothing-store\frontend\assets\product-images\
```

### Product Breakdown (310 Total)

#### Men's Category (110 products)
- **Products 1-30**: Men's T-Shirts (30 images needed)
- **Products 31-55**: Men's Jeans (25 images needed)
- **Products 56-75**: Men's Shirts (20 images needed)
- **Products 76-95**: Men's Jackets (20 images needed)
- **Products 96-110**: Men's Hoodies (15 images needed)

#### Women's Category (110 products)
- **Products 111-140**: Women's Dresses (30 images needed)
- **Products 141-165**: Women's Tops/T-Shirts (25 images needed)
- **Products 166-185**: Women's Jeans (20 images needed)
- **Products 186-205**: Women's Bags (20 images needed)
- **Products 206-220**: Women's Jackets (15 images needed)

#### Accessories Category (50 products)
- **Products 221-240**: Travel Bags (20 images needed)
- **Products 241-255**: Sunglasses (15 images needed)
- **Products 256-270**: Leather Bags (15 images needed)

#### Footwear Category (40 products)
- **Products 271-290**: Casual Sneakers (20 images needed)
- **Products 291-310**: Premium Sneakers (20 images needed)

### Step 4: Run the Seed Script
After uploading all images, run:
```bash
npm run seed
```

The script will:
✅ Automatically detect all images in the folder
✅ Assign each product a unique image
✅ Show you how many images were found
✅ Create 310 products with your images

### 💡 Tips

**If you have fewer than 310 images:**
- The script will still work!
- It will cycle through your available images
- Example: If you have 100 images, products will reuse images (but still 310 products created)

**If you have MORE than 310 images:**
- Only the first 310 will be used (or they'll be cycled through)

**Image Quality Tips:**
- Use high-quality, clear product photos
- Ensure good lighting
- White or neutral backgrounds work best
- Show the product clearly centered

### 🔍 Verification
After seeding, the script will show:
```
📸 Found 310 product images in upload folder
✅ Successfully inserted 310 products!
📸 Using 310 unique product images
```

### ⚠️ Important Notes
1. **Supported formats**: .jpg, .jpeg, .png, .webp, .gif
2. **Case sensitive**: On some systems, file names are case-sensitive
3. **No spaces**: Avoid spaces in filenames (use `-` or `_` instead)
4. **Backend must serve images**: The backend server at `http://localhost:5000` will serve these images

### 🚀 Quick Start Example

If you want to test with just a few images first:
1. Upload 10 images named `1.jpg` to `10.jpg`
2. Run `npm run seed`
3. You'll see: "⚠️ Only 10 images found, but 310 products will be created"
4. Products will reuse those 10 images

Once you're ready with all 310:
1. Upload all 310 images
2. Run `npm run seed` again
3. Now each product has a unique image! 🎉

### Need Help?
If the seed script shows:
```
⚠️  WARNING: No product images found!
```
Double-check that:
- Images are in `frontend/assets/product-images/` folder
- Files have correct extensions (.jpg, .png, etc.)
- Filenames don't have unusual characters
