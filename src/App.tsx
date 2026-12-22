import { Dispatch, SetStateAction, createContext, useState } from "react";
import router from "./navigation/index.tsx";
import { RouterProvider } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

export const LoaderContext = createContext<
  Partial<{
    isLoading: boolean;
    setIsLoading: Dispatch<SetStateAction<boolean>>;
  }>
>({});
function App() {
  const [isLoading, setIsLoading] = useState(false);

  return (
    <LoaderContext.Provider
      value={{
        isLoading,
        setIsLoading,
      }}
    >
      <RouterProvider router={router} />
      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/35 backdrop-blur-[2px]"
        >
          <div className="flex items-center gap-3 rounded-2xl bg-white px-5 py-4 text-sm font-semibold text-slate-800 shadow-xl">
            <LoaderCircle size={20} className="animate-spin text-cyan-700" />
            Loading workspace...
          </div>
        </div>
      )}
    </LoaderContext.Provider>
  );
}

export default App;
