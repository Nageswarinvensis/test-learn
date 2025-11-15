import { notFound } from 'next/navigation';
import Home from '../../src/components/Home';
import Courses from '../../src/components/Courses';
import Category from '../../src/components/Category';
import Course from '../../src/components/Course';
import { isCategory, CATEGORIES } from '../../src/lib/categories';
import { COUNTRIES } from '../../src/lib/constants';

// --- SSG for known pages ---
export async function generateStaticParams() {
  const paths = [
    { path: [] },
    { path: ['courses'] },
    // Add specific routes (but not category since it has its own route)
    { path: ['blog'] },
    { path: ['webinar'] },
    { path: ['about-us'] },
    { path: ['assessments'] },
  ];

  // Add dynamic routes for blogs
  paths.push({ path: ['blog', 'blog-post'] });

  // Add sample webinar routes
  paths.push({ path: ['webinar', 'evm-techniques'] });

  // Add sample info routes
  paths.push({ path: ['info', 'six-sigma-green-belt-salary'] });

  // Add sample assessment routes
  paths.push({ path: ['assessments', 'project-management'] });
  paths.push({ path: ['assessments', 'project-management', 'assessment-for-project-coordinator'] });

  CATEGORIES.forEach(cat => {
    paths.push({ path: [cat] });
    paths.push({ path: ['assessments', cat] });
    paths.push({ path: ['assessments', cat, 'sample-assessment'] });
    COUNTRIES.forEach(c => paths.push({ path: [c, cat] }));
  });

  return paths;
}

// --- SEO Metadata ---
export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const path = (resolvedParams.path || []).join('/');
  const { data, pageType } = await fetchPageData(path);

  if (!data) {
    return {
      title: 'Page Not Found',
      robots: { index: false, follow: false },
    };
  }

  return {
    title: data.seoTitle || data.title,
    description: data.seoDescription || '',
    robots: data.index === false ? 'noindex' : 'index, follow',
    alternates: { canonical: `https://invensislearning.com/${path}` },
  };
}

// --- Main Page ---
export default async function Page({ params }) {
  const resolvedParams = await params;
  const path = resolvedParams.path || [];
  const fullPath = path.join('/');
  
  // Skip handling if this is a specific route handled elsewhere
  const specificRoutes = ['blog', 'category', 'webinar', 'info', 'assessments', 'about-us'];
  if (path.length > 0 && specificRoutes.includes(path[0])) {
    notFound();
  }

  const { data, pageType } = await fetchPageData(fullPath);

  // 404 / 410
  if (!data) notFound();

// STRICT country validation like Next.js 9.5 routes: /:country([a-z]{2})?
let country = null;

if (path.length > 0) {
  const firstSegment = path[0];
  
  // STRICT: 2-letter segment = country (but only if in valid COUNTRIES list)
  // - Single segment (like /us) = country home (if valid country)
  // - Multi-segment (like /us/courses) = country + content (if valid country)
  if (firstSegment.length === 2) {
    if (COUNTRIES.includes(firstSegment)) {
      country = firstSegment;
    }
    // Invalid 2-letter combos like "hh" are treated as content, not country
  }
  // Single segment routes like /courses, /category, /course-name work normally (non-2-letter)
}

// For backward compatibility, single segment routes like /courses still work
const rest = country ? path.slice(1) : path;

  // Render based on page type with different layouts
  switch (pageType) {
    case 'generic-home':
      return <Home data={data} layout="generic" />;
    
    case 'country-home':
      return <Home country={country} data={data} layout="country" />;
    
    case 'generic-courses':
      return <Courses data={data} layout="generic" />;
    
    case 'country-courses':
      return <Courses country={country} data={data} layout="country" />;
    
    case 'generic-category':
      return <Category data={data} layout="generic" category={rest[0]} />;
    
    case 'country-category':
      return <Category country={country} data={data} layout="country" category={rest[0]} />;
    
    case 'generic-course':
      return <Course data={data} layout="generic" course={rest[0]} />;
    
    case 'country-course':
      return <Course country={country} data={data} layout="country" course={rest[0]} />;
    
    case 'city-course':
      return <Course data={data} layout="city" course={rest[0]} city={rest[1]} />;
    
    case 'country-city-course':
      return <Course country={country} data={data} layout="country-city" course={rest[0]} city={rest[1]} />;
    
    case 'invalid-country':
      // If page type is 'invalid-country', return 404 immediately
      notFound();
    
    default:
      // Fallback to original logic for backward compatibility
      if (path.length === 0) {
        return <Home data={data} layout="generic" />;
      }

      if (country && rest.length === 0) {
        return <Home country={country} data={data} layout="country" />;
      }

      if (rest[0] === 'courses') {
        return <Courses country={country} data={data} layout={country ? "country" : "generic"} />;
      }

      if (rest.length === 1) {
        if (isCategory(rest[0])) {
          return <Category country={country} category={rest[0]} data={data} layout={country ? "country" : "generic"} />;
        }
        return <Course country={country} course={rest[0]} city={null} data={data} layout={country ? "country" : "generic"} />;
      }

      if (rest.length === 2 && !isCategory(rest[0])) {
        return <Course country={country} course={rest[0]} city={rest[1]} data={data} layout={country ? "country-city" : "city"} />;
      }

      notFound();
  }
}

