
import React from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Layout from './pages/Layout'
import DashBoard from './pages/DashBoard'
import Analytics from './pages/Analytics'

export default function App() {
  const routers = createBrowserRouter([
    {
      path: '/admin',
      element: <Layout />,
      children: [
        {
          path: '/admin/dashboard',
          element: <DashBoard />
        },
        {
          path: '/admin/analytics',
          element: <Analytics />
        }
      ]
    }
  ])

  return <RouterProvider router={routers} />
}
