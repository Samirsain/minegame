# Quick Reference Card - Scanner & UPI System

## For Admins

### Access Admin Panel
```
URL: /admin
First Time: Create admin account
Then: Login with username & password
```

### Update UPI ID
1. Navigate to `/admin`
2. Click "Scanner Management" tab
3. Find "UPI ID" field
4. Enter new UPI (e.g., `yourname@bank`)
5. Click "Save Scanner Settings"
6. ✅ All users now see the new UPI

### Upload QR Code
1. In Scanner Management tab
2. Click the upload area under "QR Code Image"
3. Select image file from computer
4. Click "Save Scanner Settings"
5. ✅ All users now see the new QR

### Check Registered Users
1. In Admin Panel
2. Click "Registered Users" tab
3. See all user names, mobile numbers, registration dates

---

## For Developers

### Check API Response
```bash
# Get current config
curl https://your-app.com/api/scanner

# Expected response:
{
  "upiId": "9479569520@ybl",
  "qrCode": "data:image/png;base64,...",
  "lastUpdated": "2024-04-11T10:30:45Z"
}
```

### Update Config via API
```javascript
const response = await fetch('/api/scanner', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    upiId: 'new@bank',
    qrCode: 'data:image/...' // optional
  })
})
```

### Use in Component
```typescript
import { useScannerConfig } from '@/hooks/use-scanner-config'

const { upiId, qrCode, loading } = useScannerConfig()
```

---

## File Locations

| Purpose | File Location |
|---------|---------------|
| Admin Panel | `/app/admin/page.tsx` |
| Deposit Page | `/app/wallet/deposit/page.tsx` |
| API Endpoint | `/app/api/scanner/route.ts` |
| Config Hook | `/hooks/use-scanner-config.ts` |
| Middleware | `/middleware.ts` |
| Meta Tags | `/app/layout.tsx` |

---

## Troubleshooting

### "Settings not saving"
1. Check internet connection
2. Look at F12 → Network tab
3. Verify `/api/scanner` response
4. Try in different browser

### "Users don't see update"
1. Have them clear cache (Ctrl+Shift+Delete)
2. Try in incognito window
3. Wait 30 seconds (polling interval)
4. Try different browser

### "Wrong UPI showing"
1. Go to `/admin`
2. Check "Scanner Management" tab
3. Verify UPI ID is correct
4. Click Save again
5. Test in deposit page

### "QR code not showing"
1. Check image size (< 1MB)
2. Try PNG format
3. Upload again
4. Clear browser cache
5. Try in incognito

### "Works in Chrome but not Firefox"
1. Both browsers use same API
2. Clear Firefox cache
3. Check in Firefox DevTools (F12)
4. Try about:blank page then return
5. Check Firefox privacy settings

---

## Common UPI Formats

```
HDFC Bank:      accountnumber@hdfc
ICICI Bank:     accountnumber@icici
SBI:            accountnumber@sbi
Axis Bank:      accountnumber@axisbank
Paytm:          mobilenumber@paytm
Google Pay:     mobilenumber@ybl or @okhdfcbank
PhonePe:        mobilenumber@ybl
WhatsApp:       mobilenumber@ybl
```

---

## How It Works (Simple)

```
Admin Updates → Server Stores → All Users See Update
               (API Endpoint)   (All Browsers)
```

### Why All Browsers See Same Settings?

```
❌ localStorage (Device/Browser Specific)
  └─ Different for each browser, each device

✅ Server/API (Centralized)
  └─ Same for all browsers, all devices
  └─ Available across desktop and mobile
```

---

## Accessing Different Sections

| What | Where | How |
|------|-------|-----|
| Main Game | `/` | Click logo or back button |
| Deposit | `/wallet/deposit` | Wallet → Deposit |
| Wallet | `/wallet` | Click wallet icon |
| Profile | `/profile` | Click profile icon |
| Referral | `/referral` | Share → Referral |
| Admin Panel | `/admin` | Direct URL or admin link |

---

## Real-Time Updates

### Polling Schedule
- Every 30 seconds: Check for admin updates
- No server push needed
- Works with any internet connection
- Minimal bandwidth usage

### When Does User See Update?
- Immediately if they refresh page
- Within 30 seconds if already on page
- On next app open if closed

---

## Testing Checklist

### As Admin
- [ ] Can access `/admin`
- [ ] Can login with credentials
- [ ] Can update UPI ID
- [ ] Can upload QR image
- [ ] Settings save successfully
- [ ] Can view registered users

### As User (Deposit)
- [ ] See updated UPI ID
- [ ] See QR code (custom or auto-generated)
- [ ] Can copy UPI address
- [ ] Can download QR image
- [ ] Can complete payment flow

### Cross-Browser
- [ ] Chrome shows same UPI/QR
- [ ] Firefox shows same UPI/QR
- [ ] Safari shows same UPI/QR
- [ ] Incognito shows same UPI/QR
- [ ] Mobile browser shows same

### After Admin Update
- [ ] User 1 sees update in < 30 sec
- [ ] User 2 sees update in < 30 sec
- [ ] Different browser sees update
- [ ] Mobile user sees update

---

## Key Points

🔑 **Server-Based Storage**
- Not device/browser specific
- Everyone sees same settings
- Updates work instantly

🔑 **Cross-Browser Compatible**
- Works everywhere
- No storage conflicts
- Facebook browser supported

🔑 **Fallback Protection**
- If API down, uses cache
- Payment flow never breaks
- Auto-recovery when online

🔑 **No Cache Issues**
- Headers prevent browser caching
- Always fresh data
- Works with all browsers

🔑 **Real-Time Polling**
- Every 30 seconds checks for updates
- Minimal overhead
- Works with all internet speeds

---

## Quick Links

- Admin Panel: `/admin`
- Deposit: `/wallet/deposit`
- API: `/api/scanner`
- Browser Console: `F12` key
- Network Tab: `F12 → Network`
- Clear Cache: `Ctrl+Shift+Delete` or `Cmd+Shift+Delete`

---

## Contact Support

**For Technical Issues:**
1. Open browser console: `F12`
2. Look for errors starting with `[v0]`
3. Check `/api/scanner` response in Network tab
4. Check cache headers are present
5. Take screenshot and contact support

---

## Important Reminders

⚠️ **Double Check UPI Before Saving**
- Incorrect UPI = deposits go to wrong account
- Test with small amount first

⚠️ **Keep Admin Credentials Safe**
- Don't share password
- Don't leave logged in on shared computer
- Use strong password with special chars

⚠️ **Backup QR Code**
- Save copy if switching providers
- Helps for quick restoration

⚠️ **Test Before Going Live**
- Update UPI/QR in test first
- Have test user complete deposit
- Verify money arrives correctly

---

## Version
System Version: v1.0
Last Updated: April 2024
Status: Production Ready ✅
