# Admin Panel Guide

## Quick Start

### 1. Access Admin Panel
- Navigate to `/admin` in your browser
- If this is your first time, you'll see the registration page

### 2. Create Admin Account (First Time Only)
- Choose a secure username (minimum 3 characters)
- Create a strong password that includes:
  - At least 8 characters
  - One uppercase letter
  - One number
  - One special character (!@#$%^&*)
- Confirm your password
- Click "Create Admin Account"

### 3. Login to Admin Panel
- Enter your username and password
- Click "Login to Admin Panel"
- You'll see the Admin Dashboard

## Managing Payment Settings

### Change UPI ID

1. **Navigate to Scanner Management Tab**
   - Click the "Scanner Management" tab
   - You'll see the "Payment Scanner Settings" section

2. **Update UPI ID**
   - Find the "UPI ID" field
   - Enter your new UPI ID (e.g., `yourname@bank`)
   - The format is typically: `accountnumber@bankcode`
   
   Common formats:
   - HDFC: `accountnumber@hdfc`
   - ICICI: `accountnumber@icici`
   - SBI: `accountnumber@sbi`
   - Paytm: `mobilenumber@paytm`
   - PhonePe/Google Pay: `mobilenumber@ybl` or `@okhdfcbank`

3. **Save Settings**
   - Click "Save Scanner Settings"
   - You'll see a confirmation message
   - Settings are now active for all users across all browsers

### Upload Custom QR Code

1. **Click Upload Area**
   - In the "QR Code Image" section, click on the upload area
   - Or click "Click to change image" if a QR already exists

2. **Select Image File**
   - Choose a QR code image from your device
   - Supported formats: PNG, JPG, WebP, SVG
   - Recommended size: 200x200px or larger

3. **Verify Image Displays**
   - The image preview will show in the upload area

4. **Save Settings**
   - Click "Save Scanner Settings"
   - The QR code is now active for all users

### View Registered Users

1. **Click "Registered Users" Tab**
   - See all users who have registered in your app
   - Shows user count at the top

2. **User Information**
   - **S.No**: Serial number
   - **Name**: User's display name
   - **Mobile Number**: User's phone number
   - **Registered Date**: When the user signed up

3. **Export Data**
   - You can take screenshots for record keeping
   - Mobile numbers are in the format they were registered

## How It Works Behind the Scenes

### Real-Time Synchronization

When you update the UPI ID or QR code:
1. Settings are saved to the server
2. All active users are notified of changes
3. New users receive the latest settings
4. Settings persist across browser restarts

### Cross-Browser Compatibility

Your scanner settings work in:
- Chrome, Firefox, Safari, Edge
- Facebook Browser and In-App Browser
- Desktop and mobile browsers
- Private/Incognito mode

### No Cache Issues

The system automatically:
- Bypasses browser cache for payment settings
- Forces fresh data on every access
- Uses server-side storage (not device storage)

## What Users See

### When Depositing

1. User goes to Wallet → Deposit
2. Selects a deposit amount
3. Sees your UPI ID
4. Sees your QR code (or auto-generated one)
5. Can copy UPI or scan QR
6. Completes payment in their UPI app

### QR Code Display Options

- **If you upload a custom QR**: Users see your image
- **If you don't upload**: System auto-generates a QR code from your UPI ID

## Common Tasks

### Change UPI Provider

1. Update the UPI ID field with new provider's format
2. If you have a QR code from the new provider, upload it
3. Save settings
4. Done! All users will see the new details

### Fix Typo in UPI ID

1. Edit the UPI ID field
2. Correct the typo
3. Save settings
4. Affects all users immediately

### Update QR Code

1. Click "click to change image" in QR Code section
2. Select new QR code image
3. Save settings
4. Old QR code is replaced immediately

## Security Tips

1. **Keep Login Credentials Safe**
   - Don't share your admin password
   - Use a strong, unique password

2. **Verify UPI ID**
   - Double-check the UPI ID before saving
   - Wrong UPI means deposits go to wrong account

3. **Backup QR Code**
   - Keep a backup of your QR code image
   - Helps if you need to restore it later

4. **Monitor Users**
   - Regularly check registered users list
   - Watch for suspicious registrations

## Troubleshooting

### Can't Login

- Verify username and password are correct
- Check Caps Lock is not on
- Clear browser cache and try again

### Settings Not Saving

1. Check your internet connection
2. Try again in a different browser
3. Clear browser cache
4. Check browser console (F12) for error messages

### Users Report Wrong UPI

1. Verify the UPI ID in admin panel
2. Check if user's cache needs clearing
3. Have user try in a different browser
4. Use incognito/private mode for testing

### QR Code Not Showing

1. Verify image file size (should be < 1MB)
2. Try a different image format (PNG recommended)
3. Clear cache and reload
4. Check file is a valid image

## Support

For technical issues:
1. Check browser console (Press F12)
2. Look for error messages starting with `[v0]`
3. Take a screenshot of the error
4. Contact technical support with screenshot

## Session Management

- Your login session persists for this browser
- Logging out clears your session
- Opening admin panel in new browser requires re-login
- Use "Back" button to return to main site

## Next Steps

1. Test your UPI ID by having a user deposit
2. Verify the amount reaches your account
3. Monitor registered users regularly
4. Update QR code if you change UPI provider
