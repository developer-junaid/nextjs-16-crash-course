"use client";

import { useEffect } from "react";

const Error = ({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) => {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div>
      <h1>Global Error: Something went wrong!</h1>
      <button onClick={reset}>Try again</button>
    </div>
  );
};

export default Error;
