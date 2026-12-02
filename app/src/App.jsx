import { Navigate, Route, Routes } from 'react-router-dom'
import TodosPage from './pages/TodosPage.jsx'
import SignInPage from './pages/SignInPage.jsx'
import SignUpPage from './pages/SignUpPage.jsx'
import { useUser } from './lib/auth.jsx'

// Only signed-in people see the list; only signed-out people see the forms.
function SignedInOnly({ children }) {
  const user = useUser()
  if (user === undefined) return null // still checking
  return user ? children : <Navigate to="/signin" replace />
}

function SignedOutOnly({ children }) {
  const user = useUser()
  if (user === undefined) return null // still checking
  return user ? <Navigate to="/" replace /> : children
}

// One page per address:
//   /          the todo list
//   /signin    sign in
//   /signup    create an account
export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <SignedInOnly>
            <TodosPage />
          </SignedInOnly>
        }
      />
      <Route
        path="/signin"
        element={
          <SignedOutOnly>
            <SignInPage />
          </SignedOutOnly>
        }
      />
      <Route
        path="/signup"
        element={
          <SignedOutOnly>
            <SignUpPage />
          </SignedOutOnly>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
