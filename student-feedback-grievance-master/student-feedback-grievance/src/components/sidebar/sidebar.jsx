// import React, { useState } from "react";
// import { Link, useLocation } from "react-router-dom";
// import {
//   FaHome,
//   FaUsers,
//   FaComments,
//   FaUpload,
//   FaBook,
//   FaGraduationCap,
//   FaWpforms,
//   FaChevronDown,
//   FaChevronRight,
// } from "react-icons/fa";
// import "./sidebar.css";

// const Sidebar = ({ open }) => {
//   const location = useLocation();
//   const [expandedGroups, setExpandedGroups] = useState({
//     management: true,
//     assignments: true,
//   });

//   const toggleGroup = (groupName) => {
//     setExpandedGroups(prev => ({
//       ...prev,
//       [groupName]: !prev[groupName]
//     }));
//   };

//   const isActive = (path) => location.pathname === path;

//   const menuGroups = [
//     {
//       id: "dashboard",
//       title: "Dashboard",
//       icon: FaHome,
//       items: [
//         { path: "/admin/dashboard", label: "Dashboard", icon: FaHome }
//       ]
//     },
//     {
//       id: "management",
//       title: "Management",
//       icon: FaUsers,
//       items: [
//         { path: "/admin/students", label: "Students", icon: FaGraduationCap },
//         { path: "/admin/courses", label: "Courses", icon: FaBook },
//         { path: "/admin/faculties", label: "Faculties", icon: FaUsers },
//         { path: "/admin/grievances", label: "Grievances", icon: FaComments },
//         { path: "/admin/elective-courses", label: "Elective Courses", icon: FaBook },
//       ]
//     },
//     {
//       id: "assignments",
//       title: "Assignments",
//       icon: FaWpforms,
//       items: [
//         { path: "/admin/assigncourses", label: "Assign Courses", icon: FaUsers },
//         { path: "/admin/assign-elective-faculties", label: "Assign Elective Faculties", icon: FaWpforms },
//         { path: "/admin/elective-student-assignments", label: "Elective Student Assignments", icon: FaBook },
//       ]
//     },
//     {
//       id: "utilities",
//       title: "Utilities",
//       icon: FaUpload,
//       items: [
//         { path: "/admin/csvupload", label: "CSV Upload", icon: FaUpload },
//         { path: "/admin/csvupload", label: "CSV Upload", icon: FaUpload } //new feature
//       ]
//     }
//   ];

//   return (
//     <div className={`sidebar ${open ? "open" : "closed"}`}>
//       <div className="sidebar__profile">
//         <div className="sidebar__profile-info">
//           <div className="sidebar__name">Admin</div>
//           <div className="sidebar__role">HOD</div>
//         </div>
//       </div>
      
//       <nav className="sidebar__nav">
//         {menuGroups.map((group) => (
//           <div key={group.id} className="sidebar__group">
//             {group.items.length > 1 ? (
//               // Group with dropdown
//               <div className="sidebar__group-container">
//                 <button
//                   className={`sidebar__group-header ${expandedGroups[group.id] ? 'expanded' : ''}`}
//                   onClick={() => toggleGroup(group.id)}
//                   title={!open ? group.title : ''}
//                 >
//                   {React.createElement(group.icon, { className: 'sidebar__icon' })}
//                   {open && <span className="sidebar__group-title">{group.title}</span>}
//                   {open && (
//                     expandedGroups[group.id] ? 
//                     <FaChevronDown className="sidebar__chevron" /> : 
//                     <FaChevronRight className="sidebar__chevron" />
//                   )}
//                 </button>
                
//                 {expandedGroups[group.id] && (
//                   <div className="sidebar__group-items">
//                     {group.items.map((item) => (
//                       <Link
//                         key={item.path}
//                         to={item.path}
//                         className={`sidebar__link ${isActive(item.path) ? 'active' : ''}`}
//                         title={!open ? item.label : ''}
//                       >
//                         {React.createElement(item.icon, { className: 'sidebar__icon' })}
//                         {open && <span>{item.label}</span>}
//                       </Link>
//                     ))}
//                   </div>
//                 )}
//               </div>
//             ) : (
//               // Single item (no dropdown)
//               <Link
//                 to={group.items[0].path}
//                 className={`sidebar__link ${isActive(group.items[0].path) ? 'active' : ''}`}
//                 title={!open ? group.items[0].label : ''}
//               >
//                 {React.createElement(group.items[0].icon, { className: 'sidebar__icon' })}
//                 {open && <span>{group.items[0].label}</span>}
//               </Link>
//             )}
//           </div>
//         ))}
//       </nav>
//     </div>
//   );
// };

// export default Sidebar;


// New

// import React from "react";
// import { Link, useLocation } from "react-router-dom";
// import {
//   FaHome,
//   FaUsers,
//   FaComments,
//   FaUpload,
//   FaBook,
//   FaGraduationCap,
//   FaWpforms,
// } from "react-icons/fa";

// import "./sidebar.css";

// const Sidebar = ({ open }) => {
//   const location = useLocation();

