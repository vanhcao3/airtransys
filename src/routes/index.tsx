import { Routes, Route, Navigate } from 'react-router-dom'
import { AdminLayout, AuthLayout } from '../layouts'
import { NotFoundView } from '../features/error'
import { Login, Register } from '../features/auth'
import { useSelector } from 'react-redux'
import type { RootState } from '../stores'
import AuthGuard from '../components/AuthGuard'
import { HomePage } from '../features/home'
import { OrderCreate, OrderDetails, OrderManage, MapActive } from '../features/order'
import { UserCreate, UserDetails, UserManage } from '../features/user'
import { RoleCreate, RoleDetails, RoleManage } from '../features/role'
import { DroneCreate, DroneDetails, DroneManage } from '../features/drone'
import { LockerCreate, LockerDetails, LockerManage } from '../features/locker'
import { useEffect } from 'react'
import { GcsManage, GcsCreate } from '../features/gcs'
import NotificationsView from '../features/notifications'
import FlyRouters from '../features/fly-routers/views/List'
import AreasRouters from '../features/areas-routers/views/List'
import { TestScreen } from '../features/test-screen/TestScreen'
import { FlightPlanList } from '../features/flightPlan/components/FlightPlanList'
import { FlightPermissionPage } from '../features/flight-permission'
import { FlightNotificationPage } from '../features/flight-notification'

export default function AppRoutes() {
  const { loggedIn } = useSelector((state: RootState) => state.user)

  useEffect(() => {
    console.log(loggedIn)
  }, [loggedIn])

  return (
    <Routes>
      <Route path="/" element={<Navigate to={loggedIn ? '/admin' : '/auth/login'} replace />} />
      <Route path="/auth" element={<AuthLayout />}>
        <Route index element={<Navigate to="/auth/login" replace />} />
        <Route path="login" element={loggedIn ? <Navigate to="/admin" replace /> : <Login />} />
        <Route
          path="register"
          element={loggedIn ? <Navigate to="/admin" replace /> : <Register />}
        />
      </Route>
      <Route
        path="/admin"
        element={
          <AuthGuard>
            <AdminLayout />
          </AuthGuard>
        }
      >
        <Route index element={<HomePage />} />

        {/* Orders routes */}
        <Route path="active-orders" element={<MapActive />} />
        <Route path="orders" element={<OrderManage />} />
        <Route path="orders/create" element={<OrderCreate />} />
        <Route path="orders/:id/detail" element={<OrderDetails />} />
        <Route path="orders/:id/update" element={<OrderDetails />} />

        {/* Users routes */}
        <Route path="user" element={<UserManage />} />
        <Route path="user/create" element={<UserCreate />} />
        <Route path="user/:id/detail" element={<UserDetails />} />
        <Route path="user/:id/update" element={<UserDetails />} />

        {/* Roles routes */}
        <Route path="role" element={<RoleManage />} />
        <Route path="role/create" element={<RoleCreate />} />
        <Route path="role/:id/detail" element={<RoleDetails />} />
        <Route path="role/:id/update" element={<RoleDetails />} />

        {/* Drones routes (read-only) */}
        <Route path="drones" element={<DroneManage />} />
        <Route path="drones/create" element={<DroneCreate />} />
        <Route path="fly-routers" element={<FlyRouters />} />
        <Route path="areas-routers" element={<AreasRouters />} />
        <Route path="test-screen" element={<TestScreen />} />
        <Route path="flight-plan" element={<FlightPlanList />} />
        <Route path="drones/:id/detail" element={<DroneDetails />} />

        {/* Lockers routes */}
        <Route path="lockers" element={<LockerManage />} />
        <Route path="lockers/create" element={<LockerCreate />} />
        <Route path="lockers/:id/detail" element={<LockerDetails />} />
        <Route path="lockers/:id/update" element={<LockerDetails />} />

        {/* Gcs routes */}
        <Route path="gcs" element={<GcsManage />} />
        <Route path="gcs/create" element={<GcsCreate />} />

        {/* Direct Commands / Notifications */}
        <Route path="notifications" element={<NotificationsView />} />

        {/* Flight Permission routes */}
        <Route path="flight-permission" element={<FlightPermissionPage />} />
        <Route path="flight-notification" element={<FlightNotificationPage />} />
      </Route>
      <Route path="*" element={<NotFoundView />} />
    </Routes>
  )
}
