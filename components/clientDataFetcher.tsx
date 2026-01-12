"use client";

import { useEffect, useState } from "react";

const ClientDataFetcher = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("https://jsonplaceholder.typicode.com/posts");
        const data = await res.json();
        setData(data);
      } catch (error) {
        console.log("Error Fetching Albums", error);
      }
    };
    fetchData();
  }, []);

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

export default ClientDataFetcher;
