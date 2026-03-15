import React, { useContext, useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './Layout'
import HomePage from './pages/HomePage'
import { UserContext } from './context/UserContext '
import { Toaster } from 'react-hot-toast'

const App = () => {

  const {user,checkAuth} = useContext(UserContext)

  useEffect(()=>{
    if(!user)
      checkAuth()
    
  },[user])

  return (
    <div>

      <Toaster
  position="top-center"
  reverseOrder={false}
/>

          <Routes>

                <Route path='/' element={<Layout/>}>

                              <Route path='/user/:grasp' element={<HomePage/>}/>

                </Route>

          </Routes>

    </div>
  )
}

export default App