# 🚀 Samajika UI Redesign - Quick Reference Guide

## Color Scheme
```css
--primary-green: #22c55e    /* Main CTA, accents, highlights */
--primary-yellow: #eab308   /* Secondary accents, interactions */
--dark-text: #1f2937        /* Primary text */
--light-text: #6b7280       /* Secondary text */
--border-color: #e5e7eb     /* Dividers, borders */
--bg-light: #f9fafb         /* Light backgrounds */
--bg-white: #ffffff         /* Card backgrounds */
```

## Shadow System
```css
--shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);      /* Subtle */
--shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);       /* Cards */
--shadow-lg: 0 10px 25px rgba(0, 0, 0, 0.15);    /* Hover */
--shadow-xl: 0 20px 50px rgba(0, 0, 0, 0.2);     /* Modals */
```

## Authentication Pages

### Login Component
- Path: `src/components/Login.jsx`
- Uses: `.auth-container`, `.auth-card`, `.auth-form`
- Features: Gradient background, smooth animations, error handling

### Signup Component
- Path: `src/components/Signup.jsx`
- Uses: Same auth classes as login
- Features: Password validation, confirmation, error messaging

**Both Use:**
```jsx
<div className="auth-container">
  <div className="auth-card">
    <div className="auth-header">
      <h1>Title</h1>
      <p>Subtitle</p>
    </div>
    <form className="auth-form">
      <div className="form-group">
        <label>Label</label>
        <input type="email" />
      </div>
      <button className="auth-button">Submit</button>
    </form>
  </div>
</div>
```

## Feed Component

### Structure
```jsx
<div className="feed-container">
  <header className="feed-header">
    <div className="header-content">
      <div className="header-logo">App Name</div>
      <div className="header-actions">
        <div className="user-info">User details</div>
        <button className="logout-button">Logout</button>
      </div>
    </div>
  </header>
  
  <main className="feed-content">
    {/* Post Creator */}
    {/* Posts List */}
  </main>
</div>
```

### Post Creator
```jsx
<div className="post-creator">
  <div className="post-creator-header">
    <div className="post-creator-icon">Icon</div>
    <h3>Create a Post</h3>
  </div>
  <form className="post-form">
    <textarea className="post-textarea" />
    <ImageUploadPreview />
    <div className="post-actions">
      <button className="post-button">Post</button>
    </div>
  </form>
</div>
```

### Post Card
```jsx
<article className="post-card">
  <div className="post-card-header">
    <div className="post-author">
      <div className="post-avatar">Initials</div>
      <div className="post-author-info">
        <div className="post-author-email">email@example.com</div>
        <div className="post-timestamp">5m ago</div>
      </div>
    </div>
  </div>
  
  <div className="post-card-content">
    <p className="post-text">Content</p>
    <img className="post-image" src="image.jpg" />
  </div>
  
  <div className="post-card-footer">
    <div className="post-stat">❤️ <strong>0</strong> Likes</div>
    <div className="post-stat">💬 <strong>0</strong> Comments</div>
  </div>
</article>
```

## Image Upload Component

### Props
```jsx
<ImageUploadPreview
  onImageSelect={(imageData) => {}} // Called with { file, preview }
  image={selectedImage}              // Current image or null
  onImageRemove={() => {}}           // Called to remove image
/>
```

### Usage
```jsx
const [selectedImage, setSelectedImage] = useState(null);

<ImageUploadPreview
  onImageSelect={setSelectedImage}
  image={selectedImage}
  onImageRemove={() => setSelectedImage(null)}
/>
```

### Return Data
```javascript
{
  file: File,           // JavaScript File object
  preview: "data:image/png;base64,..." // Base64 string for display
}
```

## Button Styles

### Primary Button (Green)
```jsx
<button className="auth-button">Login</button>
// or
<button className="post-button">Post</button>
```

### Logout Button (Red)
```jsx
<button className="logout-button">Logout</button>
```

## Form Inputs

### Standard Input
```jsx
<div className="form-group">
  <label htmlFor="email">Email</label>
  <input
    id="email"
    type="email"
    placeholder="you@example.com"
  />
</div>
```

### Textarea
```jsx
<textarea
  className="post-textarea"
  placeholder="What's on your mind?"
  style={{ minHeight: '120px' }}
/>
```

## Responsive Breakpoints

### CSS Media Queries
```css
/* Tablet and below */
@media (max-width: 768px) {
  /* Adjust padding, font sizes */
}

/* Mobile */
@media (max-width: 480px) {
  /* Compact spacing, single column */
}
```

