import React from 'react'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import { Outlet } from 'react-router-dom'

export default function Layout() {
  return (
    <>
    <div className='w-full h-screen flex'>
        <Sidebar/>

        <div className='flex-1'  >
            <Header/>

            <div className=' bg-white'>
                <Outlet/>
            </div>
        </div>
    </div>




    </>
  )
}