// --- Fetch from API ---
async function fetchPageData(slug) {
  try {
    const res = await fetch(`https://cms.invensislearning.com/api/page?slug=/${slug}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return { data: null, pageType: null };
    const data = await res.json();
    const pageType = detectPageType(slug);
    return { data, pageType };
  } catch {
    // Return mock data if CMS is not available
    const data = getMockData(slug);
    const pageType = detectPageType(slug);
    return { data, pageType };
  }
}

// --- Detect page type based on URL pattern ---
function detectPageType(slug) {
  const paths = slug.split('/').filter(Boolean);
  
  // STRICT country validation like Next.js 9.5 routes: /:country([a-z]{2})?
  let country = null;
  let isInvalidCountryAttempt = false;
  
  if (paths.length > 0) {
    const firstSegment = paths[0];
    
    // STRICT: 2-letter segment = country (but only if in valid COUNTRIES list)
    // - Single segment (like /us) = country home (if valid country)
    // - Multi-segment (like /us/courses) = country + content (if valid country)
    if (firstSegment.length === 2) {
      if (COUNTRIES.includes(firstSegment)) {
        country = firstSegment;
      }
      // Invalid 2-letter combos like "hh" are NOT treated as country
    }
    // For multi-segment paths that aren't 2-letter countries
    else if (paths.length > 1) {
      // Check if it looks like a country attempt (letters only)
      if (/^[a-z]+$/i.test(firstSegment)) {
        if (firstSegment.length !== 2) {
          // More than 2 letters - looks like country attempt but invalid
          isInvalidCountryAttempt = true;
        }
      }
    }
    // For single segment routes like /courses - no country validation
  }
  
  // If someone tried to use an invalid country code, return 404
  if (isInvalidCountryAttempt) {
    return 'invalid-country';
  }
  
  const rest = country ? paths.slice(1) : paths;
  
  // Home pages
  if (paths.length === 0) return 'generic-home';
  if (country && rest.length === 0) return 'country-home';
  
  // Courses pages
  if (rest[0] === 'courses') {
    return country ? 'country-courses' : 'generic-courses';
  }
  
  // Category pages
  if (rest.length === 1 && isCategory(rest[0])) {
    return country ? 'country-category' : 'generic-category';
  }
  
  // Course pages
  if (rest.length === 1 && !isCategory(rest[0])) {
    return country ? 'country-course' : 'generic-course';
  }
  
  // City course pages
  if (rest.length === 2 && !isCategory(rest[0])) {
    return country ? 'country-city-course' : 'city-course';
  }
  
  return null;
}

// --- Mock data for testing ---
function getMockData(slug) {
  const paths = slug.split('/').filter(Boolean);
  
  // STRICT country validation like Next.js 9.5 routes: /:country([a-z]{2})?
  let country = null;
  if (paths.length > 0) {
    const firstSegment = paths[0];
    
    // STRICT: 2-letter segment = country (but only if in valid COUNTRIES list)
    // - Single segment (like /us) = country home (if valid country)
    // - Multi-segment (like /us/courses) = country + content (if valid country)
    if (firstSegment.length === 2 && COUNTRIES.includes(firstSegment)) {
      country = firstSegment;
    }
    // Invalid 2-letter combos like "hh", "usl" are treated as content, not country
  }
  
  const rest = country ? paths.slice(1) : paths;
  
  // Home page
  if (paths.length === 0) {
    return {
      title: 'Invensis Learning - Global Training Platform',
      content: '<p>Welcome to Invensis Learning, your global training platform for professional certifications.</p>',
      type: 'home'
    };
  }
  
  // Country home (e.g., /us/)
  if (country && rest.length === 0) {
    return {
      title: `Invensis Learning - ${country.toUpperCase()}`,
      content: `<p>Welcome to Invensis Learning ${country.toUpperCase()}.</p>`,
      type: 'home'
    };
  }
  
  // Country + courses (e.g., /us/courses)
  if (rest[0] === 'courses') {
    return {
      title: 'All Courses',
      content: '<p>Browse our comprehensive catalog of professional certification courses.</p>',
      type: 'courses'
    };
  }
  
  // Country + category (e.g., /us/agile-certification-courses)
  if (country && rest.length === 1 && isCategory(rest[0])) {
    return {
      title: rest[0].replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      content: `<p>Explore our ${rest[0].replace(/-/g, ' ')} certification programs in ${country.toUpperCase()}.</p>`,
      type: 'category'
    };
  }
  
  // Regular courses page
  if (paths[0] === 'courses') {
    return {
      title: 'All Courses',
      content: '<p>Browse our comprehensive catalog of professional certification courses.</p>',
      type: 'courses'
    };
  }
  
  // Regular category page
  if (isCategory(paths[0])) {
    return {
      title: paths[0].replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      content: `<p>Explore our ${paths[0].replace(/-/g, ' ')} certification programs.</p>`,
      type: 'category'
    };
  }
  
  // Course pages
  if (paths.length === 1) {
    return {
      title: paths[0].replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      content: `<p>Course details and information about ${paths[0]}.</p>`,
      type: 'course'
    };
  }
  
  // City course pages (e.g., /some-course/new-york)
  if (paths.length === 2) {
    return {
      title: `${paths[0].replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())} - ${paths[1].replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}`,
      content: `<p>Course details for ${paths[0]} in ${paths[1]}.</p>`,
      type: 'course'
    };
  }
  
  // Country + Course + City (e.g., /us/pmp-certification-training/anchorage-ak)
  if (country && rest.length === 2 && !isCategory(rest[0])) {
    return {
      title: `${rest[0].replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())} - ${rest[1].replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}`,
      content: `<p>Course details for ${rest[0]} in ${rest[1]}, ${country.toUpperCase()}.</p>`,
      type: 'course'
    };
  }
  
  return {
    title: 'Page Not Found',
    content: '<p>The requested page could not be found.</p>',
    type: 'notfound'
  };
}