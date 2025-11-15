import React from 'react';
import { notFound } from 'next/navigation';

function WebinarDetail({ params }) {
  const { id } = params;
  
  return (
    <div className="min-h-screen p-8">
      <h1 className="text-3xl font-bold mb-6">Webinar Details</h1>
      <p className="text-gray-600">Webinar: {id}</p>
      <p className="mt-4">Detailed information about the {id} webinar</p>
    </div>
  );
}

export default WebinarDetail;