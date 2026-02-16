# 📸 Product Images Checklist

## Upload 310 Images to: `frontend/assets/product-images/`

### ✅ Naming Convention
Name your images: **1.jpg, 2.jpg, 3.jpg ... 310.jpg**

---

## 👔 Men's Category (110 images)

### Men's T-Shirts (30 images)
- [ ] 1.jpg - 30.jpg

### Men's Jeans (25 images)  
- [ ] 31.jpg - 55.jpg

### Men's Shirts (20 images)
- [ ] 56.jpg - 75.jpg

### Men's Jackets (20 images)
- [ ] 76.jpg - 95.jpg

### Men's Hoodies (15 images)
- [ ] 96.jpg - 110.jpg

---

## 👗 Women's Category (110 images)

### Women's Dresses (30 images)
- [ ] 111.jpg - 140.jpg

### Women's T-Shirts/Tops (25 images)
- [ ] 141.jpg - 165.jpg

### Women's Jeans (20 images)
- [ ] 166.jpg - 185.jpg

### Women's Bags (20 images)
- [ ] 186.jpg - 205.jpg

### Women's Jackets (15 images)
- [ ] 206.jpg - 220.jpg

---

## 👜 Accessories Category (50 images)

### Travel Bags (20 images)
- [ ] 221.jpg - 240.jpg

### Sunglasses (15 images)
- [ ] 241.jpg - 255.jpg

### Leather Bags (15 images)
- [ ] 256.jpg - 270.jpg

---

## 👟 Footwear Category (40 images)

### Casual Sneakers (20 images)
- [ ] 271.jpg - 290.jpg

### Premium Sneakers (20 images)
- [ ] 291.jpg - 310.jpg

---

## 🚀 Quick Commands

### Check how many images you've uploaded:
```bash
cd backend
npm run check-images
```

### After uploading all images, seed the database:
```bash
cd backend
npm run seed
```

---

## 💡 Tips

1. **Image Quality**: Use high-resolution images (at least 500x600px)
2. **File Format**: JPG recommended for smaller file sizes
3. **Consistent Style**: Try to maintain similar photography style across categories
4. **File Size**: Keep each image under 500KB for fast loading
5. **Background**: White or neutral backgrounds work best

---

## ⚠️ Common Issues

**Issue**: Script says "No images found"
- **Solution**: Make sure images are in `frontend/assets/product-images/`
- **Check**: File extensions are `.jpg`, `.jpeg`, or `.png`

**Issue**: Only some images showing up
- **Solution**: Ensure all filenames are correct (no special characters)
- **Check**: Run `npm run check-images` to see what was detected

**Issue**: Images not loading in browser
- **Solution**: Make sure backend server is running (`npm start`)
- **Check**: Visit `http://localhost:5000/images/1.jpg` to test

---

## 📊 Progress Tracker

- [ ] Men's products (110 images)
- [ ] Women's products (110 images)  
- [ ] Accessories (50 images)
- [ ] Footwear (40 images)
- [ ] Total: 310 images uploaded
- [ ] Ran `npm run check-images` to verify
- [ ] Ran `npm run seed` to populate database
- [ ] Backend server running
- [ ] Frontend displaying unique images

---

**Ready?** Start uploading your images sequentially from 1.jpg to 310.jpg! 🎉
