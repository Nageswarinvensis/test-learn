export default function Courses({ country, data }) {
  return (
    <main>
      <h1>Courses page</h1>
      <h1>{data?.title || 'All Courses'}</h1>
      <div dangerouslySetInnerHTML={{ __html: data?.content || '' }} />
      {country && <p>Country: {country.toUpperCase()}</p>}
    </main>
  );
}