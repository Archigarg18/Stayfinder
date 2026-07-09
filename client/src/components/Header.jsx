import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Home, User, Building, Plus, Calendar, LogOut, Settings, Menu, X, Sun, Moon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const Header = () => {
  const { user, userType, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2" onClick={closeMobileMenu}>
            <Building className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            <span className="text-xl font-bold text-gray-900 dark:text-white">FindMyPG</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex space-x-8">
            <Link 
              to="/" 
              className="flex items-center space-x-1 text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition duration-200"
            >
              <Home className="h-4 w-4" />
              <span>Home</span>
            </Link>
            
            <Link 
              to="/pgs" 
              className="flex items-center space-x-1 text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition duration-200"
            >
              <Building className="h-4 w-4" />
              <span>Browse PGs</span>
            </Link>
            
            {userType === 'owner' && (
              <Link 
                to="/add-pg" 
                className="flex items-center space-x-1 text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition duration-200"
              >
                <Plus className="h-4 w-4" />
                <span>Add PG</span>
              </Link>
            )}
            
            <Link 
              to="/bookings" 
              className="flex items-center space-x-1 text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition duration-200"
            >
              <Calendar className="h-4 w-4" />
              <span>Bookings</span>
            </Link>
          </nav>

          {/* Desktop Auth section */}
          <div className="hidden lg:flex items-center space-x-4">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Toggle theme"
            >
              {isDark ? (
                <Sun size={20} className="text-yellow-500" />
              ) : (
                <Moon size={20} className="text-gray-700" />
              )}
            </button>

            {user ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-600 dark:text-gray-300 hidden xl:block">
                  Welcome, <span className="font-medium text-gray-900 dark:text-white">{user.name}</span>
                </span>
                {userType === 'owner' && (
                  <Link 
                    to="/owner/dashboard"
                    className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-50 px-3 py-2 rounded-lg transition-colors duration-300 flex items-center text-sm font-medium"
                  >
                    <Settings className="h-4 w-4 mr-1" />
                    <span className="hidden xl:inline">Dashboard</span>
                  </Link>
                )}
                <button 
                  onClick={handleLogout}
                  className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-50 px-3 py-2 rounded-lg transition-colors duration-300 flex items-center text-sm font-medium"
                >
                  <LogOut className="h-4 w-4 mr-1" />
                  <span className="hidden xl:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex space-x-4">
                <div className="hidden xl:flex space-x-2">
                  <Link 
                    to="/user/login" 
                    className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 text-sm font-medium transition duration-200"
                  >
                    User Login
                  </Link>
                  <span className="text-gray-300 dark:text-gray-600">|</span>
                  <Link 
                    to="/owner/login" 
                    className="text-gray-600 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400 text-sm font-medium transition duration-200"
                  >
                    Owner Login
                  </Link>
                </div>
                <div className="flex space-x-2">
                  <Link 
                    to="/user/register" 
                    className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-50 px-4 py-2 rounded-lg transition-colors duration-300 font-semibold text-sm hidden md:inline-flex"
                  >
                    User Sign Up
                  </Link>
                  <Link 
                    to="/owner/register" 
                    className="bg-blue-600 dark:bg-blue-700 hover:bg-blue-700 dark:hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors duration-300 font-semibold text-sm"
                  >
                    Owner Sign Up
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Mobile menu button with theme toggle */}
          <div className="lg:hidden flex items-center space-x-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-md bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-300"
              aria-label="Toggle theme"
            >
              {isDark ? (
                <Sun size={18} className="text-yellow-500" />
              ) : (
                <Moon size={18} className="text-gray-700" />
              )}
            </button>
            <button
              onClick={toggleMobileMenu}
              className="p-2 rounded-md text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition duration-200"
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 transition-colors duration-300">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {/* Navigation Links */}
              <Link 
                to="/" 
                onClick={closeMobileMenu}
                className="flex items-center space-x-3 px-3 py-2 rounded-md text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition duration-200"
              >
                <Home className="h-5 w-5" />
                <span>Home</span>
              </Link>
              
              <Link 
                to="/pgs" 
                onClick={closeMobileMenu}
                className="flex items-center space-x-3 px-3 py-2 rounded-md text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition duration-200"
              >
                <Building className="h-5 w-5" />
                <span>Browse PGs</span>
              </Link>
              
              {userType === 'owner' && (
                <Link 
                  to="/add-pg" 
                  onClick={closeMobileMenu}
                  className="flex items-center space-x-3 px-3 py-2 rounded-md text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition duration-200"
                >
                  <Plus className="h-5 w-5" />
                  <span>Add PG</span>
                </Link>
              )}
              
              <Link 
                to="/bookings" 
                onClick={closeMobileMenu}
                className="flex items-center space-x-3 px-3 py-2 rounded-md text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition duration-200"
              >
                <Calendar className="h-5 w-5" />
                <span>Bookings</span>
              </Link>

              {/* Auth Section */}
              <div className="border-t border-gray-200 dark:border-gray-800 mt-4 pt-4">
                {user ? (
                  <div className="space-y-2">
                    <div className="px-3 py-2">
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        Welcome, <span className="font-medium text-gray-900 dark:text-white">{user.name}</span>
                      </p>
                    </div>
                    
                    {userType === 'owner' && (
                      <Link 
                        to="/owner/dashboard"
                        onClick={closeMobileMenu}
                        className="flex items-center space-x-3 px-3 py-2 rounded-md text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition duration-200"
                      >
                        <Settings className="h-5 w-5" />
                        <span>Dashboard</span>
                      </Link>
                    )}
                    
                    <button 
                      onClick={handleLogout}
                      className="flex items-center space-x-3 px-3 py-2 rounded-md text-gray-600 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition duration-200 w-full text-left"
                    >
                      <LogOut className="h-5 w-5" />
                      <span>Logout</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2 px-3 py-2">
                      <Link 
                        to="/user/login" 
                        onClick={closeMobileMenu}
                        className="text-center px-3 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-gray-800 rounded-md transition duration-200"
                      >
                        User Login
                      </Link>
                      <Link 
                        to="/owner/login" 
                        onClick={closeMobileMenu}
                        className="text-center px-3 py-2 text-sm text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-gray-800 rounded-md transition duration-200"
                      >
                        Owner Login
                      </Link>
                    </div>
                    
                    <div className="grid grid-cols-1 gap-2 px-3 py-2">
                      <Link 
                        to="/user/register" 
                        onClick={closeMobileMenu}
                        className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-50 px-4 py-2 rounded-lg transition-colors duration-300 font-semibold text-sm text-center"
                      >
                        User Sign Up
                      </Link>
                      <Link 
                        to="/owner/register" 
                        onClick={closeMobileMenu}
                        className="bg-blue-600 dark:bg-blue-700 hover:bg-blue-700 dark:hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors duration-300 font-semibold text-sm text-center"
                      >
                        Owner Sign Up
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;