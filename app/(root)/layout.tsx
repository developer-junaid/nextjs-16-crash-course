import React from "react";

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return <div>Navbar {children} Footer</div>;
};

export default RootLayout;
