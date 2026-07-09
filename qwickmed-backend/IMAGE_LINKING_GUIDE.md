# Product Image Linking Guide

This guide explains how to link product images from the `Images/` folder to products in your database.

## Overview

The image linking system allows you to automatically or manually associate pharmaceutical product images with product records in MongoDB.

### Features

- **Automatic Image Matching**: Intelligently matches product names with image filenames
- **Manual Linking**: Link specific images to specific products
- **Batch Processing**: Link all products at once with auto-matching
- **Image Discovery**: View all available images in the Images folder
- **Match Finding**: Check if an image match exists for a specific product

## API Endpoints

### 1. Get Available Images
**GET** `/api/products/images/available`

Returns a list of all available image files in the `Images/` folder.

**Response:**
```json
{
  "success": true,
  "count": 652,
  "images": [
    "Amoxicillin_500mg_Capsule.jpg",
    "Paracetamol_500mg_Tablet.jpg",
    "...more images"
  ]
}
```

---

### 2. Auto-Link All Products with Images
**POST** `/api/products/batch/auto-link-images`

Automatically matches and links images to all products in the database based on product names and image filenames.

**Response:**
```json
{
  "success": true,
  "message": "Auto-linked 245 out of 500 products",
  "linkedCount": 245,
  "totalProducts": 500,
  "details": [
    {
      "productId": "60f7b3e4c1d8a9f4e5f3c1a2",
      "productName": "Amoxicillin 500mg",
      "linkedImage": "Amoxicillin_500mg_Capsule.jpg",
      "status": "linked"
    },
    {
      "productId": "60f7b3e4c1d8a9f4e5f3c1a3",
      "productName": "Unknown Product",
      "linkedImage": null,
      "status": "no_match"
    }
  ]
}
```

---

### 3. Find Image Match for a Product
**GET** `/api/products/:id/find-image-match`

Checks if there's a matching image for a specific product.

**Response:**
```json
{
  "success": true,
  "product": {
    "id": "60f7b3e4c1d8a9f4e5f3c1a2",
    "name": "Amoxicillin 500mg",
    "currentImage": null
  },
  "matchedImage": "Amoxicillin_500mg_Capsule.jpg",
  "matchStatus": "matched"
}
```

---

### 4. Link a Specific Product to an Image
**PUT** `/api/products/:id/link-image`

Manually link a specific image to a specific product.

**Request Body:**
```json
{
  "imageFilename": "Amoxicillin_500mg_Capsule.jpg"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Product image linked successfully",
  "product": {
    "id": "60f7b3e4c1d8a9f4e5f3c1a2",
    "name": "Amoxicillin 500mg",
    "image": "Amoxicillin_500mg_Capsule.jpg",
    "imageFilename": "Amoxicillin_500mg_Capsule.jpg"
  }
}
```

---

## Image Naming Convention

For best results with auto-matching, image filenames should follow this pattern:

```
ProductName_Dosage_Form.jpg
```

**Examples:**
- `Amoxicillin_500mg_Capsule.jpg`
- `Paracetamol_500mg_Tablet.jpg`
- `Ibuprofen_200mg_Tablet.jpg`
- `Metformin_500_Tablet.jpg`

The system normalizes filenames by:
1. Converting to lowercase
2. Replacing spaces with underscores
3. Removing special characters

---

## Product Model Fields

The Product model has been updated with the following image-related fields:

```javascript
{
  image: {
    type: String,
    description: "Filename of the product image from the Images folder (e.g., 'Amoxicillin_500mg_Capsule.jpg')"
  },
  imageFilename: {
    type: String,
    description: "Mapped image filename from the Images folder for automatic linking"
  }
}
```

---

## Usage Examples

### Example 1: Get All Available Images
```bash
curl http://localhost:5000/api/products/images/available
```

### Example 2: Auto-Link All Products
```bash
curl -X POST http://localhost:5000/api/products/batch/auto-link-images
```

### Example 3: Check Image Match for Product
```bash
curl http://localhost:5000/api/products/60f7b3e4c1d8a9f4e5f3c1a2/find-image-match
```

### Example 4: Manually Link Image
```bash
curl -X PUT http://localhost:5000/api/products/60f7b3e4c1d8a9f4e5f3c1a2/link-image \
  -H "Content-Type: application/json" \
  -d '{
    "imageFilename": "Amoxicillin_500mg_Capsule.jpg"
  }'
```

---

## How Auto-Matching Works

The auto-matching algorithm:

1. **Normalizes** both product names and image filenames (lowercase, replace spaces with underscores, remove special chars)
2. **Searches** for images that contain the product name as a substring
3. **Prioritizes** exact and partial matches
4. **Returns** the first matching image filename

### Matching Examples

| Product Name | Image File | Match? |
|---|---|---|
| Amoxicillin 500mg | Amoxicillin_500mg_Capsule.jpg | ✅ Yes |
| Paracetamol 650 | Paracetamol_650_Tablet.jpg | ✅ Yes |
| Ibuprofen | Ibuprofen_200mg_Tablet.jpg | ⚠️ Partial |
| Unknown Drug | (no matching file) | ❌ No |

---

## Serving Images in Frontend

Once images are linked, you can serve them from your backend:

### Option 1: Direct File Path (if serving static files)
```javascript
// In your app.js or server.js
app.use('/images', express.static(path.join(__dirname, '../Images')));
```

Then in frontend:
```html
<img src="/images/{product.image}" alt="{product.name}" />
```

### Option 2: Create an Image Serving Endpoint
```javascript
// In productController.js
exports.getProductImage = (req, res) => {
  const filename = req.params.filename;
  const imagePath = path.join(__dirname, '../../Images', filename);
  res.sendFile(imagePath);
};
```

Route:
```javascript
router.get('/images/:filename', productController.getProductImage);
```

---

## Troubleshooting

### Images Not Matching
- Check image filenames match the naming convention
- Verify product names in database
- Run `findImageMatch` endpoint for a specific product to debug

### Images Not Found
- Ensure Images folder path is correct: `../../Images`
- Check file permissions on Images folder
- Verify image files exist in the folder

### Performance Issues
- Auto-linking all products may take time with large datasets
- Consider implementing pagination or chunking for very large databases

---

## Next Steps

1. **View Available Images**: Call `/api/products/images/available`
2. **Auto-Link Products**: Call `POST /api/products/batch/auto-link-images`
3. **Verify Links**: Call `/api/products/:id/find-image-match` for spot checks
4. **Configure Frontend**: Set up image serving as shown above
5. **Display Images**: Update frontend components to show product images

---

## Support

For issues or questions about the image linking system, check:
- Product model: `qwickmed-backend/models/Product.js`
- Controller functions: `qwickmed-backend/controllers/productController.js`
- Routes: `qwickmed-backend/routes/productRoutes.js`
