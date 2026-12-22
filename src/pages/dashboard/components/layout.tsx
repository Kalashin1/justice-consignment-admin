import { ReactNode, FC } from "react";
import Appbar from "./appbar";
import Footer from "./footer";

const Layout: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Appbar />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
};

export default Layout;
