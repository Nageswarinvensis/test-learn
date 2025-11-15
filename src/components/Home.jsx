export default function Home({ country, data }) {
  return (
    <main>
      <h1>Home and Country Home</h1>
      <h1>{data?.title || 'Invensis Learning'}</h1>
      <div dangerouslySetInnerHTML={{ __html: data?.content || '' }} />
      {country && <p>Country: {country.toUpperCase()}</p>}
    </main>
  );
}