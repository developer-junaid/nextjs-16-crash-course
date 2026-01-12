const DataFetcher = async () => {
  const res = await fetch("https://jsonplaceholder.typicode.com/posts");
  if (!res.ok) {
    throw new Error("Failed to fetch data");
  }
  const data = await res.json();
  return (
    <div>
      {data.map((post: { id: number; title: string }) => (
        <div key={post.id}>
          {post.id}: {post.title}
        </div>
      ))}
    </div>
  );
};

export default DataFetcher;
