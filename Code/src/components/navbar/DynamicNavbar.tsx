import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ROLE_LINKS } from "./index";
import { UserData, UserType, CustomerData, StaffData, NavLink } from "./types";

const DynamicNavbar: React.FC = () => {
  const [user, setUser] = useState<UserData | null>(null);
  const [userType, setUserType] = useState<UserType | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeLink, setActiveLink] = useState<string>("");
  const navigate = useNavigate();
  const location = useLocation();

  const updateUserData = () => {
    const storedCustomer = localStorage.getItem("customer");
    const storedStaff = localStorage.getItem("staff");

    if (storedCustomer) {
      try {
        const customerData: CustomerData = JSON.parse(storedCustomer);
        setUser(customerData);
        setUserType("customer");
      } catch (error) {
        console.error("Error parsing customer data:", error);
      }
    } else if (storedStaff) {
      try {
        const staffData: StaffData = JSON.parse(storedStaff);
        setUser(staffData);
        setUserType("staff");
      } catch (error) {
        console.error("Error parsing staff data:", error);
      }
    } else {
      setUser(null);
      setUserType(null);
    }
  };

  useEffect(() => {
    updateUserData();
    const handleStorageChange = () => {
      updateUserData();
    };
    window.addEventListener("storage", handleStorageChange);
    const intervalId = setInterval(() => {
      updateUserData();
    }, 500);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(intervalId);
    };
  }, []);
  const [hasInitialRedirect, setHasInitialRedirect] = useState<boolean>(false);

  useEffect(() => {
    if (user) {
      const role =
        userType === "customer"
          ? (user as CustomerData).customer_role
          : (user as StaffData).role;

      const links = ROLE_LINKS[role] || [];

      if (links.length > 0) {
        if (role === "ceo" || role === "cfo" || role === "coo" || role  === "customer" ) {
          if (!hasInitialRedirect) {
            setActiveLink(links[0].to);
            navigate(links[0].to);
            setHasInitialRedirect(true);
          }
        } else {
          if (
            location.pathname === "/" ||
            !links.some((link) => link.to === location.pathname)
          ) {
            setActiveLink(links[0].to);
            navigate(links[0].to);
          } else {
            setActiveLink(location.pathname);
          }
        }
      }
    } else {
      if (
        location.pathname === "/" ||
        !DEFAULT_LINKS.some((link) => link.to === location.pathname)
      ) {
        setActiveLink(DEFAULT_LINKS[0].to);
        navigate(DEFAULT_LINKS[0].to);
      } else {
        setActiveLink(location.pathname);
      }
    }
  }, [user, userType, location.pathname, navigate, hasInitialRedirect]);

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    setUserType(null);
    setHasInitialRedirect(false);
    navigate("/login");
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const getUserName = () => {
    if (!user) return "";
    return userType === "customer"
      ? (user as CustomerData).customer_name
      : (user as StaffData).staff_name;
  };

  const DEFAULT_LINKS: NavLink[] = [
    {
      to: "/customer-viewAllRestaurantCustomerUI",
      label: "Restaurant Gallery",
    },
    { to: "/customer-viewAllRideCustomerUI", label: "Ride Gallery" },
    { to: "/customer-viewAllStoreCustomerUI", label: " Store Gallery" },
    { to: "/login/customer", label: "Visitor Login" },
    { to: "/login/staff", label: "Staff Login" },
  ];

  const renderNavItems = () => {
    if (!user) {
      return (
        <>
          {DEFAULT_LINKS.map((link, index) => (
            <li key={index} className="nav-item">
              <Link
                to={link.to}
                className={`nav-link ${activeLink === link.to ? "active" : ""}`}
                onClick={() => {
                  setActiveLink(link.to);
                  setIsMenuOpen(false);
                }}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </>
      );
    }
    const role =
      userType === "customer"
        ? (user as CustomerData).customer_role
        : (user as StaffData).role;

    const links = ROLE_LINKS[role] || [];

    return (
      <>
        {links.map((link, index) => (
          <li key={index} className="nav-item">
            <Link
              to={link.to}
              className={`nav-link ${activeLink === link.to ? "active" : ""}`}
              onClick={() => {
                setActiveLink(link.to);
                setIsMenuOpen(false);
              }}
            >
              {link.label}
            </Link>
          </li>
        ))}
        <li className="nav-item logout">
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </li>
      </>
    );
  };

  function CurrentTime() {
    const [currentTime, setCurrentTime] = useState(new Date());
    useEffect(() => {
      const timer = setInterval(() => {
        setCurrentTime(new Date());
      }, 1000);
      return () => clearInterval(timer);
    }, []);
    return (
      <div className="text-center text-sm text-gray-500 my-4">
        Current Time: {currentTime.toLocaleTimeString()}
      </div>
    );
  }

  return (
    <header className="navbar-container">
      <nav className="navbar">
        <span>
          <CurrentTime />
        </span>
        <div className="navbar-brand">
          {user && (
            <div className="user-greeting">Welcome, {getUserName()}</div>
          )}
        </div>

        <button
          className={`menu-toggle ${isMenuOpen ? "active" : ""}`}
          onClick={toggleMenu}
          aria-label="Toggle navigation menu"
        >
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </button>

        <ul className={`nav-menu ${isMenuOpen ? "open" : ""}`}>
          {renderNavItems()}
        </ul>
      </nav>

      <style>{`
        .navbar-container {
          width: 100%;
          background-color: #ffffff;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          position: sticky;
          top: 0;
          z-index: 1000;
        }

        .navbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1.5rem;
          height: 70px;
        }

        .navbar-brand {
          display: flex;
          align-items: center;
        }

        .logo {
          font-size: 1.5rem;
          font-weight: 700;
          color: #333;
          text-decoration: none;
          letter-spacing: 0.5px;
        }

        .user-greeting {
          margin-left: 1.5rem;
          font-size: 0.9rem;
          color: #666;
        }

        .nav-menu {
          display: flex;
          align-items: center;
          list-style: none;
          margin: 0;
          padding: 0;
        }

        .nav-item {
          margin: 0 0.5rem;
        }

        .nav-link,
        .logout-btn {
          display: flex;
          align-items: center;
          padding: 0.5rem 0.75rem;
          color: #555;
          text-decoration: none;
          font-weight: 500;
          border-radius: 4px;
          transition: all 0.2s ease;
        }

        .nav-link.active {
          color: #3f51b5;
          background-color: rgba(63, 81, 181, 0.08);
          font-weight: 600;
        }

        .logout-btn {
          background: none;
          border: none;
          cursor: pointer;
          font-size: 1rem;
          color: #f44336;
        }

        .nav-link:hover,
        .nav-link:focus {
          color: #3f51b5;
          background-color: rgba(63, 81, 181, 0.08);
        }

        .logout-btn:hover,
        .logout-btn:focus {
          color: #d32f2f;
          background-color: rgba(211, 47, 47, 0.08);
        }

        .menu-toggle {
          display: none;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.5rem;
        }

        .bar {
          display: block;
          width: 25px;
          height: 3px;
          background-color: #333;
          margin: 5px 0;
          border-radius: 3px;
          transition: all 0.3s ease;
        }

        @media (max-width: 768px) {
          .menu-toggle {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
          }

          .menu-toggle.active .bar:nth-child(1) {
            transform: rotate(45deg) translate(5px, 6px);
          }

          .menu-toggle.active .bar:nth-child(2) {
            opacity: 0;
          }

          .menu-toggle.active .bar:nth-child(3) {
            transform: rotate(-45deg) translate(5px, -6px);
          }

          .nav-menu {
            position: absolute;
            top: 70px;
            right: 0;
            flex-direction: column;
            width: 250px;
            background-color: white;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            padding: 1rem 0;
            border-radius: 0 0 0 8px;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            z-index: 999;
          }

          .nav-menu.open {
            transform: translateX(0);
          }

          .nav-item {
            width: 100%;
            margin: 0;
          }

          .nav-link,
          .logout-btn {
            padding: 0.8rem 1.5rem;
            width: 100%;
            justify-content: flex-start;
          }
        }
      `}</style>
    </header>
  );
};

export default DynamicNavbar;
