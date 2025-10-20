# Style Isolation Fix - Shadow DOM Implementation

## Problem
The PromptFlow extension was injecting global CSS (including Tailwind) into host pages, causing:
- Host page styles to be overridden/broken
- Different styling on n8n vs other pages
- Browser-wide styling issues

## Solution
Implemented **Shadow DOM** for complete style isolation:
- React app renders inside a shadow root
- CSS is injected only into the shadow DOM
- No style leakage to/from host pages

## Changes Made

### 1. `src/content.jsx` - Shadow DOM Setup
**Before:**
```jsx
import './index.css'  // Global CSS injection ❌
const root = document.createElement('div')
document.body.appendChild(root)
```

**After:**
```jsx
// Create isolated shadow DOM container
const hostElement = document.createElement('div')
const shadowRoot = hostElement.attachShadow({ mode: 'open' })

// Inject CSS only into shadow DOM
const cssUrl = chrome.runtime.getURL('src/index.css')
const response = await fetch(cssUrl)
const styleElement = document.createElement('style')
styleElement.textContent = await response.text()
shadowRoot.appendChild(styleElement)
```

### 2. `manifest.json` - Web Accessible Resources
Added CSS to web_accessible_resources so it can be fetched:
```json
"web_accessible_resources": [
    {
        "resources": ["injection.js", "src/index.css"],
        "matches": ["<all_urls>"]
    }
]
```

## Benefits
✅ Complete style isolation - host page unaffected
✅ PromptFlow styles work consistently across all sites
✅ No more global CSS pollution
✅ Better extension security (sandboxed DOM)

## Testing Steps

### 1. Rebuild Extension
```bash
npm run build
```

### 2. Reload Extension
1. Open `chrome://extensions/`
2. Find "PromptFlow"
3. Click "Reload" button

### 3. Test on Different Sites

**Test A: n8n Page**
1. Navigate to your n8n instance
2. Verify ContentPage widget appears correctly
3. Check that n8n's own styles are NOT affected
4. Test workflow generation

**Test B: Any Other Website**
1. Visit any website (e.g., github.com, google.com)
2. Enable PromptFlow content script
3. Verify no style changes to the host page
4. Verify PromptFlow widget looks correct

**Test C: Browser DevTools**
```
1. Right-click PromptFlow widget → Inspect
2. You should see: #shadow-root (open)
3. Styles are inside shadow root
4. Host page <body> has no PromptFlow styles
```

## Known Limitations

### Font Loading
If custom fonts don't load, add them to web_accessible_resources:
```json
"resources": ["injection.js", "src/index.css", "fonts/*"]
```

### External Resources
Images/icons must also be in web_accessible_resources if using chrome.runtime.getURL()

### Event Propagation
- Most events work normally
- Some events (like focus) may need special handling
- Click events on host page work fine

## Troubleshooting

### Widget Not Visible
**Issue:** Shadow DOM renders but ContentPage doesn't appear
**Fix:** Check browser console for errors. Ensure `src/index.css` is being fetched.

### Styles Not Applied
**Issue:** Widget renders but has no styling
**Fix:** 
1. Check Network tab for CSS fetch errors
2. Verify `web_accessible_resources` in manifest
3. Ensure CSS is compiled in build output

### Portal/Modal Issues
**Issue:** Modals or tooltips render outside shadow DOM
**Fix:** Update portal targets to use shadowRoot:
```jsx
// Before
ReactDOM.createPortal(modal, document.body)

// After  
ReactDOM.createPortal(modal, shadowRoot)
```

### Clipboard Still Failing
**Issue:** Navigator.clipboard requires secure context
**Fix:** Already implemented execCommand fallback in copyToClipboard()

## Technical Details

### Shadow DOM Basics
- Creates isolated DOM subtree
- Styles inside shadow root don't affect outside
- Outside styles don't affect inside
- Events can bubble out (with some exceptions)

### Performance Impact
- Minimal: Shadow DOM is browser-native
- CSS fetch happens once on load
- No runtime overhead

### Browser Support
- Chrome/Edge: Full support ✅
- Firefox: Full support ✅
- Safari: Full support ✅

## Rollback (If Needed)

If you need to revert to global CSS injection:

```jsx
// src/content.jsx
import './index.css'

const root = document.createElement('div')
root.id = '__promptflow'
document.body.appendChild(root)
```

Remove from manifest.json:
```json
"web_accessible_resources": [...]  // Remove this section
```

## Next Steps

- ✅ Shadow DOM isolation implemented
- ✅ Manifest updated with web_accessible_resources
- ⏳ Test on n8n and other sites
- ⏳ Verify clipboard functionality still works
- ⏳ Check drag-and-drop behavior

---

**Status:** ✅ Implementation Complete - Ready for Testing
**Last Updated:** 2025-10-20
