import React from 'react';

function AssessmentDetail({ params }) {
  const { category, id } = params;
  
  return (
    <div className="min-h-screen p-8">
      <h1 className="text-3xl font-bold mb-6">Assessment Detail</h1>
      <p className="text-gray-600">Category: {category}</p>
      <p className="text-gray-600">Assessment: {id}</p>
      <p className="mt-4">Take the {id.replace(/-/g, ' ')} assessment in {category.replace(/-/g, ' ')}</p>
    </div>
  );
}

export default AssessmentDetail;