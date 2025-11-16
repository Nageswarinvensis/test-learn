# 🌐 Complete Catch-All Routing System Documentation

## 📋 **Overview**

This document explains the sophisticated routing system implemented in your Next.js Invensis Learning application. The system uses a catch-all route pattern with intelligent URL parsing to handle complex international course training platforms.

---

## 🏗️ **Routing Architecture**

### **1. Catch-All Route Pattern**
```
File: app/[[...path]]/page.jsx
Route: /* (handles ALL URLs not matched by specific routes)
```

The `[[...path]]` is a **catch-all route** that:
- Captures any number of URL segments
- Passes them as an array to the page component
- Allows dynamic routing without pre-defining every route
- Serves as a fallback for unmatched routes

### **2. Route Hierarchy**

#### **Specific Routes (Higher Priority)**
```
/app/blog/page.jsx                 → Blog listing page
/app/blog/[id]/page.jsx           → Individual blog posts
/app/category/page.jsx            → Category listings
/app/webinar/page.jsx             → Webinar listings
/app/webinar/[id]/page.jsx        → Individual webinars
/app/info/[slug]/page.jsx         → Information pages
/app/assessments/page.jsx         → Assessment listings
/app/assessments/[category]/page.jsx     → Category assessments
/app/assessments/[category]/[id]/page.jsx → Specific assessments
/app/login/page.jsx               → Authentication login
/app/register/page.jsx            → User registration
/app/dashboard/page.jsx           → Protected user dashboard
```

#### **Catch-All Route (Fallback)**
```
app/[[...path]]/page.jsx          → Everything else
```

---

## 🔍 **URL Pattern Analysis**

### **Supported URL Patterns**

#### **1. Generic Routes**
```
/                           → Home page
/courses                   → All courses listing
/agile-certification       → Category page
/pmp-certification         → Individual course page
/pmp-training/new-york     → Course + city page
```

#### **2. Country-Specific Routes**
```
/us                        → US home page
/us/courses               → US courses
/us/agile-certification   → US category page
/us/pmp-certification     → US course page
/us/pmp-training/new-york → US course + city
/in/courses               → India courses
/de/pmp-training/berlin   → German course + city
```

#### **3. Complex Multi-Level Routes**
```
/business-units                    → Business units page
/us/business-units                → US business units
/courses/business-units           → Business units courses
/us/courses/business-units        → US business units courses
```

---

## ⚙️ **How the Routing System Works**

### **Step 1: Route Matching**
```javascript
// When URL: /us/pmp-training/new-york is accessed
1. Next.js checks specific routes first
2. No match found, falls back to catch-all route
3. Catches path: ['us', 'pmp-training', 'new-york']
4. Passes to app/[[...path]]/page.jsx
```

### **Step 2: URL Parsing**
```javascript
// Route parsing logic
const path = ['us', 'pmp-training', 'new-york'];

// Country detection: First segment is 2 letters?
if (firstSegment.length === 2) {
  country = 'us';           // Valid country code
  rest = ['pmp-training', 'new-york'];  // Remaining segments
}
```

### **Step 3: Page Type Detection**
```javascript
function detectPageType(slug) {
  // Returns one of:
  // 'generic-home', 'country-home'
  // 'generic-courses', 'country-courses'
  // 'generic-category', 'country-category'
  // 'generic-course', 'country-course'
  // 'city-course', 'country-city-course'
}
```

### **Step 4: Component Rendering**
```javascript
switch (pageType) {
  case 'country-city-course':
    return <Course 
      country={country} 
      data={data} 
      layout="country-city" 
      course={rest[0]} 
      city={rest[1]} 
    />;
  // ... other cases
}
```

---

## 🧩 **Component Architecture**

### **Page Components (Layout Types)**

#### **1. Home Component**
```javascript
// Handles both generic and country-specific home pages
<Home data={data} layout="generic" />
<Home country={country} data={data} layout="country" />
```

#### **2. Courses Component**
```javascript
// Handles course listings
<Courses data={data} layout="generic" />
<Courses country={country} data={data} layout="country" />
```

#### **3. Category Component**
```javascript
// Handles category pages
<Category data={data} layout="generic" category={rest[0]} />
<Category country={country} data={data} layout="country" category={rest[0]} />
```

#### **4. Course Component**
```javascript
// Handles individual course pages (most complex)
<Course data={data} layout="generic" course={rest[0]} />
<Course country={country} data={data} layout="country" course={rest[0]} />
<Course data={data} layout="city" course={rest[0]} city={rest[1]} />
<Course country={country} data={data} layout="country-city" course={rest[0]} city={rest[1]} />
```

---

## 🌍 **International Routing Logic**

### **Country Code Validation**
```javascript
// Intelligent 2-letter country detection
if (firstSegment.length === 2) {
  country = firstSegment;  // 'us', 'in', 'de', 'uk', etc.
}

// Invalid country attempts (3+ letters) → 404
if (firstSegment.length > 2 && /^[a-z]+$/i.test(firstSegment)) {
  return 'invalid-country';  // Returns 404
}
```

### **Supported Countries (Examples)**
```javascript
// From constants.js - supports major countries
const COUNTRIES = ['us', 'in', 'uk', 'de', 'ca', 'au', ...];
```

### **City Handling**
```javascript
// City URLs (no trailing slash requirement)
'/pmp-training/new-york'     → Course + city
'/pmp-training/boston-ma'    → Course + city with state
```

---

## 📊 **SEO and Metadata**

