import { BrowserRouter } from "react-router-dom";

import { AppRoutes } from "./routes/AppRoutes";

import { SessionProvider } from "./features/session/SessionProvider";

function App() {
  return (
    <BrowserRouter>
      <SessionProvider>
        <AppRoutes />
      </SessionProvider>
    </BrowserRouter>
  );
}

export default App;
