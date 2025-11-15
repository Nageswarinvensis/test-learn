export default function Home({ country, data }) {
  return (
    <main>
      <h1>{data?.title || 'Invensis Learning'}</h1>
      <div dangerouslySetInnerHTML={{ __html: data?.content || '' }} />
      {country && <p>Country: {country.toUpperCase()}</p>}
    </main>
  );
}