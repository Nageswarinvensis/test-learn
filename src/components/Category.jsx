export default function Category({ country, category, data }) {
  return (
    <article>
      <h1>category Page</h1>
      <h1>{data?.title || category}</h1>
      <div dangerouslySetInnerHTML={{ __html: data?.content || '' }} />
      {country && <p>Country: {country.toUpperCase()}</p>}
    </article>
  );
}