//   const menuSections = [
//     {
//       title: "Main",
//       items: [
//         {
//           path: "/admin/dashboard",
//           label: "Dashboard",
//           icon: FaHome,
//         },
//       ],
//     },
//     {
//       title: "Management",
//       items: [
//         {
//           path: "/admin/students",
//           label: "Students",
//           icon: FaGraduationCap,
//         },
//         {
//           path: "/admin/faculties",
//           label: "Faculties",
//           icon: FaUsers,
//         },
//         {
//           path: "/admin/courses",
//           label: "Courses",
//           icon: FaBook,
//         },
//         {
//           path: "/admin/elective-courses",
//           label: "Elective Courses",
//           icon: FaBook,
//         },
//         {
//           path: "/admin/grievances",
//           label: "Grievances",
//           icon: FaComments,
//         },
//       ],
//     },
//     {
//       title: "Assignments",
//       items: [
//         {
//           path: "/admin/assigncourses",
//           label: "Assign Courses",
//           icon: FaUsers,
//         },
//         {
//           path: "/admin/assign-elective-faculties",
//           label: "Assign Elective Faculties",
//           icon: FaWpforms,
//         },
//         {
//           path: "/admin/elective-student-assignments",
//           label: "Student Assignments",
//           icon: FaBook,
//         },
//       ],
//     },
//     {
//       title: "Utilities",
//       items: [
//         {
//           path: "/admin/csvupload",
//           label: "CSV Upload",
//           icon: FaUpload,
//         },
//       ],
//     },
//   ];

//   const isActive = (path) => location.pathname === path;

//   return (
//     <aside className={`sidebar ${open ? "open" : "collapsed"}`}>
//       <div className="sidebar__profile">
//         {/* <div className="sidebar__avatar">A</div> */}

//         {open && (
//           <div className="sidebar__profile-info">
//             <h4>Admin</h4>
//             <span>HOD</span>
//           </div>
//         )}
//       </div>

//       <nav className="sidebar__nav">
//         {menuSections.map((section) => (
//           <div key={section.title} className="sidebar__section">
//             {open && (
//               <div className="sidebar__section-title">
//                 {section.title}
//               </div>
//             )}

//             {section.items.map((item) => {
//               const Icon = item.icon;

//               return (
//                 <Link
//                   key={item.path}
//                   to={item.path}
//                   className={`sidebar__item ${
//                     isActive(item.path) ? "active" : ""
//                   }`}
//                   title={!open ? item.label : ""}
//                 >
//                   <Icon className="sidebar__icon" />

//                   {open && (
//                     <span className="sidebar__label">
//                       {item.label}
//                     </span>
//                   )}
//                 </Link>
//               );
//             })}
//           </div>
//         ))}
//       </nav>
//     </aside>
//   );
// };

// export default Sidebar;


//NEWEST

import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaHome,
  FaUsers,
  FaComments,
  FaUpload,
  FaBook,
  FaGraduationCap,
  FaWpforms,
  FaClock,
  FaCog,
} from "react-icons/fa";

import "./sidebar.css";

const Sidebar = ({ open }) => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const [popupPos, setPopupPos] = React.useState({ top: 0 });

  const handleEnter = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();

    setPopupPos({
      top: rect.top,
    })
  }

  const menuSections = [
    {
      title: "Dashboard",
      icon: FaHome,
      items: [
        {
          path: "/admin/dashboard",
          label: "Dashboard",
          icon: FaHome,
        },
      ],
    },
    {
      title: "Management",
      icon: FaUsers,
      items: [
        {
          path: "/admin/students",
          label: "Students",
          icon: FaGraduationCap,
        },
        {
          path: "/admin/faculties",
          label: "Faculties",
          icon: FaUsers,
        },
        {
          path: "/admin/student-sem-feedback",
          label: "Feedbacks",
          icon: FaUsers,
        },
        {
          path: "/admin/courses",
          label: "Courses",
          icon: FaBook,
        },
        {
          path: "/admin/elective-courses",
          label: "Elective Courses",
          icon: FaBook,
        },
        {
          path: "/admin/grievances",
          label: "Grievances",
          icon: FaComments,
        },
      ],
    },
    {
      title: "Assignments",
      icon: FaWpforms,
      items: [
        {
          path: "/admin/assigncourses",
          label: "Assign Courses",
          icon: FaUsers,
        },
        {
          path: "/admin/assign-elective-faculties",
          label: "Assign Elective Faculties",
          icon: FaWpforms,
        },
        {
          path: "/admin/elective-student-assignments",
          label: "Student Elective Assignments",
          icon: FaBook,
        },
      ],
    },
    {
      title: "Utilities",
      icon: FaCog,
      items: [
        {
          path: "/admin/csvupload",
          label: "CSV Upload",
          icon: FaUpload,
        },
        {
          path: "/admin/feedback-deadline",
          label: "Set Feedback Deadline",
          icon: FaClock,
        },
      ],
    },
  ];

  return (
    <aside className={`sidebar ${open ? "open" : "collapsed"}`}>
      {/* Profile Section */}
      <div className="sidebar__profile">
        <div className="sidebar__avatar">A</div>

        {open && (
          <div className="sidebar__profile-info">
            <h4>Admin</h4>
            <span>HOD</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="sidebar__nav">
        {menuSections.map((section) => {
          const SectionIcon = section.icon;

          return open ? (
            // Expanded Sidebar
            <div
              className="sidebar__section"
              key={section.title}
            >
              <div className="sidebar__section-title">
                {section.title}
              </div>

              {section.items.map((item) => {
                const ItemIcon = item.icon;

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`sidebar__item ${
                      isActive(item.path)
                        ? "active"
                        : ""
                    }`}
                  >
                    <ItemIcon className="sidebar__icon" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ) : (
            // Collapsed Sidebar
            <div
              key={section.title}
              className="sidebar__collapsed-group"
              onMouseEnter={handleEnter}
            >
              <SectionIcon className="sidebar__icon" />

              <div className="sidebar__popup" style={{ top: popupPos.top}}>
                <div className="sidebar__popup-title">
                  {section.title}
                </div>

                {section.items.map((item) => {
                  const ItemIcon = item.icon;

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`sidebar__popup-item ${
                        isActive(item.path)
                          ? "active"
                          : ""
                      }`}
                    >
                      <ItemIcon />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;