import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <Header />
      <div className="flex-grow flex flex-col relative w-full">
        {children}
      </div>
      <Footer />
    </div>
  );
}
