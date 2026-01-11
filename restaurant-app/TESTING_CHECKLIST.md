# Testing Checklist - Restaurant Management System

## 🔑 Login & Authentication

### Owner Login
1. Navigate to login page
2. Enter owner credentials (email + password)
3. Verify redirect to `/owner/dashboard`
4. Check navbar shows "Dashboard" link (not Menu/Cart)

### Customer Login
1. Navigate to login page
2. Enter customer credentials
3. Verify redirect to `/customer/menu`
4. Check navbar shows "Menu" and "Cart" links

---

## 🛒 Customer Cart Page Layout

### Desktop View (≥1024px)
1. Navigate to `/customer/cart` with items in cart
2. **Verify Layout:**
   - ✅ Cart items displayed in left column
   - ✅ Cart summary (table input + totals + checkout) in right column
   - ✅ Right column is sticky and stays visible when scrolling
   - ✅ No horizontal overflow
   - ✅ All elements properly aligned

### Mobile View (<1024px)
1. Resize browser to mobile width (<768px) or use device
2. Navigate to `/customer/cart`
3. **Verify Layout:**
   - ✅ Cart items appear first (top)
   - ✅ Cart summary appears below items
   - ✅ No elements slide out of view
   - ✅ All buttons and inputs are accessible
   - ✅ Table number input is visible and functional

### Functionality
1. Add items to cart from menu
2. Navigate to cart page
3. Enter table number (e.g., "T5")
4. Verify quantity controls (+/-) work
5. Click "Proceed to Checkout"
6. Verify order is placed successfully
7. Verify cart clears after order

---

## 👑 Owner Dashboard - API Verification

### Active Orders Tab
1. Login as owner
2. Navigate to Owner Dashboard
3. Click "Active Orders" tab
4. **Verify:**
   - ✅ Orders load without errors
   - ✅ No "Failed to fetch active orders" message
   - ✅ Orders display with table numbers
   - ✅ Status badges show correctly
   - ✅ Status update buttons work (Ordered → Preparing → Served)
   - ✅ Auto-refresh works (updates every 10 seconds)

### Order History Tab
1. Click "Order History" tab
2. **Verify:**
   - ✅ Orders load without errors
   - ✅ No "Failed to fetch order history" message
   - ✅ Filter buttons work (All/Billed/Served)
   - ✅ Table displays correctly
   - ✅ "View Invoice" button appears for billed orders

### Network Tab Checks
1. Open browser DevTools → Network tab
2. Navigate to Owner Dashboard
3. **Verify API Calls:**
   - ✅ `GET /api/orders/active-orders` returns 200
   - ✅ `GET /api/orders/all-orders` returns 200
   - ✅ Request headers include `Authorization: Bearer <token>`
   - ✅ Response contains JSON array of orders

### Backend Logs
1. Check backend console
2. **Verify:**
   - ✅ No 401 (Unauthorized) errors
   - ✅ No 403 (Forbidden) errors
   - ✅ No 500 (Server Error) errors
   - ✅ Routes are being hit correctly

### Common Issues to Check
- **CORS Errors:** Check if backend CORS is configured
- **Token Missing:** Verify token is in localStorage
- **Route Conflicts:** Ensure `/active-orders` comes before `/:orderId` in routes
- **Role Mismatch:** Verify user role is "owner" in JWT token

---

## 🧾 ESLint Warnings - Verification

### Check Console
1. Open browser DevTools → Console tab
2. **Verify:**
   - ✅ No "unused variable" warnings
   - ✅ No "unused import" warnings
   - ✅ No "missing dependency" warnings in useEffect

### Code Quality
1. Check for:
   - ✅ No unused imports (Menu, Cart, navigate where not needed)
   - ✅ All useEffect hooks have proper dependencies
   - ✅ useCallback used for functions in useEffect dependencies

---

## 📋 Quick Test Flow

### Complete End-to-End Test
1. **Customer Flow:**
   - Login as customer
   - Browse menu → Add 3 items to cart
   - Go to cart → Verify layout (desktop + mobile)
   - Enter table number "T10"
   - Place order → Verify success message

2. **Owner Flow:**
   - Login as owner
   - View Active Orders → Verify orders appear
   - Update order status: Ordered → Preparing → Served
   - Click "Generate Bill" → Verify invoice page loads
   - Go to Order History → Verify billed order appears
   - Click "View Invoice" → Verify invoice displays

3. **Error Handling:**
   - Disconnect backend → Verify error messages appear
   - Click "Retry" button → Verify it works
   - Reconnect backend → Verify data loads

---

## ✅ Success Criteria

- [ ] Cart layout works perfectly on desktop and mobile
- [ ] Owner dashboard loads all orders without errors
- [ ] No ESLint warnings in console
- [ ] All API calls include proper authentication
- [ ] Error states display user-friendly messages
- [ ] Retry buttons work when errors occur

---

## 🐛 Debugging Tips

### If Active Orders Don't Load:
1. Check Network tab for failed requests
2. Verify token exists: `localStorage.getItem('token')`
3. Check backend logs for errors
4. Verify route order in `backend/routes/order.js`
5. Test endpoint directly: `curl -H "Authorization: Bearer <token>" http://localhost:5000/api/orders/active-orders`

### If Cart Layout Breaks:
1. Check browser console for CSS errors
2. Verify grid layout is applied
3. Test with different screen sizes
4. Check for conflicting CSS rules

### If ESLint Warnings Persist:
1. Check exact warning message
2. Remove unused imports/variables
3. Use useCallback for functions in useEffect
4. Add proper dependency arrays

