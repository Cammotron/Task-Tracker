import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiCheckSquare, FiLogOut, FiUser, FiChevronDown } from 'react-icons/fi'
import { useAuth } from '../hooks/useAuth.js'
import SearchBar from './SearchBar.jsx'

export default function Navbar({ searchQuery, onSearchChange }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  const email = user?.email || 'Account'

  useEffect(() => {
    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  async function handleLogout() {
    setMenuOpen(false)
    try {
      await signOut()
    } finally {
      navigate('/')
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/90 backdrop-blur dark:border-gray-800 dark:bg-gray-900/90">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-soft">
              <FiCheckSquare className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              TaskFlow
            </span>
          </div>

          {/* Desktop search */}
          <div className="hidden flex-1 px-6 md:block md:max-w-md">
            <SearchBar value={searchQuery} onChange={onSearchChange} placeholder="Search tasks…" />
          </div>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-2.5 py-2 text-sm text-gray-700 shadow-sm transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-500/40 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-700/20 dark:text-brand-400">
                <FiUser className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="hidden max-w-[12rem] truncate sm:inline">{email}</span>
              <FiChevronDown className="h-4 w-4 text-gray-400" aria-hidden="true" />
            </button>

            {menuOpen ? (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-soft dark:border-gray-700 dark:bg-gray-800"
              >
                <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-700">
                  <p className="text-xs text-gray-400 dark:text-gray-500">Signed in as</p>
                  <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                    {email}
                  </p>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-gray-700 transition hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-700"
                >
                  <FiLogOut className="h-4 w-4" aria-hidden="true" />
                  Logout
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {/* Mobile search */}
        <div className="md:hidden">
          <SearchBar value={searchQuery} onChange={onSearchChange} placeholder="Search tasks…" />
        </div>
      </div>
    </header>
  )
}
