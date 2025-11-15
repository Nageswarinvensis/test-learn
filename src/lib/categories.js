import categories from '../data/categories.json';
export const CATEGORIES = categories;
export const isCategory = (slug) => CATEGORIES.includes(slug);