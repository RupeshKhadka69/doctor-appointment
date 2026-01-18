import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Menu, X, Calendar, User, LogOut, Home, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Navbar = ({ user, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const toggleMenu = () => setIsOpen(!isOpen);

  const navLinks = [
    { path: "/", label: "Home", icon: Home, show: true },
    { path: "/register", label: "Register", icon: User, show: !user },
    { path: "/login", label: "Login", icon: User, show: !user },
    {
      path: "/request",
      label: "Request Appointment",
      icon: Calendar,
      show: user && user?.role === "patient",
    },
    {
      path: "/my",
      label: user?.role === "admin" ? "Dashboard" : " My Appointments",
      icon: FileText,
      show: user,
    },

    { path: "/profile", label: "Profile", icon: User, show: user },
  ];

  const handleNavigate = (path) => {
    navigate(path);
    setIsOpen(false);
  };

  return (
    <nav className="border-b border-border sticky top-0 z-50 backdrop-blur-sm bg-background/95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 group"
          >
            <Calendar className="h-6 w-6 text-primary group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-lg hidden sm:inline-block text-foreground">
              Smart Scheduler
            </span>
            <span className="font-semibold text-lg sm:hidden text-foreground">
              SS
            </span>
          </button>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:gap-2">
            {navLinks.map(
              (link) =>
                link.show && (
                  <Button
                    key={link.path}
                    variant="ghost"
                    size="sm"
                    onClick={() => handleNavigate(link.path)}
                    className="flex items-center gap-2 text-foreground hover:bg-accent"
                  >
                    <link.icon className="h-4 w-4" />
                    {link.label}
                  </Button>
                )
            )}

            {user && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  onLogout();
                  navigate("/login");
                }}
                className="flex items-center gap-2 text-foreground hover:bg-accent"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button variant="ghost" size="icon" onClick={toggleMenu}>
              {isOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div
        className={cn(
          "md:hidden overflow-hidden transition-all duration-300",
          isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="px-4 pb-4 space-y-2 border-t border-border pt-2">
          {navLinks.map(
            (link) =>
              link.show && (
                <Button
                  key={link.path}
                  variant="ghost"
                  onClick={() => handleNavigate(link.path)}
                  className="w-full justify-start text-foreground hover:bg-accent"
                >
                  <link.icon className="h-5 w-5 mr-3" />
                  {link.label}
                </Button>
              )
          )}

          {user && (
            <Button
              variant="ghost"
              className="w-full justify-start text-foreground hover:bg-accent"
              onClick={() => {
                onLogout();
                navigate("/login");
                setIsOpen(false);
              }}
            >
              <LogOut className="h-5 w-5 mr-3" />
              Logout
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
