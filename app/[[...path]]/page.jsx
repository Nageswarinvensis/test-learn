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
  ];

  CATEGORIES.forEach(cat => {
    paths.push({ path: [cat] });
    COUNTRIES.forEach(c => paths.push({ path: [c, cat] }));
  });

  return paths;
}

// --- SEO Metadata ---
export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const path = (resolvedParams.path || []).join('/');
  const data = await fetchPageData(path);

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
  const data = await fetchPageData(fullPath);

  // 404 / 410
  if (!data) notFound();

  const country = path[0]?.match(/^[a-z]{2}$/) ? path[0] : null;
  const rest = country ? path.slice(1) : path;

  // Home
  if (path.length === 0 || (country && rest.length === 0)) {
    return <Home country={country} data={data} />;
  }

  // Courses
  if (rest[0] === 'courses') {
    return <Courses country={country} data={data} />;
  }

  // Category or Course
  if (rest.length === 1) {
    if (isCategory(rest[0])) {
      return <Category country={country} category={rest[0]} data={data} />;
    }
    return <Course country={country} course={rest[0]} city={null} data={data} />;
  }

  // City Course (regular: /some-course/new-york)
  if (rest.length === 2 && !isCategory(rest[0])) {
    return <Course country={country} course={rest[0]} city={rest[1]} data={data} />;
  }

  // Country + Course + City (e.g., /us/pmp-certification-training/anchorage-ak)
  if (country && rest.length === 2 && !isCategory(rest[0])) {
    return <Course country={country} course={rest[0]} city={rest[1]} data={data} />;
  }

  notFound();
}

// --- Fetch from API ---
async function fetchPageData(slug) {
  try {
    const res = await fetch(`https://cms.invensislearning.com/api/page?slug=/${slug}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    // Return mock data if CMS is not available
    return getMockData(slug);
  }
}

// --- Mock data for testing ---
function getMockData(slug) {
  const paths = slug.split('/').filter(Boolean);
  
  // Handle country-specific routes
  const country = paths[0]?.match(/^[a-z]{2}$/) ? paths[0] : null;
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