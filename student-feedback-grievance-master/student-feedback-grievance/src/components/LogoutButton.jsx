// // 

// import React from "react";
// import styled from "styled-components";
// import './LogoutButton.module.css'
// import { useNavigate } from "react-router-dom";
// import { useAuth } from "../contexts/AuthContext";

// const LogoutWrapper = styled.div`
//   display: flex;
//   align-items: center;
//   gap: 22px;
// `;

// const UserInfo = styled.div`
//   display: flex;
//   flex-direction: column;

//   @media (max-width: 768px) {
//     display: none;
//   }
// `;

// const UserName = styled.span`
//   color: white;
//   font-size: 0.9rem;
//   font-weight: 600;
// `;

// const UserRole = styled.span`
//   color: rgba(255,255,255,0.6);
//   font-size: 0.75rem;
// `;

// const LogoutBtn = styled.button`
//   padding: 10px 18px;

//   border-radius: 14px;

//   border: 1px solid rgba(255,255,255,0.15);

//   background: rgba(255,255,255,0.05);

//   backdrop-filter: blur(15px);

//   color: red;

//   font-size: 0.9rem;
//   font-weight: 600;

//   cursor: pointer;

//   transition: all 0.3s ease;

//   &:hover {
//     background: linear-gradient(
//       133deg,
//       #d645aa,
//       #2563eb
//     );

//     border-color: transparent;

//     transform: translateY(-2px);

//     box-shadow:
//       0 12px 25px rgba(214,69,170,0.35);
//   }
// `;

// const LogoutButton = () => {
//   const navigate = useNavigate();
//   const { logout, currentUser } = useAuth();

//   const handleLogout = () => {
//     logout();
//     navigate("/login");
//   };

//   return (
//     <LogoutWrapper>
//       {currentUser && (
//         <UserInfo>
//           <UserName>{currentUser.name}</UserName>
//           <UserRole>{currentUser.role}</UserRole>
//         </UserInfo>
//       )}

//       <LogoutBtn onClick={handleLogout}>
//         Logout
//       </LogoutBtn>
//     </LogoutWrapper>
//   );
// };

// export default LogoutButton;

import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import styles from "./LogoutButton.module.css";

const LogoutButton = () => {
  const navigate = useNavigate();
  const { logout, currentUser } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className={styles.logoutWrapper}>
      {/* {currentUser && (
        <div className={styles.userInfo}>
          <span className={styles.userName}>
            {currentUser.name}
          </span>

          <span className={styles.userRole}>
            {currentUser.role}
          </span>
        </div>
      )} */}

      <button
        className={styles.logoutBtn}
        onClick={handleLogout}
      >
        Logout
      </button>
    </div>
  );
};

export default LogoutButton;