### **Dynamic Metadata Generation**
```javascript
export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const path = (resolvedParams.path || []).join('/');
  const { data } = await fetchPageData(path);

  return {
    title: data.seoTitle || data.title,
    description: data.seoDescription || '',
    robots: data.index === false ? 'noindex' : 'index, follow',
    alternates: { canonical: `https://invensislearning.com/${path}` },
  };
}
```

### **Static Generation (SSG)**
```javascript
export async function generateStaticParams() {
  // Pre-generates pages for better SEO
  const paths = [
    { path: [] },                          // /
    { path: ['courses'] },                 // /courses
    { path: ['us'] },                     // /us
    { path: ['us', 'courses'] },          // /us/courses
    // ... hundreds more combinations
  ];
}
```

---

## 🔌 **Data Integration**

### **CMS API Integration**
```javascript
async function fetchPageData(slug) {
  try {
    const res = await fetch(`https://cms.invensislearning.com/api/page?slug=/${slug}`, {
      next: { revalidate: 60 },  // Cache for 60 seconds
    });
    
    if (!res.ok) return { data: null, pageType: null };
    const data = await res.json();
    const pageType = detectPageType(slug);
    return { data, pageType };
  } catch {
    // Fallback to mock data if CMS is unavailable
    const data = getMockData(slug);
    const pageType = detectPageType(slug);
    return { data, pageType };
  }
}
```

### **Fallback Mock Data**
```javascript
// Provides demo content when CMS is not available
function getMockData(slug) {
  // Generates realistic sample content for:
  // - Home pages (generic + country)
  // - Course listings
  // - Category pages
  // - Individual courses
  // - City-specific courses
}
```

---

## 🎯 **Route Examples with Expected Output**

### **Home Pages**
```
URL: /                    → Home Component (generic)
URL: /us/                 → Home Component (US layout)
URL: /in/                 → Home Component (India layout)
```

### **Course Listings**
```
URL: /courses             → Courses Component (generic)
URL: /us/courses          → Courses Component (US layout)
URL: /in/courses          → Courses Component (India layout)
```

### **Category Pages**
```
URL: /agile-certification          → Category Component (generic)
URL: /us/agile-certification       → Category Component (US layout)
URL: /in/project-management        → Category Component (India layout)
```

### **Course Pages**
```
URL: /pmp-certification                    → Course Component (generic)
URL: /us/pmp-certification                 → Course Component (US layout)
URL: /pmp-training/new-york                → Course Component (city)
URL: /us/pmp-training/boston-ma            → Course Component (US city)
```

### **Complex Multi-Level**
```
URL: /business-units                       → Generic business units
URL: /us/business-units                    → US business units
URL: /courses/business-units               → Business units courses
URL: /us/courses/business-units            → US business units courses
```

---

## ⚡ **Performance Optimizations**

### **1. Static Generation**
- Pre-generates 1000+ page combinations
- Reduces server load and improves SEO
- Automatic revalidation every 60 seconds

### **2. Intelligent Caching**
```javascript
// API calls cached for 60 seconds
next: { revalidate: 60 }
```

### **3. Fallback Strategy**
- CMS unavailable? → Mock data served
- Invalid routes? → 404 pages
- Slow API? → Cached responses

### **4. Route Prioritization**
```javascript
// Specific routes checked first
const specificRoutes = ['blog', 'category', 'webinar', 'info', 'assessments', 'about-us'];
if (path.length > 0 && specificRoutes.includes(path[0])) {
  notFound();  // Delegate to specific route
}
```

---

## 🔧 **Error Handling**

### **404 Handling**
```javascript
// When page data is not found
if (!data) notFound();

// For invalid country attempts
case 'invalid-country':
  notFound();
```

### **Graceful Degradation**
- CMS down → Mock data served
- Invalid URLs → 404 pages
- Missing components → Error boundaries

---

## 🚀 **Production Benefits**

### **1. SEO Excellence**
- Dynamic metadata per page
- Proper canonical URLs
- Structured data ready
- Sitemap generation

### **2. International Ready**
- Country-specific layouts
- Localized content support
- Proper URL structure

### **3. Developer Experience**
- Single catch-all file
- Component-based rendering
- Type-safe routing
- Easy maintenance

### **4. Performance**
- Static generation
- Intelligent caching
- Optimized component rendering

---

## 📈 **Scalability**

### **Adding New Countries**
```javascript
// Just add to COUNTRIES array
const COUNTRIES = ['us', 'in', 'uk', 'de', 'ca', 'au', 'fr', 'es', ...];
```

### **Adding New Page Types**
```javascript
// Extend detectPageType() and switch statement
case 'workshop':
  return <Workshop data={data} layout={country ? "country" : "generic"} />;
```

### **New Components**
```javascript
// Add new layout types
case 'webinar':
  return <Webinar data={data} layout={country ? "country" : "generic"} />;
```

---

## 🎯 **Key Implementation Files**

### **1. Main Route Handler**
```
app/[[...path]]/page.jsx     → 350 lines, complete routing logic
```

### **2. Component Files**
```
src/components/Home.jsx       → Home page component
src/components/Courses.jsx    → Courses listing component
src/components/Category.jsx   → Category page component
src/components/Course.jsx     → Course detail component (most complex)
```

### **3. Configuration Files**
```
src/lib/categories.js         → Category definitions
src/lib/constants.js          → Country codes and constants
```

### **4. Authentication Integration**
```
app/login/page.jsx           → Authentication pages
app/register/page.jsx
app/dashboard/page.jsx
```

---

## 🔗 **Integration with Authentication**

### **Protected Routes**
```javascript
// Authentication pages have their own specific routes
/app/login/page.jsx
/app/register/page.jsx  
/app/dashboard/page.jsx  // Protected by middleware

// Catch-all route still handles everything else
app/[[...path]]/page.jsx
```

### **Navigation Integration**
```javascript
// Navigation component shows different menus based on auth state
// Protected routes redirect to login when unauthenticated
```

This routing system provides a robust, scalable foundation for your international training platform while maintaining excellent SEO and performance characteristics.