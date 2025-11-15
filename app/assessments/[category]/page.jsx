import React from 'react';

function AssessmentCategory({ params }) {
  const { category } = params;
  
  return (
    <div className="min-h-screen p-8">
      <h1 className="text-3xl font-bold mb-6">Assessment Category</h1>
      <p className="text-gray-600">Category: {category}</p>
      <p className="mt-4">Browse assessments in {category.replace(/-/g, ' ')}</p>
    </div>
  );
}

export default AssessmentCategory;