import React, { useMemo, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import AdminSidebar, { type MenuItem } from '../components/layout/AdminSidebar'
import AdminHeader from '../components/layout/AdminHeader'
import {
  DashboardOutlined,
  ChecklistOutlined,
  AirlineStopsOutlined,
  FlightOutlined,
  ConnectingAirportsOutlined,
  Settings,
  Campaign,
  ShoppingCart,
  Toc,
  DescriptionOutlined,
  FlightTakeoff,
} from '@mui/icons-material'

export default function AdminLayout() {
  const { t, i18n } = useTranslation()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  const menuItems: MenuItem[] = useMemo(() => [
    {
      key: 'home',
      title: t('sidebar.dashboard', 'Trang chủ'),
      icon: <DashboardOutlined />,
      path: '/admin',
    },
    {
      key: 'active-orders',
      title: t('sidebar.active_orders', 'Theo dõi đơn hàng'),
      icon: <ConnectingAirportsOutlined />,
      path: '/admin/active-orders',
    },
    {
      key: 'orders',
      title: t('sidebar.orders', 'Quản lý đơn hàng'),
      icon: <ShoppingCart />,
      path: '/admin/orders',
    },
    {
      key: 'gcs',
      title: t('sidebar.gcs', 'Quản lý GCS'),
      icon: <ChecklistOutlined />,
      path: '/admin/gcs',
    },
    {
      key: 'fly-routers',
      title: t('sidebar.fly_routers', 'Hành lang bay'),
      icon: <ConnectingAirportsOutlined />,
      path: '/admin/fly-routers',
    },
    {
      key: 'notifications',
      title: t('sidebar.notifications', 'Thông báo chỉ thị'),
      icon: <Campaign />,
      path: '/admin/notifications',
    },
    {
      key: 'areas-routers',
      title: t('sidebar.areas_routers', 'Khu vực bay'),
      icon: <ConnectingAirportsOutlined />,
      path: '/admin/areas-routers',
    },
    {
      key: 'drones',
      title: t('sidebar.drone.list', 'Quản lý Drone'),
      icon: <FlightOutlined />,
      path: '/admin/drones',
    },
    {
      key: 'lockers',
      title: t('sidebar.lockers', 'Quản lý locker'),
      icon: <AirlineStopsOutlined />,
      path: '/admin/lockers',
    },
    {
      key: 'flight_plans',
      title: t('sidebar.flight_plans', 'Chuyến bay'),
      path: '/admin/flight-plan',
      icon: <Toc />,
    },
    {
      key: 'flight-permission',
      title: t('sidebar.flight_permission', 'Phép bay'),
      path: '/admin/flight-permission',
      icon: <DescriptionOutlined />,
    },
    {
      key: 'flight-notification',
      title: t('sidebar.flight_notification', 'Thông báo bay'),
      path: '/admin/flight-notification',
      icon: <FlightTakeoff />,
    },
    {
      key: 'system',
      title: t('sidebar.system.title', 'Quản lý hệ thống'),
      icon: <Settings />,
      children: [
        {
          key: 'system-user',
          title: t('sidebar.system.user', 'Quản lý người dùng'),
          path: '/admin/user',
        },
        {
          key: 'system-role',
          title: t('sidebar.system.role', 'Quản lý phân quyền'),
          path: '/admin/role',
        },
      ],
    },
  ], [t, i18n.language])

  const currentTitle = useMemo(() => {
    const pathname = location.pathname
    let foundTitle: string = ''
    let bestLen = 0

    const visit = (items: MenuItem[]) => {
      for (const it of items) {
        if (it.path && pathname.startsWith(it.path)) {
          const len = it.path.length
          if (len > bestLen) {
            bestLen = len
            foundTitle = it.title
          }
        }
        if (it.children && it.children.length) visit(it.children)
      }
    }

    visit(menuItems)
    return foundTitle
  }, [location.pathname, menuItems])

  return (
    <div className="flex h-screen bg-background-light dark:bg-background-dark">
      <div className="hidden md:flex h-full">
        <AdminSidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          menuItems={menuItems}
        />
      </div>

      {mobileOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="fixed inset-y-0 left-0 z-50 w-64">
            <AdminSidebar
              collapsed={sidebarCollapsed}
              onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
              menuItems={menuItems}
              onCloseMobile={() => setMobileOpen(false)}
            />
          </div>
        </>
      )}

      <div className="flex-1 flex flex-col">
        <AdminHeader title={currentTitle} onOpenMobile={() => setMobileOpen(true)} />
        <div className="flex-1 p-3 dark:bg-background-dark bg-background-light">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
