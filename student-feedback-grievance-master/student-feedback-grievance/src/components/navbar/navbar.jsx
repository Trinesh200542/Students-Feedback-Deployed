import { React} from "react";
// import {
//   FaSignOutAlt,
//   FaBell,
// } from "react-icons/fa";
import "./navbar.css";
import LogoutButton from "../LogoutButton";
import { useAuth } from "../../contexts/AuthContext";

const NavBar = ({ onHamburgerClick }) => {
  const { logout } = useAuth();
  return (
    <div className="navbar">
      <div className="navbar__left">
        <button className="navbar__hamburger" onClick={onHamburgerClick} title="Menu">
          <span />
          <span />
          <span />
        </button>
        <span className="navbar__title">Portal Settings</span>
      </div>
      <div className="navbar__right">
        {/* <FaBell className="navbar__icon" title="Notifications"/> */}
        <LogoutButton />
      </div>
    </div>
  );
};

export default NavBar;