## Animation Classes

### Built-in Animations
- `slideUp`: Cards and modals sliding in from bottom
- `fadeIn`: Post creator fading in
- `zoomIn`: Image preview zooming in
- `float`: Floating icon effect
- `spin`: Loading spinner
- `shake`: Error messages

### Custom Hover Effects
- Buttons: `translateY(-2px)` with shadow increase
- Cards: `translateY(-4px)` with shadow
- Links: Underline animation

## Dark Mode Support

The design includes dark mode support via:
```css
@media (prefers-color-scheme: dark) {
  :root {
    --dark-text: #f3f4f6;      /* Inverted */
    --bg-white: #1f2937;        /* Dark background */
    --bg-light: #111827;        /* Darker light */
  }
}
```

## Accessibility Features

- ✅ Semantic HTML (article, main, header, nav)
- ✅ ARIA labels on form inputs
- ✅ Keyboard navigation support
- ✅ Focus states visible
- ✅ High contrast colors
- ✅ Reduced motion support
- ✅ Proper heading hierarchy

## Common Patterns

### Show Loading State
```jsx
{loading ? (
  <div className="loading-container">
    <div className="loading-spinner"></div>
    <div className="loading-text">Loading...</div>
  </div>
) : (
  <div>Content</div>
)}
```

### Show Empty State
```jsx
{posts.length === 0 ? (
  <div className="posts-empty">
    <div className="posts-empty-icon">📝</div>
    <p className="posts-empty-text">No posts yet</p>
    <p className="posts-empty-subtext">Be the first to post!</p>
  </div>
) : (
  <div>Posts</div>
)}
```

### Error Message
```jsx
{error && <div className="auth-error">{error}</div>}
```

## Spacing Scale

```css
12px  /* Compact spacing */
16px  /* Standard spacing */
20px  /* Comfortable spacing */
24px  /* Generous spacing */
32px  /* Extra spacing between sections */
```

## Border Radius Scale

```css
8px   /* Small elements (icons, badges) */
12px  /* Input fields, small buttons */
16px  /* Post cards, medium components */
24px  /* Auth cards, large components */
50%   /* Circular elements (avatars, icons) */
```

## Font Sizes

```css
12px  /* Small text, timestamps */
13px  /* Secondary text, labels */
14px  /* Form labels, body text */
15px  /* Body text, post content */
16px  /* Large body text, buttons */
18px  /* Section headers */
28px  /* Page titles */
32px  /* Large titles */
```

## Font Weights

```css
400   /* Regular body text */
500   /* Medium emphasis */
600   /* Strong emphasis, labels */
700   /* Bold, headings */
```

## Common Selectors

```css
/* Text colors */
color: var(--dark-text);     /* Primary */
color: var(--light-text);    /* Secondary */

/* Backgrounds */
background: var(--bg-white); /* Cards */
background: var(--bg-light); /* Pages */

/* Borders */
border-color: var(--border-color);

/* Shadows */
box-shadow: var(--shadow-md);
```

## Quick Debugging

### Check if styles aren't applying
1. Verify class name in HTML
2. Check CSS selectors in App.css
3. Ensure App.css is imported
4. Check for conflicting inline styles
5. Open DevTools and inspect element

### Component not showing
1. Check imports
2. Verify component is exported
3. Check routing configuration
4. Check browser console for errors

### Image upload not working
1. Check ImageUploadPreview props
2. Verify file input accepts images
3. Check console for FileReader errors
4. Verify image preview URL is valid

## Performance Tips

- Use `useCallback` for functions passed as props
- Use `useEffect` dependencies correctly
- Lazy load components if needed
- Optimize images before upload
- Use CSS Grid/Flexbox for layouts

## File Structure

```
samajika/
├── src/
│   ├── App.css (934 lines - all styles)
│   ├── App.jsx
│   ├── components/
│   │   ├── Login.jsx
│   │   ├── Signup.jsx
│   │   ├── Feed.jsx
│   │   └── ImageUploadPreview.jsx (NEW)
│   ├── AuthContext.jsx
│   ├── firebase.js
│   └── ...
```

## Next Steps

1. Test responsive design on mobile
2. Test dark mode on supported browsers
3. Test keyboard navigation
4. Test with screen readers
5. Optimize images for web
6. Consider adding more features:
   - Like/unlike posts
   - Comment functionality
   - User profiles
   - Search functionality

---

**Remember:** All styling uses CSS classes from App.css. Avoid inline styles when possible for consistency!