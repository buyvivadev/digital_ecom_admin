import React, { useContext } from 'react'
import { NavLink, Route } from 'react-router-dom'
import Cookies from 'js-cookie'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/context/ThemeContext'
import { IoLogOutOutline } from 'react-icons/io5'

// internal import
import sidebar from '@/routes/sidebar'
import logoDark from '@/assets/img/logo/default-logo.png'
import logoLight from '@/assets/img/logo/default-logo.png'
import { AdminContext } from '@/context/AdminContext'
import SidebarSubMenu from '@/components/sidebar/SidebarSubMenu'
import useGetCData from '@/hooks/useGetCData'
import useUtilsFunction from '@/hooks/useUtilsFunction'

const SidebarContent = () => {
  const { globalSetting } = useUtilsFunction()
  const shopName = globalSetting?.company_name || globalSetting?.shop_name || 'Shop'
  const { t } = useTranslation()
  const { theme } = useTheme()
  const { dispatch } = useContext(AdminContext)
  const { accessList } = useGetCData()

  const handleLogOut = () => {
    dispatch({ type: 'USER_LOGOUT' })
    Cookies.remove('adminInfo')
  }

  const updatedSidebar = sidebar
    .map((route) => {
      // Filter sub-routes if they exist
      if (route.routes) {
        const validSubRoutes = route.routes.filter((subRoute) => {
          const routeKey = subRoute.path.split('?')[0].split('/')[1]

          return accessList.includes(routeKey)
        })

        // Only include the route if it has valid sub-routes
        if (validSubRoutes.length > 0) {
          return { ...route, routes: validSubRoutes }
        }

        return null
      }
      if (!route.path) return null
      // Handle top-level route
      const routeKey = route.path?.split('?')[0].split('/')[1]

      return routeKey && accessList.includes(routeKey) ? route : null
    })
    .filter(Boolean)

  return (
    <div className="py-4 text-gray-500 dark:text-gray-400 h-screen overflow-y-auto pb-20">
      {/* Logo */}
      <a className="text-gray-900 dark:text-gray-200 block mb-6" href="/dashboard">
        {theme === 'dark' ? (
          <img src={globalSetting?.logo || logoLight} alt={shopName} width="135" className="ml-6 rounded-lg bg-white p-2" />
        ) : (
          <img src={globalSetting?.logo || logoDark} alt={shopName} width="135" className="pl-6" />
        )}
      </a>

      {/* Menu */}
      <ul className="space-y-1">
        {updatedSidebar?.map((route) =>
          route.routes ? (
            <SidebarSubMenu route={route} key={route.name} />
          ) : (
            <li className="relative px-3" key={route.name}>
              <NavLink
                exact
                to={route.path}
                target={`${route?.outside ? '_blank' : '_self'}`}
                rel="noreferrer"
                className="
                  group flex items-center
                  px-3 py-3
                  rounded-xl
                  text-sm font-semibold
                  text-gray-700 dark:text-gray-200
                  hover:bg-emerald-50
                  dark:hover:bg-gray-800
                  hover:text-[#8BBB92]
                  transition-all duration-200
                "
                activeClassName="
                  bg-emerald-100
                  text-emerald-700
                  dark:bg-gray-800
                  dark:text-white
                "
              >
                <Route path={route.path} exact={route.exact}>
                  <span
                    className="
                      absolute inset-y-0 left-0
                      w-1 rounded-tr-lg rounded-br-lg
                      bg-[#2A835F]
                    "
                    aria-hidden="true"
                  ></span>
                </Route>

                {/* Icon */}
                <route.icon className="w-5 h-5 transition-all duration-200" aria-hidden="true" />

                {/* Text */}
                <span className="ml-4">{t(`${route.name}`)}</span>
              </NavLink>
            </li>
          ),
        )}
      </ul>

      {/* Logout */}
      <span className="lg:fixed bottom-0 px-6 py-6 w-64 mx-auto relative mt-3 block">
        <Button onClick={handleLogOut} size="lg" className="w-full rounded-xl" variant="create">
          <span className="flex items-center">
            <IoLogOutOutline className="mr-3 text-lg" />

            <span className="text-sm">{t('LogOut')}</span>
          </span>
        </Button>
      </span>
    </div>
  )
}

export default SidebarContent
