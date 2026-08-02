import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './Assets/Common/custom.css';

const Index = lazy(() => import('./Views/Frontend/Index'));

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <Suspense fallback={<div className="d-flex align-items-center justify-content-center min-vh-100 bg-dark text-info"><div className="spinner-border" role="status"></div></div>}>
              <Index />
            </Suspense>
          }
        />
        <Route
          path="*"
          element={
            <Suspense fallback={<div className="d-flex align-items-center justify-content-center min-vh-100 bg-dark text-info"><div className="spinner-border" role="status"></div></div>}>
              <Index />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
