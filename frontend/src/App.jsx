
import { WallpaperProvider } from "./context/WallpaperContext"; 
import { ThemeProvider} from "./context/ThemeContext";
import { Navigate,Route, Routes } from "react-router-dom";
import ChatPage from "./pages/ChatPage";
import AuthPage from "./pages/AuthPage";
import PageLoader from "./components/PageLoader";

import { useAuth } from "@clerk/react";

function App() {

  const {isSignedIn , isLoaded} = useAuth();

  if(!isLoaded) return <PageLoader />; //Takes to the pageloader.jsx Render a loading state while the authentication status is being determined
  

  return (
    <ThemeProvider>
      <WallpaperProvider>
        <Routes>
          <Route path="/" element={isSignedIn ? <ChatPage /> : <Navigate to={"/auth"} replace />} />
          <Route path="/auth" element={!isSignedIn ? <AuthPage /> : <Navigate to={"/"} replace />} />

        </Routes>

    
      </WallpaperProvider>
      </ThemeProvider>
      
  );
}

export default App;
