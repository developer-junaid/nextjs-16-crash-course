import Hello from "../../components/hello";

const Home = () => {
  console.log("hello from server.");
  return (
    <main>
      <div className="text-5xl font-bold">Welcome to Next.js</div>
      <Hello />
    </main>
  );
};

export default Home;
