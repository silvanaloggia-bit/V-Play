import { Navigate, Route, Routes, useLocation, useSearchParams } from 'react-router'
import Footer from './components/Footer'
import AppNavbar from './components/Navbar'
import ScrollToTop from './components/ScrollToTop'
import RandomPickButton from './components/movies/RandomPickButton'
import { useMovies } from './hooks/useMovies'
import HomePage from './pages/HomePage'
import AdminPage from './pages/AdminPage'
import AdminTitlesPage from './pages/admin/AdminTitlesPage'
import AdminTopsPage from './pages/admin/AdminTopsPage'
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage'
import AdminUsersPage from './pages/admin/AdminUsersPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import NotFoundPage from './pages/NotFoundPage'
import ProtectedRoute from './routes/ProtectedRoute'
import SubscriptionPage from './pages/SubscriptionPage'
import AboutPage from './pages/AboutPage'
import MyListPage from './pages/MyListPage'
import TermsPage from './pages/TermsPage'
import FaqPage from './pages/FaqPage'
import ContactPage from './pages/ContactPage'


export default function App() {
  const { movies } = useMovies()
  const { pathname } = useLocation()
  const [searchParams] = useSearchParams()
  const publishedMovies = movies.filter((movie) => movie.published)
  const isRandomPickVisible = pathname === '/' && !searchParams.has('buscar') && publishedMovies.length > 0

  return (
    <>
      <ScrollToTop />
      <AppNavbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />
        <Route path="/suscripcion" element={<SubscriptionPage />} />
        <Route path="/acerca-de-nosotros" element={<AboutPage />} />
        <Route path="/mi-lista" element={<MyListPage />} />
        <Route path="/terminos" element={<TermsPage />} />
        <Route path="/preguntas-frecuentes" element={<FaqPage />} />
        <Route path="/contacto" element={<ContactPage />} />
        <Route element={<ProtectedRoute allowedRoles={['admin', 'editor']} />}>
          <Route path="/admin" element={<AdminPage />}>
            <Route index element={<Navigate to="titulos" replace />} />
            <Route path="titulos" element={<AdminTitlesPage />} />
            <Route path="tops" element={<AdminTopsPage />} />
            <Route path="categorias" element={<AdminCategoriesPage />} />
            <Route path="usuarios" element={<AdminUsersPage />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      {isRandomPickVisible && <RandomPickButton movies={publishedMovies} />}
      <Footer />
    </>
  )
}
