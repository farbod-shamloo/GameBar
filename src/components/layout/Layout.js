import { Header } from "@/layout/Header";

export default function Layout({ children }) {
  return (
    <>
      <Header />

      {/* محتوا */}
      <main
        className="
           bg-[#0b0b0d]
          min-h-screen
          z-0
          pt-1
          lg:pr-64  
          
        "
      >
        {children}
      </main>
    </>
  );
}
