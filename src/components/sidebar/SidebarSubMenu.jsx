import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { IoChevronDownOutline, IoChevronForwardOutline } from "react-icons/io5";

const SidebarSubMenu = ({ route }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <li className="px-3 py-1">
      {/* Main Menu */}
      <button
        onClick={() => setOpen(!open)}
        className="
          w-full flex items-center justify-between
          px-3 py-3 rounded-xl
          text-sm font-semibold
          text-gray-700 dark:text-gray-200
          hover:bg-emerald-50 dark:hover:bg-gray-800
          hover:text-[#8BBB92]
          transition-all duration-200
        "
      >
        <div className="flex items-center gap-3">
          <route.icon className="w-5 h-5" />
          <span>{t(`${route.name}`)}</span>
        </div>

        <span
          className={`
            transition-transform duration-200
            ${open ? "rotate-180" : ""}
          `}
        >
          <IoChevronDownOutline className="w-4 h-4" />
        </span>
      </button>

      {/* Sub Menu */}
      <div
        className={`
          overflow-hidden transition-all duration-300
          ${open ? "max-h-96 mt-2" : "max-h-0"}
        `}
      >
        <ul className="ml-5 border-l border-gray-200 dark:border-gray-700 pl-3 space-y-1">
          {route.routes.map((child, i) => {
            const commonClass = `
              group flex items-center gap-3
              px-3 py-2 rounded-lg
              text-sm
              text-gray-600 dark:text-gray-300
              hover:bg-emerald-100 dark:hover:bg-gray-800
              hover:text-emerald-700
              transition-all duration-200
            `;

            const content = (
              <>
                {/* Arrow Icon */}
                <IoChevronForwardOutline
                  className="
                    text-xs opacity-60
                    group-hover:translate-x-1
                    transition-all duration-200
                  "
                />

                {/* Text */}
                <span>{t(`${child.name}`)}</span>
              </>
            );

            return (
              <li key={i}>
                {child?.outside ? (
                  <a
                    href={import.meta.env.VITE_APP_STORE_DOMAIN}
                    target="_blank"
                    rel="noreferrer"
                    className={commonClass}
                  >
                    {content}
                  </a>
                ) : (
                  <NavLink
                    to={child.path}
                    exact
                    className={commonClass}
                    activeClassName="
                      bg-[#2A835F]
                      text-white
                      dark:bg-[#8BBB92]
                    "
                  >
                    {content}
                  </NavLink>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </li>
  );
};

export default SidebarSubMenu;
