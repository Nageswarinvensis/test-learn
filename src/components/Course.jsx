export default function Course({ country, course, city, data }) {
  return (
    <article>
      <h1>Course page</h1>
      <h1>{data?.title || course}</h1>
      {city && <p>Location: {city}</p>}
      <div dangerouslySetInnerHTML={{ __html: data?.content || '' }} />
      {country && <p>Country: {country.toUpperCase()}</p>}
    </article>
  );
}