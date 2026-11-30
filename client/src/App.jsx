import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import { ReadingListProvider } from "./context/ReadingListContext";
import BorrowRequestPage from "./pages/BorrowRequestPage";
import HomePage from "./pages/HomePage";
import BookDetail from "./pages/BookDetail";
import LoginPage from "./pages/LoginPage";
import ReadingListPage from "./pages/ReadingListPage";
import RegisterPage from "./pages/RegisterPage";
import SpaceBookingPage from "./pages/SpaceBookingPage";

export default function App() {
  return (
    <ReadingListProvider>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/reading-list" element={<ReadingListPage />} />
        <Route path="/booking" element={<ProtectedRoute><SpaceBookingPage /></ProtectedRoute>} />
        <Route path="/borrow" element={<ProtectedRoute><BorrowRequestPage /></ProtectedRoute>} />
      </Routes>
    </ReadingListProvider>
  );
}
