import React from 'react';

function InfoPage({ params }) {
  const { slug } = params;
  
  return (
    <div className="min-h-screen p-8">
      <h1 className="text-3xl font-bold mb-6">Information Page</h1>
      <p className="text-gray-600">Page: {slug}</p>
      <p className="mt-4">Detailed information about {slug.replace(/-/g, ' ')}</p>
    </div>
  );
}

export default InfoPage;